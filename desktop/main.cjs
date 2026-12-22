const { app, BrowserWindow, Menu, Tray, shell, ipcMain, nativeImage, dialog } = require('electron');
const http = require('http');
const https = require('https');
const tls = require('tls');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const APP_VERSION = '1.0.3';
const DEFAULT_CLOUD_ORIGIN = process.env.PARTES_CLOUD_URL || 'https://360partes.cloud';
const PREFERRED_PORT = 41736;
const PROTOCOL_SCHEME = 'partes360';
const MEDIA_REFRESH_MS = 24 * 60 * 60 * 1000;

// Flags de aceleración GPU y rendimiento fluido en Windows (60/120fps)
app.commandLine.appendSwitch('enable-gpu-rasterization');
app.commandLine.appendSwitch('enable-zero-copy');
app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('enable-accelerated-2d-canvas');
app.commandLine.appendSwitch('disable-renderer-backgrounding');

// Pool Keep-Alive TLS/TCP para reutilizar conexiones a 360partes.cloud (~5ms vs ~250ms por petición)
const httpsAgent = new https.Agent({
  keepAlive: true,
  keepAliveMsecs: 30000,
  maxSockets: 32,
  maxFreeSockets: 16,
  scheduling: 'lifo',
});

const httpAgent = new http.Agent({
  keepAlive: true,
  keepAliveMsecs: 30000,
  maxSockets: 32,
  maxFreeSockets: 16,
});

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

let mainWindow = null;
let splashWindow = null;
let tray = null;
let localServer = null;
let localOrigin = '';
let isQuitting = false;
let pendingDeepLinkUrl = null;

function extractDeepLinkFromArgv(argv) {
  if (!Array.isArray(argv)) return null;
  return argv.find((arg) => typeof arg === 'string' && arg.startsWith(`${PROTOCOL_SCHEME}://`)) || null;
}

function buildLocalRouteFromDeepLink(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    const code = parsed.searchParams.get('code') || '';
    const targetPath = parsed.searchParams.get('path') || '/businesses';
    if (code) {
      const qs = new URLSearchParams({ code, path: targetPath }).toString();
      return `/desktop-handoff?${qs}`;
    }
    if (targetPath.startsWith('/')) return targetPath;
  } catch {
    // ignore malformed URL
  }
  return '/';
}

function handleDeepLink(rawUrl) {
  if (!rawUrl) return;
  const route = buildLocalRouteFromDeepLink(rawUrl);
  if (mainWindow && !mainWindow.isDestroyed() && localOrigin) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
    mainWindow.loadURL(`${localOrigin}${route}`);
  } else {
    pendingDeepLinkUrl = rawUrl;
  }
}

function getWebDistDir() {
  const packagedPath = path.join(__dirname, 'web-dist');
  if (fs.existsSync(path.join(packagedPath, 'index.html'))) {
    return packagedPath;
  }
  const devPath = path.resolve(__dirname, '..', 'web', 'dist');
  if (fs.existsSync(path.join(devPath, 'index.html'))) {
    return devPath;
  }
  return packagedPath;
}

function getUploadsCacheDir() {
  const dir = path.join(app.getPath('userData'), 'uploads-cache');
  try {
    fs.mkdirSync(dir, { recursive: true });
  } catch {
    // ignore
  }
  return dir;
}

function getWindowStatePath() {
  return path.join(app.getPath('userData'), 'window-state.json');
}

function loadWindowState() {
  try {
    const raw = fs.readFileSync(getWindowStatePath(), 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      width: Math.max(1024, Number(parsed.width) || 1360),
      height: Math.max(680, Number(parsed.height) || 860),
      isMaximized: Boolean(parsed.isMaximized),
    };
  } catch {
    return { width: 1360, height: 860, isMaximized: true };
  }
}

function saveWindowState(win) {
  if (!win || win.isDestroyed()) return;
  try {
    const isMaximized = win.isMaximized();
    const bounds = isMaximized ? win.getNormalBounds() : win.getBounds();
    fs.writeFileSync(
      getWindowStatePath(),
      JSON.stringify({ width: bounds.width, height: bounds.height, isMaximized }),
      'utf-8'
    );
  } catch {
    // ignore
  }
}

function rewriteSetCookiesForLoopback(setCookies) {
  if (!setCookies) return undefined;
  const list = Array.isArray(setCookies) ? setCookies : [setCookies];
  return list.map((cookie) =>
    cookie
      .replace(/;\s*Domain=[^;]+/gi, '')
      .replace(/;\s*Secure/gi, '')
      .replace(/;\s*SameSite=None/gi, '; SameSite=Lax')
  );
}

function getCloudUrlObj() {
  return new URL(DEFAULT_CLOUD_ORIGIN);
}

function warmCloudConnection() {
  try {
    const cloud = getCloudUrlObj();
    const isHttps = cloud.protocol === 'https:';
    const transport = isHttps ? https : http;
    const req = transport.request(
      {
        hostname: cloud.hostname,
        port: cloud.port || (isHttps ? 443 : 80),
        path: '/api/v1/health',
        method: 'GET',
        agent: isHttps ? httpsAgent : httpAgent,
        headers: {
          host: cloud.host,
          'user-agent': `360PARTES-Desktop/${APP_VERSION}`,
        },
        timeout: 4000,
      },
      (res) => {
        res.resume();
      }
    );
    req.on('error', () => {});
    req.end();
  } catch {
    // ignore offline warmup
  }
}

function proxyApiRequest(req, res) {
  const cloud = getCloudUrlObj();
  const isHttps = cloud.protocol === 'https:';
  const transport = isHttps ? https : http;

  const headers = { ...req.headers };
  headers.host = cloud.host;
  headers.origin = cloud.origin;
  headers.referer = `${cloud.origin}/`;
  headers['x-client-platform'] = 'WINDOWS_DESKTOP';
  headers['x-device-model'] = `${os.hostname()} · Windows`;
  headers['user-agent'] = `360PARTES-Desktop/${APP_VERSION} (Windows NT 10.0; Win64; x64)`;
  // Conservar accept-encoding (gzip/br) para respuestas 5x-10x más rápidas sobre la red
  if (!headers['accept-encoding']) {
    headers['accept-encoding'] = 'gzip, deflate, br';
  }

  const proxyReq = transport.request(
    {
      hostname: cloud.hostname,
      port: cloud.port || (isHttps ? 443 : 80),
      path: req.url,
      method: req.method,
      headers,
      agent: isHttps ? httpsAgent : httpAgent,
      timeout: 8000,
    },
    (proxyRes) => {
      const outHeaders = { ...proxyRes.headers };
      if (outHeaders['set-cookie']) {
        outHeaders['set-cookie'] = rewriteSetCookiesForLoopback(outHeaders['set-cookie']);
      }
      delete outHeaders['strict-transport-security'];
      res.writeHead(proxyRes.statusCode || 502, outHeaders);
      proxyRes.pipe(res);
    }
  );

  proxyReq.on('timeout', () => {
    proxyReq.destroy(new Error('ETIMEDOUT'));
  });

  proxyReq.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(
        JSON.stringify({
          offline: true,
          detail: 'Sin conexión a internet. Operando en modo offline local.',
        })
      );
    }
  });

  req.pipe(proxyReq);
}

function fetchUploadToDisk(reqUrl, cookieHeader, cacheFile, onDone) {
  const cloud = getCloudUrlObj();
  const isHttps = cloud.protocol === 'https:';
  const transport = isHttps ? https : http;

  const proxyReq = transport.request(
    {
      hostname: cloud.hostname,
      port: cloud.port || (isHttps ? 443 : 80),
      path: reqUrl,
      method: 'GET',
      agent: isHttps ? httpsAgent : httpAgent,
      headers: {
        host: cloud.host,
        cookie: cookieHeader || '',
        'user-agent': `360PARTES-Desktop/${APP_VERSION}`,
      },
      timeout: 5000,
    },
    (proxyRes) => {
      if (proxyRes.statusCode === 200) {
        const chunks = [];
        proxyRes.on('data', (c) => chunks.push(c));
        proxyRes.on('end', () => {
          const buf = Buffer.concat(chunks);
          try {
            fs.writeFileSync(cacheFile, buf);
          } catch {
            // ignore
          }
          if (onDone) onDone(null, buf, proxyRes.headers['content-type']);
        });
      } else {
        proxyRes.resume();
        if (onDone) onDone(new Error(`HTTP ${proxyRes.statusCode}`), null, null);
      }
    }
  );

  proxyReq.on('timeout', () => proxyReq.destroy(new Error('ETIMEDOUT')));
  proxyReq.on('error', (err) => {
    if (onDone) onDone(err, null, null);
  });
  proxyReq.end();
}

/**
 * Cache-First desde disco para imágenes (/uploads/*): carga instantánea (<1ms)
 * y revalidación silenciosa en segundo plano si el archivo tiene más de 24h.
 */
function proxyAndCacheUpload(req, res) {
  const cacheDir = getUploadsCacheDir();
  const hash = crypto.createHash('sha1').update(req.url).digest('hex');
  const ext = path.extname(req.url.split('?')[0]).toLowerCase() || '.bin';
  const cacheFile = path.join(cacheDir, `${hash}${ext}`);
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  try {
    if (fs.existsSync(cacheFile)) {
      const stat = fs.statSync(cacheFile);
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400',
        'X-Desktop-Media-Cache': 'HIT-INSTANT',
      });
      fs.createReadStream(cacheFile).pipe(res);

      // Si tiene >24h, actualizar en segundo plano sin frenar la UI
      if (Date.now() - stat.mtimeMs > MEDIA_REFRESH_MS) {
        fetchUploadToDisk(req.url, req.headers.cookie, cacheFile, null);
      }
      return;
    }
  } catch {
    // fallback a red
  }

  fetchUploadToDisk(req.url, req.headers.cookie, cacheFile, (err, buf, upstreamType) => {
    if (!err && buf) {
      res.writeHead(200, {
        'Content-Type': upstreamType || contentType,
        'Cache-Control': 'public, max-age=86400',
      });
      res.end(buf);
      return;
    }
    if (!res.headersSent) {
      res.writeHead(503);
      res.end();
    }
  });
}

function serveStaticFile(req, res, distDir) {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(distDir, safePath === '/' ? 'index.html' : safePath);

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html');
  }

  if (!fs.existsSync(filePath)) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('No se encontró web-dist/index.html. Ejecuta npm run sync-web primero.');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheControl =
    ext === '.html' ? 'no-cache, no-store, must-revalidate' : 'public, max-age=31536000, immutable';

  res.writeHead(200, {
    'Content-Type': mime,
    'Cache-Control': cacheControl,
  });
  fs.createReadStream(filePath).pipe(res);
}

function isAllowedWebOrigin(origin) {
  if (!origin || typeof origin !== 'string') return false;
  try {
    const u = new URL(origin);
    const h = u.hostname.toLowerCase();
    return (
      h === '360partes.cloud' ||
      h.endsWith('.360partes.cloud') ||
      h === 'localhost' ||
      h === '127.0.0.1'
    );
  } catch {
    return false;
  }
}

function handleLocalDesktopOpen(req, res) {
  const origin = req.headers.origin || '';
  const corsHeaders = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Private-Network': 'true',
  };
  if (isAllowedWebOrigin(origin)) {
    corsHeaders['Access-Control-Allow-Origin'] = origin;
  }

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders);
    res.end();
    return;
  }

  if (req.method !== 'POST' || !isAllowedWebOrigin(origin)) {
    res.writeHead(403, { ...corsHeaders, 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: false }));
    return;
  }

  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    try {
      const body = JSON.parse(Buffer.concat(chunks).toString('utf-8') || '{}');
      const code = String(body.code || '').trim();
      const targetPath = String(body.path || '/businesses').trim();
      if (code && mainWindow && !mainWindow.isDestroyed()) {
        const qs = new URLSearchParams({ code, path: targetPath }).toString();
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.setAlwaysOnTop(true);
        mainWindow.focus();
        setTimeout(() => {
          if (mainWindow && !mainWindow.isDestroyed()) mainWindow.setAlwaysOnTop(false);
        }, 350);
        mainWindow.loadURL(`${localOrigin}/desktop-handoff?${qs}`);
      }
      res.writeHead(200, { ...corsHeaders, 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, version: APP_VERSION }));
    } catch {
      res.writeHead(400, { ...corsHeaders, 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false }));
    }
  });
}

function startLocalServer() {
  const distDir = getWebDistDir();

  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqUrl = req.url || '/';
      if (reqUrl.startsWith('/desktop-open')) {
        return handleLocalDesktopOpen(req, res);
      }
      if (reqUrl.startsWith('/api/')) {
        return proxyApiRequest(req, res);
      }
      if (reqUrl.startsWith('/uploads/')) {
        return proxyAndCacheUpload(req, res);
      }
      return serveStaticFile(req, res, distDir);
    });

    // Proxy transparente de WebSockets (/api/v1/ws/*) hacia 360partes.cloud
    server.on('upgrade', (req, clientSocket, head) => {
      if (!req.url || !req.url.startsWith('/api/')) {
        clientSocket.destroy();
        return;
      }
      const cloud = getCloudUrlObj();
      const targetPort = Number(cloud.port) || 443;
      const upstream = tls.connect(
        {
          host: cloud.hostname,
          port: targetPort,
          servername: cloud.hostname,
        },
        () => {
          const headerLines = [
            `${req.method} ${req.url} HTTP/${req.httpVersion}`,
            `Host: ${cloud.host}`,
            `Origin: ${cloud.origin}`,
          ];
          for (const [k, v] of Object.entries(req.headers)) {
            if (k.toLowerCase() === 'host' || k.toLowerCase() === 'origin') continue;
            if (Array.isArray(v)) {
              v.forEach((val) => headerLines.push(`${k}: ${val}`));
            } else if (v !== undefined) {
              headerLines.push(`${k}: ${v}`);
            }
          }
          headerLines.push('\r\n');
          upstream.write(headerLines.join('\r\n'));
          if (head && head.length) upstream.write(head);
          upstream.pipe(clientSocket);
          clientSocket.pipe(upstream);
        }
      );

      upstream.on('error', () => clientSocket.destroy());
      clientSocket.on('error', () => upstream.destroy());
    });

    const listenOn = (port) => {
      server.once('error', (err) => {
        if (err.code === 'EADDRINUSE' && port === PREFERRED_PORT) {
          listenOn(0);
        } else {
          reject(err);
        }
      });
      server.listen(port, '127.0.0.1', () => {
        const addr = server.address();
        localServer = server;
        localOrigin = `http://127.0.0.1:${addr.port}`;
        resolve(localOrigin);
      });
    };

    listenOn(PREFERRED_PORT);
  });
}

function getAppIconPath() {
  const icoPath = path.join(__dirname, 'assets', 'icon.ico');
  if (fs.existsSync(icoPath)) return icoPath;
  const pngPath = path.join(__dirname, 'assets', 'icon.png');
  if (fs.existsSync(pngPath)) return pngPath;
  return undefined;
}

function buildAppMenu() {
  const template = [
    {
      label: 'Archivo',
      submenu: [
        {
          label: 'Imprimir pantalla / ticket',
          accelerator: 'CmdOrCtrl+P',
          click: () => mainWindow && mainWindow.webContents.print({ silent: false }),
        },
        {
          label: 'Recargar interfaz',
          accelerator: 'CmdOrCtrl+R',
          click: () => mainWindow && mainWindow.reload(),
        },
        { type: 'separator' },
        {
          label: 'Salir de 360PARTES',
          accelerator: 'Alt+F4',
          click: () => {
            isQuitting = true;
            app.quit();
          },
        },
      ],
    },
    {
      label: 'Ver',
      submenu: [
        { role: 'resetZoom', label: 'Zoom normal' },
        { role: 'zoomIn', label: 'Acercar' },
        { role: 'zoomOut', label: 'Alejar' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: 'Pantalla completa' },
        { role: 'toggleDevTools', label: 'Herramientas técnicas' },
      ],
    },
    {
      label: 'Ayuda',
      submenu: [
        {
          label: 'Abrir portal web (360partes.cloud)',
          click: () => shell.openExternal(DEFAULT_CLOUD_ORIGIN),
        },
        {
          label: 'Acerca de 360PARTES Desktop',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: '360PARTES Desktop para Windows',
              message: `360PARTES v${APP_VERSION}`,
              detail:
                `Servidor nube: ${DEFAULT_CLOUD_ORIGIN}\n` +
                `Motor local: ${localOrigin}\n` +
                `Equipo: ${os.hostname()} (Windows)\n` +
                `Protocolo Web: ${PROTOCOL_SCHEME}://\n\n` +
                `Operación Offline-First con Keep-Alive TLS, caché local y sincronización automática.`,
            });
          },
        },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createTray() {
  const iconPath = getAppIconPath();
  if (!iconPath) return;
  try {
    const img = nativeImage.createFromPath(iconPath);
    tray = new Tray(img);
    tray.setToolTip('360PARTES — Escritorio Windows (Offline Ready)');
    const menu = Menu.buildFromTemplate([
      {
        label: 'Abrir 360PARTES',
        click: () => {
          if (mainWindow) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.show();
            mainWindow.focus();
          }
        },
      },
      { type: 'separator' },
      {
        label: 'Salir',
        click: () => {
          isQuitting = true;
          app.quit();
        },
      },
    ]);
    tray.setContextMenu(menu);
    tray.on('double-click', () => {
      if (mainWindow) {
        mainWindow.show();
        mainWindow.focus();
      }
    });
  } catch {
    // ignore tray init error
  }
}

function createSplashWindow(isFromDeepLink) {
  const statusText = isFromDeepLink
    ? 'Sincronizando tu sesión desde la Web...'
    : 'Iniciando modo escritorio y caché offline...';

  splashWindow = new BrowserWindow({
    width: 420,
    height: 240,
    frame: false,
    resizable: false,
    movable: false,
    alwaysOnTop: true,
    center: true,
    transparent: false,
    backgroundColor: '#070d19',
    icon: getAppIconPath(),
    show: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
    *{box-sizing:border-box;margin:0;padding:0;font-family:'Segoe UI',system-ui,sans-serif}
    body{height:100vh;background:radial-gradient(circle at 20% 20%,rgba(14,165,233,.22),transparent 55%),radial-gradient(circle at 85% 80%,rgba(99,102,241,.18),transparent 55%),#070d19;color:#f1f5f9;display:flex;align-items:center;justify-content:center;border:1px solid rgba(125,211,252,.22)}
    .box{text-align:center;padding:28px 32px;width:100%}
    .brand{font-size:22px;font-weight:800;letter-spacing:.08em;color:#fff}
    .sub{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#38bdf8;margin-top:4px;font-weight:600}
    .spin{width:32px;height:32px;margin:24px auto 16px;border-radius:50%;border:3px solid rgba(56,189,248,.22);border-top-color:#38bdf8;animation:s .75s linear infinite}
    .msg{font-size:13px;color:#cbd5e1;font-weight:500}
    .ver{font-size:11px;color:#64748b;margin-top:10px}
    @keyframes s{to{transform:rotate(360deg)}}
  </style></head><body><div class="box">
    <div class="brand">360PARTES</div>
    <div class="sub">Escritorio Windows · Offline-First</div>
    <div class="spin"></div>
    <div class="msg">${statusText}</div>
    <div class="ver">v${APP_VERSION} · Motor local listo</div>
  </div></body></html>`;

  splashWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
}

function closeSplashWindow() {
  if (splashWindow && !splashWindow.isDestroyed()) {
    splashWindow.close();
  }
  splashWindow = null;
}

function createMainWindow() {
  const state = loadWindowState();
  const iconPath = getAppIconPath();

  mainWindow = new BrowserWindow({
    width: state.width,
    height: state.height,
    minWidth: 1024,
    minHeight: 680,
    title: '360PARTES — Escritorio Windows',
    backgroundColor: '#060a13',
    icon: iconPath,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      backgroundThrottling: false,
      spellcheck: false,
    },
  });

  if (state.isMaximized) {
    mainWindow.maximize();
  }

  mainWindow.once('ready-to-show', () => {
    closeSplashWindow();
    mainWindow.show();
    mainWindow.focus();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(localOrigin)) {
      return { action: 'allow' };
    }
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.on('close', () => {
    saveWindowState(mainWindow);
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  const initialRoute = pendingDeepLinkUrl ? buildLocalRouteFromDeepLink(pendingDeepLinkUrl) : '/';
  pendingDeepLinkUrl = null;
  mainWindow.loadURL(`${localOrigin}${initialRoute}`);
}

// IPC seguros
ipcMain.handle('desktop:open-external', async (_ev, url) => {
  if (typeof url === 'string' && (url.startsWith('https://') || url.startsWith('http://'))) {
    await shell.openExternal(url);
  }
});

ipcMain.handle('desktop:print', async () => {
  if (mainWindow) {
    mainWindow.webContents.print({ silent: false });
  }
});

ipcMain.handle('desktop:get-info', async () => ({
  version: APP_VERSION,
  cloudOrigin: DEFAULT_CLOUD_ORIGIN,
  localOrigin,
  hostname: os.hostname(),
}));

// Registrar el protocolo personalizado 360partes:// en Windows
if (process.defaultApp && process.argv.length >= 2) {
  app.setAsDefaultProtocolClient(PROTOCOL_SCHEME, process.execPath, [path.resolve(process.argv[1])]);
} else {
  app.setAsDefaultProtocolClient(PROTOCOL_SCHEME);
}

pendingDeepLinkUrl = extractDeepLinkFromArgv(process.argv);

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', (_event, argv) => {
    const deepUrl = extractDeepLinkFromArgv(argv);
    if (deepUrl) {
      handleDeepLink(deepUrl);
      return;
    }
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    try {
      createSplashWindow(Boolean(pendingDeepLinkUrl));
      warmCloudConnection();
      await startLocalServer();
      buildAppMenu();
      createMainWindow();
      createTray();
    } catch (err) {
      closeSplashWindow();
      dialog.showErrorBox('Error iniciando 360PARTES Desktop', String(err && err.message ? err.message : err));
      app.quit();
    }
  });

  app.on('window-all-closed', () => {
    if (localServer) {
      try {
        localServer.close();
      } catch {
        // ignore
      }
    }
    if (process.platform !== 'darwin' || isQuitting) {
      app.quit();
    }
  });
}
