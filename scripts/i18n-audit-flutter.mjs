#!/usr/bin/env node
/**
 * 360PARTES Flutter / Dart i18n Hardcoded String Auditor
 *
 * Scans every .dart file under mobile/lib/ for hardcoded UI literals inside:
 *   Text(...), hintText:, labelText:, helperText:, errorText:, tooltip:,
 *   title:, subtitle:, label:, text:, content:, message:, SnackBar, AlertDialog
 *
 * Usage:
 *   node scripts/i18n-audit-flutter.mjs
 *   node scripts/i18n-audit-flutter.mjs --json
 *   node scripts/i18n-audit-flutter.mjs --strict
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const MOBILE_LIB = path.join(REPO_ROOT, 'mobile', 'lib');

const JSON_OUT = process.argv.includes('--json');
const STRICT = process.argv.includes('--strict');

const NON_UI_EXACT = new Set([
  'COP', 'USD', 'MXN', 'PEN', 'EUR', 'ID', 'IP', 'URL', 'QR', 'PDF', 'XML', 'CSV',
  'DIAN', 'Factus', 'Wompi', 'PSE', 'Nequi', 'Bre-B', 'Stripe', 'Mercado Pago', 'Groq',
  '360PARTES', 'POS', 'ERP', 'B2B', 'SaaS', 'API', 'SKU', 'NIT', 'RUT', 'CUFE', 'PIN', 'OTP',
  'OK', 'N/A', 'ES', 'EN', 'UN', 'UND', 'KG', 'LT', 'ML', 'KM', 'UTF-8', 'HTTP', 'HTTPS',
]);

function walkDart(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'l10n' || e.name === 'generated') continue;
      walkDart(p, out);
    } else if (e.name.endsWith('.dart')) {
      out.push(p);
    }
  }
  return out;
}

function isUiString(raw) {
  const s = raw.trim();
  if (s.length < 2 || s.length > 220) return false;
  if (NON_UI_EXACT.has(s)) return false;
  if (/^[\d$.,%\-+:\/#@()\[\]{}\s*•·→←✓✕×=]+$/.test(s)) return false;
  if (/^(\/|https?:\/\/|ws:\/\/|wss:\/\/|#[0-9a-f]{3,8}$|assets\/|lib\/)/i.test(s)) return false;
  if (!/[A-Za-zÁÉÍÓÚáéíóúÑñ]{2,}/.test(s)) return false;
  // Skip pure variable interpolations like "$amount" or "${item.name}"
  const withoutInterp = s.replace(/\$\{[^}]+\}/g, '').replace(/\$[a-zA-Z_][a-zA-Z0-9_]*/g, '').trim();
  if (!/[A-Za-zÁÉÍÓÚáéíóúÑñ]{2,}/.test(withoutInterp)) return false;
  // Skip snake_case / camelCase / route keys
  if (!withoutInterp.includes(' ')) {
    if (/^[a-z0-9]+_[a-z0-9_]+$/.test(withoutInterp)) return false;
    if (/^[A-Z0-9]+_[A-Z0-9_]+$/.test(withoutInterp)) return false;
    if (/^[a-z]+-[a-z0-9-]+$/.test(withoutInterp)) return false;
  }
  return true;
}

// Patterns for Flutter UI widget/property string literals
const PATTERNS = [
  { kind: 'Text', rx: /\b(?:const\s+)?Text\(\s*(['"])((?:\\.|(?!\1).)+)\1/g },
  { kind: 'hintText', rx: /\bhintText\s*:\s*(['"])((?:\\.|(?!\1).)+)\1/g },
  { kind: 'labelText', rx: /\blabelText\s*:\s*(['"])((?:\\.|(?!\1).)+)\1/g },
  { kind: 'helperText', rx: /\bhelperText\s*:\s*(['"])((?:\\.|(?!\1).)+)\1/g },
  { kind: 'errorText', rx: /\berrorText\s*:\s*(['"])((?:\\.|(?!\1).)+)\1/g },
  { kind: 'tooltip', rx: /\btooltip\s*:\s*(['"])((?:\\.|(?!\1).)+)\1/g },
  { kind: 'label', rx: /\blabel\s*:\s*(['"])((?:\\.|(?!\1).)+)\1/g },
  { kind: 'title', rx: /\btitle\s*:\s*(['"])((?:\\.|(?!\1).)+)\1/g },
  { kind: 'subtitle', rx: /\bsubtitle\s*:\s*(['"])((?:\\.|(?!\1).)+)\1/g },
  { kind: 'text', rx: /\btext\s*:\s*(['"])((?:\\.|(?!\1).)+)\1/g },
  { kind: 'message', rx: /\bmessage\s*:\s*(['"])((?:\\.|(?!\1).)+)\1/g },
  { kind: 'SnackBar', rx: /SnackBar\(\s*content\s*:\s*(?:const\s+)?Text\(\s*(['"])((?:\\.|(?!\1).)+)\1/g },
  { kind: 'DialogTitle', rx: /AlertDialog\([\s\S]{0,120}?title\s*:\s*(?:const\s+)?Text\(\s*(['"])((?:\\.|(?!\1).)+)\1/g },
];

function stripLineComments(line) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length - 1; i++) {
    const ch = line[i];
    if (ch === '\\') { i++; continue; }
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (!inSingle && !inDouble && ch === '/' && line[i + 1] === '/') {
      return line.slice(0, i);
    }
  }
  return line;
}

function scanFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const lines = raw.split(/\r?\n/);
  const rel = path.relative(REPO_ROOT, filePath).replace(/\\/g, '/');
  const findings = [];
  const seenLineText = new Set();

  for (let idx = 0; idx < lines.length; idx++) {
    const cleanLine = stripLineComments(lines[idx]);
    if (!cleanLine.trim()) continue;
    // Skip lines already using AppLocalizations or tr/trRaw
    if (
      cleanLine.includes('AppLocalizations.of(') ||
      cleanLine.includes('l10n.') ||
      cleanLine.includes('trRaw(') ||
      cleanLine.includes('tr(context,')
    ) continue;

    for (const { kind, rx } of PATTERNS) {
      rx.lastIndex = 0;
      let m;
      while ((m = rx.exec(cleanLine)) !== null) {
        const text = m[2];
        if (!isUiString(text)) continue;
        const sig = `${idx + 1}:${text}`;
        if (seenLineText.has(sig)) continue;
        seenLineText.add(sig);
        findings.push({ file: rel, line: idx + 1, kind, text });
      }
    }
  }
  return findings;
}

function main() {
  const dartFiles = walkDart(MOBILE_LIB);
  const findings = [];
  for (const f of dartFiles) {
    findings.push(...scanFile(f));
  }

  const byFile = {};
  const byKind = {};
  const uniqueTexts = new Set();
  for (const item of findings) {
    byFile[item.file] = (byFile[item.file] || 0) + 1;
    byKind[item.kind] = (byKind[item.kind] || 0) + 1;
    uniqueTexts.add(item.text);
  }

  if (JSON_OUT) {
    console.log(JSON.stringify({
      filesScanned: dartFiles.length,
      totalFindings: findings.length,
      uniqueStrings: uniqueTexts.size,
      byKind,
      byFile,
      findings,
    }, null, 2));
    return;
  }

  console.log('=== 360PARTES Flutter / Dart i18n Audit ===');
  console.log(`Dart files scanned:          ${dartFiles.length}`);
  console.log(`Hardcoded UI strings found:  ${findings.length} (${uniqueTexts.size} unique)`);
  console.log('\nBy widget/property:');
  for (const [k, v] of Object.entries(byKind).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${String(v).padStart(4)}  ${k}`);
  }
  console.log('\nBy file (top 20):');
  for (const [f, v] of Object.entries(byFile).sort((a, b) => b[1] - a[1]).slice(0, 20)) {
    console.log(`  ${String(v).padStart(4)}  ${f}`);
  }

  if (STRICT && findings.length > 0) {
    process.exit(1);
  }
}

main();
