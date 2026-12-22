const { app, BrowserWindow, Menu, Tray, shell, ipcMain, nativeImage, dialog } = require('electron');
const http = require('http');
const https = require('https');
const tls = require('tls');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const APP_VERSION = '1.0.0';
const DEFAULT_CLOUD_ORIGIN = process.env.PARTES_CLOUD_URL || 'https://360partes.cloud';
const PREFERRED_PORT = 41736;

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
let tray = null;
let localServer = null;
let localOrigin = '';
let isQuitting = false;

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

/**
 * Reescribe encabezados Set-Cookie únicamente para el túnel loopback 127.0.0.1
 * (el tráfico hacia 360partes.cloud siempre viaja cifrado por HTTPS TLS).
 */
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
  delete headers['accept-encoding']; // Evitar doble compresión al reenviar

  const proxyReq = transport.request(
    {
      hostname: cloud.hostname,
      port: cloud.port || (isHttps ? 443 : 80),
      path: req.url,
      method: req.method,
      headers,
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

function proxyAndCacheUpload(req, res) {
  const cacheDir = getUploadsCacheDir();
  const hash = crypto.createHash('sha1').update(req.url).digest('hex');
  const ext = path.extname(req.url.split('?')[0]).toLowerCase() || '.bin';
  const cacheFile = path.join(cacheDir, `${hash}${ext}`);
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  const serveFromDisk = () => {
    if (fs.existsSync(cacheFile)) {
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400',
        'X-Desktop-Media-Cache': 'HIT',
      });
      fs.createReadStream(cacheFile).pipe(res);
      return true;
    }
    return false;
  };

  const cloud = getCloudUrlObj();
  const isHttps = cloud.protocol === 'https:';
  const transport = isHttps ? https : http;

  const proxyReq = transport.request(
    {
      hostname: cloud.hostname,
      port: cloud.port || (isHttps ? 443 : 80),
      path: req.url,
      method: 'GET',
      headers: {
        host: cloud.host,
        cookie: req.headers.cookie || '',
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
            // ignore disk cache write errors
          }
          res.writeHead(200, {
            'Content-Type': proxyRes.headers['content-type'] || contentType,
            'Cache-Control': 'public, max-age=86400',
          });
          res.end(buf);
        });
      } else {
        proxyRes.resume();
        if (!serveFromDisk()) {
          res.writeHead(proxyRes.statusCode || 404);
          res.end();
        }
      }
    }
  );

  proxyReq.on('timeout', () => proxyReq.destroy(new Error('ETIMEDOUT')));
  proxyReq.on('error', () => {
    if (!serveFromDisk() && !res.headersSent) {
      res.writeHead(503);
      res.end();
    }
  });
  proxyReq.end();
}

function serveStaticFile(req, res, distDir) {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(distDir, safePath === '/' ? 'index.html' : safePath);

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    // Fallback SPA para React Router (BrowserRouter)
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

function startLocalServer() {
  const distDir = getWebDistDir();

  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqUrl = req.url || '/';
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
                `Equipo: ${os.hostname()} (Windows)\n\n` +
                `Soporta operación Offline-First: catálogo en caché local, ventas POS en cola y sincronización automática al reconectar.`,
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
    // ignore tray init error on headless systems
  }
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
    backgroundColor: '#0B0F17',
    icon: iconPath,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (state.isMaximized) {
    mainWindow.maximize();
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Abrir enlaces externos (WhatsApp, Wompi, links externos) en el navegador predeterminado de Windows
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

  mainWindow.loadURL(`${localOrigin}/`);
}

// IPC seguros para el renderer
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

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    try {
      await startLocalServer();
      buildAppMenu();
      createMainWindow();
      createTray();
    } catch (err) {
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
