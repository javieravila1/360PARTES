#!/usr/bin/env node
/**
 * 360PARTES Backend Hardcoded Spanish API Message Auditor
 *
 * Scans backend/app/api/ for hardcoded Spanish strings inside HTTPException(detail=...)
 * and JSON response messages so they can be migrated to stable error codes (e.g. INVALID_TOKEN).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const API_DIR = path.join(REPO_ROOT, 'backend', 'app');

const JSON_OUT = process.argv.includes('--json');

function walkPy(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === '__pycache__') continue;
      walkPy(p, out);
    } else if (e.name.endsWith('.py')) {
      out.push(p);
    }
  }
  return out;
}

const SPANISH_HINT =
  /[ÁÉÍÓÚáéíóúÑñ¿¡]|\b(no se|no encontrado|inválido|invalido|requerido|obligatorio|permiso|acceso denegado|contraseña|correo|usuario|negocio|sede|producto|stock|venta|compra|gasto|cliente|proveedor|factura|código|sesión|vencido|expirado|duplicado|error al|ya existe|debe ser|insuficiente|actualizado|eliminado|creado|guardado)\b/i;

const RX = /(?:detail\s*=\s*|["']message["']\s*:\s*)(?:f)?(["'])((?:\\.|(?!\1).)+)\1/g;

function main() {
  const files = walkPy(API_DIR);
  const findings = [];

  for (const f of files) {
    const rel = path.relative(REPO_ROOT, f).replace(/\\/g, '/');
    const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      RX.lastIndex = 0;
      let m;
      while ((m = RX.exec(line)) !== null) {
        const text = m[2];
        if (SPANISH_HINT.test(text)) {
          findings.push({ file: rel, line: i + 1, text });
        }
      }
    }
  }

  const byFile = {};
  for (const item of findings) byFile[item.file] = (byFile[item.file] || 0) + 1;

  if (JSON_OUT) {
    console.log(JSON.stringify({ filesScanned: files.length, totalFindings: findings.length, byFile, findings }, null, 2));
    return;
  }

  console.log('=== 360PARTES Backend API Hardcoded Spanish Messages ===');
  console.log(`Python endpoint files scanned: ${files.length}`);
  console.log(`Hardcoded Spanish API details: ${findings.length}`);
  for (const [f, cnt] of Object.entries(byFile).sort((a, b) => b[1] - a[1]).slice(0, 15)) {
    console.log(`  ${String(cnt).padStart(4)}  ${f}`);
  }
}

main();
