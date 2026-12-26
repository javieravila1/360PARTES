#!/usr/bin/env node
/**
 * 360PARTES Automated i18n Sync CLI (npm run i18n:sync / npm run i18n:check)
 *
 * 1. Parses all TypeScript/TSX source files under web/src (excluding landing, tests, i18n)
 *    using the TypeScript Compiler AST.
 * 2. Extracts every t('...') and i18n.t('...') key into web/src/i18n/locales/es.json.
 * 3. Translates any missing keys into web/src/i18n/locales/en.json automatically using
 *    Groq API (GROQ_API_KEY env var or ../backend/.env), preserving {{variables}} and brand terms.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEB_ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(WEB_ROOT, 'src');
const LOCALES_DIR = path.join(SRC_DIR, 'i18n', 'locales');
const ES_PATH = path.join(LOCALES_DIR, 'es.json');
const EN_PATH = path.join(LOCALES_DIR, 'en.json');

const SKIP_DIRS = new Set(['landing', '__tests__', 'i18n', 'node_modules', 'dist']);
const CHECK_ONLY = process.argv.includes('--check');
const PRUNE_UNUSED = process.argv.includes('--prune');

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walkFiles(path.join(dir, entry.name), out);
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      out.push(path.join(dir, entry.name));
    }
  }
  return out;
}

function extractKeysFromFile(filePath) {
  const code = fs.readFileSync(filePath, 'utf8');
  const sf = ts.createSourceFile(
    filePath,
    code,
    ts.ScriptTarget.Latest,
    true,
    filePath.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );
  const keys = [];

  function visit(node) {
    if (ts.isCallExpression(node) && node.arguments.length > 0) {
      const expr = node.expression;
      const isT =
        (ts.isIdentifier(expr) && expr.text === 't') ||
        (ts.isPropertyAccessExpression(expr) &&
          expr.name.text === 't' &&
          ts.isIdentifier(expr.expression) &&
          (expr.expression.text === 'i18n' || expr.expression.text === 'i18next'));

      if (isT) {
        const arg0 = node.arguments[0];
        if (ts.isStringLiteral(arg0) || ts.isNoSubstitutionTemplateLiteral(arg0)) {
          const val = arg0.text;
          if (val && val.trim().length > 0) {
            keys.push(val);
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(sf);
  return keys;
}

function readJson(filePath) {
  if (!fs.existsSync(filePath)) return {};
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeSortedJson(filePath, obj) {
  const sorted = {};
  for (const k of Object.keys(obj).sort((a, b) => a.localeCompare(b, 'es'))) {
    sorted[k] = obj[k];
  }
  fs.writeFileSync(filePath, `${JSON.stringify(sorted, null, 2)}\n`, 'utf8');
}

function loadGroqApiKey() {
  if (process.env.GROQ_API_KEY) return process.env.GROQ_API_KEY.trim();
  const candidates = [
    path.join(WEB_ROOT, '.env'),
    path.join(WEB_ROOT, '.env.local'),
    path.resolve(WEB_ROOT, '..', 'backend', '.env'),
  ];
  for (const envFile of candidates) {
    if (!fs.existsSync(envFile)) continue;
    const raw = fs.readFileSync(envFile, 'utf8');
    const match = raw.match(/^\s*GROQ_API_KEY\s*=\s*["']?([^"'\r\n]+)["']?/m);
    if (match && match[1]) return match[1].trim();
  }
  return '';
}

async function translateBatchWithGroq(apiKey, pairs) {
  const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
  const payload = Object.fromEntries(pairs);
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.1,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'You are a senior SaaS localization engineer translating a B2B ERP/POS application (360PARTES) from Spanish to concise, natural American English. ' +
            'Return ONLY a valid JSON object mapping each exact input key to its English translation. ' +
            'Rules: (1) Preserve every {{variable}} interpolation placeholder verbatim (e.g. {{name}}, {{count}}, {{v0}}, {{branches}}). ' +
            '(2) Preserve brand/product/Colombian fintech names verbatim: 360PARTES, DIAN, Factus, Wompi, PSE, Nequi, Bre-B, Mercado Pago, Stripe, Siigo, Alegra, World Office, Groq, OpenStreetMap, DANE, CUFE, CUDE, UBL 2.1, Fernet, bcrypt, PostgreSQL, UptimeRobot. ' +
            '(3) Preserve ALL CAPS if the Spanish source is ALL CAPS. ' +
            '(4) Keep UI labels concise (button/header/table length).',
        },
        {
          role: 'user',
          content: JSON.stringify(payload),
        },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Groq API ${res.status}: ${errText.slice(0, 300)}`);
  }
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error('Empty Groq response');
  return JSON.parse(content);
}

async function main() {
  const files = walkFiles(SRC_DIR);
  const extracted = new Set();
  for (const f of files) {
    for (const k of extractKeysFromFile(f)) {
      extracted.add(k);
    }
  }

  const esMap = readJson(ES_PATH);
  const enMap = readJson(EN_PATH);

  let addedEs = 0;
  for (const key of extracted) {
    if (!(key in esMap)) {
      esMap[key] = key;
      addedEs += 1;
    }
  }

  if (PRUNE_UNUSED) {
    for (const k of Object.keys(esMap)) {
      if (!extracted.has(k) && !/^(nav|settings|bi|portal|common)\./.test(k)) {
        delete esMap[k];
        delete enMap[k];
      }
    }
  }

  const missingEn = Object.keys(esMap).filter((k) => !enMap[k] || !String(enMap[k]).trim());

  console.log(
    `[i18n] Scanned ${files.length} files | ${extracted.size} extracted keys | ${Object.keys(esMap).length} total in es.json | ${missingEn.length} missing in en.json`
  );

  if (CHECK_ONLY) {
    if (addedEs > 0 || missingEn.length > 0) {
      console.error(
        `[i18n:check] FAILED: ${addedEs} new keys not synced to es.json, ${missingEn.length} missing in en.json.`
      );
      for (const k of missingEn.slice(0, 25)) console.error(`  - ${k}`);
      process.exit(1);
    }
    console.log('[i18n:check] OK: es.json and en.json are 100% synced.');
    return;
  }

  writeSortedJson(ES_PATH, esMap);

  if (missingEn.length === 0) {
    writeSortedJson(EN_PATH, enMap);
    console.log('[i18n:sync] Everything already up to date.');
    return;
  }

  const apiKey = loadGroqApiKey();
  if (!apiKey) {
    console.warn(
      `[i18n:sync] GROQ_API_KEY not found. Wrote ${addedEs} new keys to es.json, leaving ${missingEn.length} keys pending in en.json.`
    );
    console.warn('Set GROQ_API_KEY in environment or backend/.env and re-run: npm run i18n:sync');
    writeSortedJson(EN_PATH, enMap);
    return;
  }

  const BATCH_SIZE = 35;
  let translatedCount = 0;
  for (let i = 0; i < missingEn.length; i += BATCH_SIZE) {
    const batchKeys = missingEn.slice(i, i + BATCH_SIZE);
    const pairs = batchKeys.map((k) => [k, esMap[k]]);
    console.log(
      `[i18n:sync] Translating batch ${Math.floor(i / BATCH_SIZE) + 1}/${Math.ceil(missingEn.length / BATCH_SIZE)} (${batchKeys.length} keys)...`
    );
    const translated = await translateBatchWithGroq(apiKey, pairs);
    for (const k of batchKeys) {
      if (typeof translated[k] === 'string' && translated[k].trim()) {
        enMap[k] = translated[k].trim();
        translatedCount += 1;
      }
    }
    writeSortedJson(EN_PATH, enMap);
  }

  const stillMissing = Object.keys(esMap).filter((k) => !enMap[k] || !String(enMap[k]).trim());
  console.log(
    `[i18n:sync] Done! Translated ${translatedCount} keys via Groq. Remaining missing: ${stillMissing.length}`
  );
}

main().catch((err) => {
  console.error('[i18n:sync] Error:', err);
  process.exit(1);
});
