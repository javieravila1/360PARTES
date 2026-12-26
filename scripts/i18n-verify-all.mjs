#!/usr/bin/env node
/**
 * Master Cross-Platform i18n Verification Suite (React Web + Flutter Mobile + FastAPI Backend)
 *
 * Usage:
 *   node scripts/i18n-verify-all.mjs
 *   node scripts/i18n-verify-all.mjs --pseudo   # Generates pseudo-translated ⟪...⟫ files for Web & Flutter
 */

import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const PSEUDO = process.argv.includes('--pseudo');

function run(cmd, args, cwd = REPO_ROOT) {
  execFileSync(cmd, args, { cwd, stdio: 'inherit' });
}

if (PSEUDO) {
  run('node', ['scripts/i18n-audit.mjs', '--pseudo'], path.join(REPO_ROOT, 'web'));
  run('node', ['scripts/i18n-sync-arb.mjs', '--pseudo'], REPO_ROOT);
  console.log('\n[i18n:verify-all] Pseudo-translation bundles generated for Web & Flutter.');
  process.exit(0);
}

console.log('1/4 Checking React es.json <-> en.json sync...');
run('node', ['scripts/i18n-sync.mjs', '--check'], path.join(REPO_ROOT, 'web'));

console.log('\n2/4 Auditing React Web AST...');
run('node', ['scripts/i18n-audit.mjs'], path.join(REPO_ROOT, 'web'));

console.log('\n3/4 Auditing Flutter / Dart...');
run('node', ['scripts/i18n-audit-flutter.mjs'], REPO_ROOT);

console.log('\n4/4 Auditing FastAPI Backend messages...');
run('node', ['scripts/i18n-audit-backend.mjs'], REPO_ROOT);
