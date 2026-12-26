#!/usr/bin/env node
/**
 * Single Source of Truth: generates Flutter ARB files (mobile/lib/l10n/app_es.arb & app_en.arb)
 * AND Dart runtime lookup table (mobile/lib/l10n/en_catalog.g.dart) from the master React locales
 * (web/src/i18n/locales/es.json & en.json) + mobile/lib/l10n/flutter_en_extra.json.
 *
 * Usage:
 *   node scripts/i18n-sync-arb.mjs            # Generates app_es.arb, app_en.arb, and en_catalog.g.dart
 *   node scripts/i18n-sync-arb.mjs --pseudo   # Generates app_en_pseudo.arb with ⟪...⟫ markers
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const WEB_ES = path.join(REPO_ROOT, 'web', 'src', 'i18n', 'locales', 'es.json');
const WEB_EN = path.join(REPO_ROOT, 'web', 'src', 'i18n', 'locales', 'en.json');
const ARB_DIR = path.join(REPO_ROOT, 'mobile', 'lib', 'l10n');
const FLUTTER_EXTRA = path.join(ARB_DIR, 'flutter_en_extra.json');

const PSEUDO = process.argv.includes('--pseudo');

function toArbKey(rawKey, usedKeys) {
  let clean = rawKey
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\{\{[^}]+\}\}/g, 'Var')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim();

  const words = clean.split(/\s+/).filter(Boolean).slice(0, 6);
  let camel = words
    .map((w, i) => (i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()))
    .join('');

  if (!camel || !/^[a-z]/.test(camel)) camel = `msg${camel}`;
  if (['class', 'default', 'switch', 'return', 'new', 'in', 'is', 'if', 'else', 'for', 'while', 'do', 'try', 'catch', 'var', 'final', 'const', 'void', 'true', 'false', 'null'].includes(camel)) {
    camel = `${camel}Label`;
  }

  let candidate = camel;
  let suffix = 2;
  while (usedKeys.has(candidate)) {
    candidate = `${camel}${suffix++}`;
  }
  usedKeys.add(candidate);
  return candidate;
}

function convertPlaceholders(text) {
  const vars = [];
  const converted = text.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (_m, v) => {
    if (!vars.includes(v)) vars.push(v);
    return `{${v}}`;
  });
  return { converted, vars };
}

function escapeDartString(s) {
  return s
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\$/g, '\\$')
    .replace(/\r?\n/g, '\\n');
}

function main() {
  const esWeb = JSON.parse(fs.readFileSync(WEB_ES, 'utf8'));
  const enWeb = JSON.parse(fs.readFileSync(WEB_EN, 'utf8'));
  const extraEn = fs.existsSync(FLUTTER_EXTRA) ? JSON.parse(fs.readFileSync(FLUTTER_EXTRA, 'utf8')) : {};

  fs.mkdirSync(ARB_DIR, { recursive: true });

  // Merge master Web + Flutter extra
  const mergedEs = { ...esWeb };
  const mergedEn = { ...enWeb };
  for (const [k, v] of Object.entries(extraEn)) {
    mergedEs[k] = k;
    mergedEn[k] = v;
  }

  const arbEs = { '@@locale': 'es' };
  const arbEn = { '@@locale': 'en' };
  const used = new Set();

  let count = 0;
  for (const [k, esVal] of Object.entries(mergedEs)) {
    const enVal = mergedEn[k];
    if (!enVal || esVal.length > 110 || /&[a-z]+;/.test(esVal)) continue;
    const esStripped = esVal.replace(/\{\{[a-zA-Z0-9_]+\}\}/g, '');
    const enStripped = enVal.replace(/\{\{[a-zA-Z0-9_]+\}\}/g, '');
    if (/[{}]/.test(esStripped) || /[{}]/.test(enStripped)) continue;

    const arbKey = toArbKey(k, used);
    const esConv = convertPlaceholders(esVal);
    const enConv = convertPlaceholders(enVal);

    arbEs[arbKey] = esConv.converted;
    arbEn[arbKey] = PSEUDO ? `⟪${enConv.converted}⟫` : enConv.converted;

    if (esConv.vars.length > 0) {
      const placeholders = {};
      for (const v of esConv.vars) placeholders[v] = { type: 'String' };
      arbEs[`@${arbKey}`] = { placeholders };
    }
    count += 1;
  }

  fs.writeFileSync(path.join(ARB_DIR, 'app_es.arb'), `${JSON.stringify(arbEs, null, 2)}\n`, 'utf8');
  const enTarget = PSEUDO ? 'app_en_pseudo.arb' : 'app_en.arb';
  fs.writeFileSync(path.join(ARB_DIR, enTarget), `${JSON.stringify(arbEn, null, 2)}\n`, 'utf8');

  // Generate Dart lookup table `en_catalog.g.dart` (single source of truth for tr(context, ...))
  const dartEntries = [];
  const seenLower = new Set();
  for (const k of Object.keys(mergedEs).sort((a, b) => a.localeCompare(b, 'es'))) {
    const esVal = mergedEs[k];
    const enVal = mergedEn[k];
    if (!enVal || esVal.includes('{{')) continue;
    const low = esVal.trim().toLowerCase();
    if (seenLower.has(low)) continue;
    seenLower.add(low);
    dartEntries.push(`  '${escapeDartString(low)}': '${escapeDartString(enVal.trim())}',`);
  }

  const dartCode = `// GENERATED FILE — DO NOT EDIT MANUALLY.
// Run: node scripts/i18n-sync-arb.mjs
// Source of truth: web/src/i18n/locales/{es,en}.json + mobile/lib/l10n/flutter_en_extra.json

const Map<String, String> kEnCatalog = <String, String>{
${dartEntries.join('\n')}
};
`;
  fs.writeFileSync(path.join(ARB_DIR, 'en_catalog.g.dart'), dartCode, 'utf8');

  console.log(
    `[i18n:arb] Generated app_es.arb & ${enTarget} (${count} ARB keys) + en_catalog.g.dart (${dartEntries.length} runtime entries).`
  );
}

main();
