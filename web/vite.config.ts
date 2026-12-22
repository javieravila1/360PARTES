import fs from 'fs'
import path from 'path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * Genera dist/sw-precache.json con todos los chunks JS/CSS y recursos estáticos compilados
 * para que el Service Worker de la PWA precachee toda la aplicación para uso 100% Offline.
 */
function pwaPrecacheManifestPlugin(): Plugin {
  return {
    name: '360partes-pwa-precache-manifest',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist')
      const assetsDir = path.join(distDir, 'assets')
      const urls = new Set<string>([
        '/',
        '/index.html',
        '/manifest.webmanifest',
        '/favicon.ico',
        '/favicon-48.png',
        '/favicon-192.png',
        '/icon-512.png',
        '/apple-touch-icon.png',
        '/logo.png',
      ])

      if (fs.existsSync(assetsDir)) {
        for (const file of fs.readdirSync(assetsDir)) {
          // Omitir mapas de fuente o librerías pesadas opcionales solo si exceden 600KB;
          // aquí todos los chunks críticos (incluyendo POS, Inventario, Clientes, Ventas, xlsx) se precachean.
          if (/\.(js|css|woff2?|svg|png|webp|jpg)$/i.test(file)) {
            urls.add(`/assets/${file}`)
          }
        }
      }

      const payload = {
        version: `${Date.now()}`,
        urls: Array.from(urls),
      }
      fs.writeFileSync(
        path.join(distDir, 'sw-precache.json'),
        JSON.stringify(payload, null, 2),
        'utf-8'
      )
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), pwaPrecacheManifestPlugin()],
  server: {
    host: true,
    allowedHosts: true,
  },
})
