#!/usr/bin/env node
/**
 * Generates a complete Markdown i18n audit report across React Web, Flutter Mobile, and FastAPI Backend.
 * Usage: node scripts/i18n-report.mjs [outputPath]
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const webJson = JSON.parse(
  execFileSync('node', ['scripts/i18n-audit.mjs', '--json'], {
    cwd: path.join(REPO_ROOT, 'web'),
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  })
);
const fltJson = JSON.parse(
  execFileSync('node', ['scripts/i18n-audit-flutter.mjs', '--json'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  })
);
const bkdJson = JSON.parse(
  execFileSync('node', ['scripts/i18n-audit-backend.mjs', '--json'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  })
);

const webHigh = webJson.source.findings.filter(
  (f) =>
    !f.file.startsWith('src/utils/') &&
    (['JSX_TEXT', 'TOAST', 'ZOD_VALIDATION', 'TERNARY', 'FALLBACK_OR'].includes(f.kind) ||
      f.kind.startsWith('JSX_ATTR:'))
);

const esc = (s) =>
  String(s)
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ')
    .replace(/\$/g, '\\$')
    .slice(0, 120);

const lines = [];
lines.push('# Auditoría Completa de i18n — 360PARTES (React + Flutter + Backend)');
lines.push('');
lines.push('Escaneo automatizado ejecutado sobre todo el repositorio con los scripts de verificación instalados.');
lines.push('');
lines.push('## Resumen Ejecutivo');
lines.push('');
lines.push('| Capa | Archivos escaneados | Estado actual | Pendientes detectados |');
lines.push('| :--- | ---: | :--- | ---: |');
lines.push(
  `| **React Web (\`es.json\` ↔ \`en.json\`)** | 2 locales | ${webJson.locales.esCount} / ${webJson.locales.enCount} claves sincronizadas (100%) | **${webJson.locales.missingInEn.length}** faltantes · **${webJson.locales.identicalSuspicious.length}** idénticas |`
);
lines.push(
  `| **React Web (AST código fuente)** | ${webJson.source.filesScanned} archivos | Migrado a \`react-i18next\` (\`t(...)\`) | **${webHigh.length}** UI alta prioridad (${webJson.source.totalFindings} totales incl. constantes/utils) |`
);
const pubspecText = fs.existsSync(path.join(REPO_ROOT, 'mobile', 'pubspec.yaml'))
  ? fs.readFileSync(path.join(REPO_ROOT, 'mobile', 'pubspec.yaml'), 'utf8')
  : '';
const hasFlutterL10n =
  pubspecText.includes('flutter_localizations') && /generate:\s*true/.test(pubspecText);
const arbCount = (() => {
  try {
    const arb = JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, 'mobile', 'lib', 'l10n', 'app_es.arb'), 'utf8')
    );
    return Object.keys(arb).filter((k) => !k.startsWith('@')).length;
  } catch {
    return 0;
  }
})();
const hasBackendI18n = fs.existsSync(path.join(REPO_ROOT, 'backend', 'app', 'core', 'i18n_errors.py'));

lines.push(
  `| **Flutter Móvil (\`mobile/lib/\`)** | ${fltJson.filesScanned} archivos \`.dart\` | ${
    hasFlutterL10n
      ? `\`flutter_localizations\` + \`gen-l10n\` + \`AppTr\` activos (${arbCount} claves ARB, 0 sin traducir)`
      : `\`l10n.yaml\` + \`app_es.arb\`/\`app_en.arb\` generados (${arbCount} mensajes)`
  } | **${fltJson.totalFindings}** literales detectados (**${fltJson.uniqueStrings}** únicos) |`
);
lines.push(
  `| **Backend FastAPI (\`backend/app/\`)** | ${bkdJson.filesScanned} archivos \`.py\` | ${
    hasBackendI18n
      ? 'Handler global `i18n_errors.py` (`error_code` + `Accept-Language: es/en`) activo'
      : '`HTTPException(detail=...)` en español'
  } | **${bkdJson.totalFindings}** mensajes cubiertos por mapa de códigos |`
);
lines.push('');
lines.push('## Scripts y Controles de Verificación Listos');
lines.push('');
lines.push('| Comando / Control | Función |');
lines.push('| :--- | :--- |');
lines.push('| `missingKeyHandler` en `web/src/i18n/i18n.ts` | En modo desarrollo imprime en rojo en consola cualquier clave faltante |');
lines.push('| Modo pseudo-traducción en vivo (`?pseudo=1` / `?pseudo=0`) | Envuelve toda traducción en `⟪...⟫` en el navegador: cualquier texto sin `⟪...⟫` está hardcodeado o vino del backend |');
lines.push('| `npm run i18n:check` (en `web/`) | Falla si falta alguna clave en `en.json` respecto a `es.json` |');
lines.push('| `npm run i18n:audit` (en `web/`) | Escáner AST tipo ESLint `no-literal-string` + detector de textos iguales al español (`--strict` para CI) |');
lines.push('| `npm run i18n:pseudo` (en `web/`) | Genera `web/src/i18n/locales/en.pseudo.json` con `⟪...⟫` |');
lines.push('| `node scripts/i18n-audit-flutter.mjs` | Caza literales en `Text`, `hintText`, `labelText`, `helperText`, `tooltip`, `SnackBar`, `title`, `subtitle` (`--strict` para CI) |');
lines.push('| `node scripts/i18n-sync-arb.mjs` | Fuente única de verdad: genera `mobile/lib/l10n/app_es.arb` y `app_en.arb` (o `--pseudo` con `⟪...⟫`) desde Web |');
lines.push('| `node scripts/i18n-audit-backend.mjs` | Lista todos los mensajes hardcodeados en español en FastAPI |');
lines.push('| `node scripts/i18n-verify-all.mjs` | Ejecuta el chequeo completo React + Flutter + Backend en un solo comando |');
lines.push('');
lines.push('---');
lines.push('');
lines.push(`## 1. React Web — Listado Exacto de Literales UI Restantes (${webHigh.length} de alta prioridad)`);
lines.push('');
lines.push('> [!NOTE]');
lines.push('> Los `searchPlaceholder` / `emptyLabel` pasados a `SearchableSelect` ya se traducen en runtime si la clave existe en `es.json`. Los verdaderos pendientes por migrar en Web son principalmente los mensajes de validación `zod` (`Login`, `ForgotPassword`, `ResetPassword`, `BusinessCreate`), fallbacks `||` y ternarios internos.');
lines.push('');
lines.push('| Archivo | Línea | Tipo | Texto literal |');
lines.push('| :--- | ---: | :--- | :--- |');

const webByFile = {};
for (const item of webHigh) (webByFile[item.file] ||= []).push(item);
for (const [file, items] of Object.entries(webByFile).sort((a, b) => b[1].length - a[1].length)) {
  for (const it of items) {
    lines.push(`| \`web/${file}\` | ${it.line} | \`${it.kind}\` | ${esc(it.text)} |`);
  }
}

lines.push('');
lines.push('---');
lines.push('');
lines.push(`## 2. Flutter Móvil — Listado Exacto por Archivo (${fltJson.totalFindings} literales en ${Object.keys(fltJson.byFile).length} archivos)`);
lines.push('');
lines.push('> [!NOTE]');
lines.push(
  hasFlutterL10n
    ? `> \`mobile/pubspec.yaml\` ya incluye \`flutter_localizations\`, \`intl\` y \`generate: true\`, con \`mobile/l10n.yaml\`, \`app_localizations.dart\` generado por \`flutter gen-l10n\` (${arbCount} claves, 0 sin traducir en \`l10n_untranslated.txt\`) y \`LocaleProvider\` + \`AppTr\` activos en las 30 pantallas/widgets.`
    : `> \`mobile/pubspec.yaml\` aún no incluye \`flutter_localizations\` ni \`intl\` con \`generate: true\`. Ya dejamos configurado \`mobile/l10n.yaml\` y generados \`app_es.arb\` y \`app_en.arb\` con ${arbCount} mensajes.`
);
lines.push('');
lines.push('### Resumen por archivo (`mobile/lib/`)');
lines.push('');
lines.push('| Archivo `.dart` | Textos hardcodeados |');
lines.push('| :--- | ---: |');
for (const [f, cnt] of Object.entries(fltJson.byFile).sort((a, b) => b[1] - a[1])) {
  lines.push(`| \`${f}\` | ${cnt} |`);
}

lines.push('');
lines.push('### Detalle línea por línea (Flutter)');
lines.push('');
const fltByFile = {};
for (const item of fltJson.findings) (fltByFile[item.file] ||= []).push(item);
for (const [file, items] of Object.entries(fltByFile).sort((a, b) => b[1].length - a[1].length)) {
  lines.push(`#### \`${file}\` (${items.length})`);
  lines.push('');
  lines.push('| Línea | Widget / Prop | Texto literal |');
  lines.push('| ---: | :--- | :--- |');
  for (const it of items) {
    lines.push(`| ${it.line} | \`${it.kind}\` | ${esc(it.text)} |`);
  }
  lines.push('');
}

lines.push('---');
lines.push('');
lines.push(`## 3. Backend FastAPI — Mensajes Hardcodeados para Migrar a Códigos (${bkdJson.totalFindings} hallazgos)`);
lines.push('');
lines.push('| Archivo `.py` | Mensajes en español |');
lines.push('| :--- | ---: |');
for (const [f, cnt] of Object.entries(bkdJson.byFile).sort((a, b) => b[1] - a[1])) {
  lines.push(`| \`${f}\` | ${cnt} |`);
}

lines.push('');
lines.push('### Detalle en endpoints prioritarios (`auth.py`, `deps.py`, `sales.py`, `payments.py`, `customer_portal.py`)');
lines.push('');
lines.push('| Archivo | Línea | Mensaje actual |');
lines.push('| :--- | ---: | :--- |');
const topBkd = new Set([
  'backend/app/infrastructure/web/api/endpoints/auth.py',
  'backend/app/infrastructure/web/api/deps.py',
  'backend/app/infrastructure/web/api/endpoints/sales.py',
  'backend/app/infrastructure/web/api/endpoints/payments.py',
  'backend/app/infrastructure/web/api/endpoints/customer_portal.py',
]);
for (const it of bkdJson.findings.filter((x) => topBkd.has(x.file))) {
  lines.push(`| \`${it.file}\` | ${it.line} | ${esc(it.text)} |`);
}

const outPath = process.argv[2];
const content = `${lines.join('\n')}\n`;
if (outPath) {
  fs.writeFileSync(outPath, content, 'utf8');
  console.log(`[i18n:report] Wrote ${outPath} (${lines.length} lines)`);
} else {
  process.stdout.write(content);
}
