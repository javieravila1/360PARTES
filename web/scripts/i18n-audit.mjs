#!/usr/bin/env node
/**
 * 360PARTES React Web i18n Strict Audit & Pseudo-Translation Generator
 *
 * Usage:
 *   node scripts/i18n-audit.mjs              # Full AST audit + identical-value check
 *   node scripts/i18n-audit.mjs --strict     # Exits 1 if any untranslated UI literal or identical EN value exists
 *   node scripts/i18n-audit.mjs --json       # Outputs JSON summary to stdout
 *   node scripts/i18n-audit.mjs --pseudo     # Generates src/i18n/locales/en.pseudo.json with ⟪...⟫ markers
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WEB_ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(WEB_ROOT, 'src');
const ES_PATH = path.join(SRC_DIR, 'i18n', 'locales', 'es.json');
const EN_PATH = path.join(SRC_DIR, 'i18n', 'locales', 'en.json');
const PSEUDO_PATH = path.join(SRC_DIR, 'i18n', 'locales', 'en.pseudo.json');

const STRICT = process.argv.includes('--strict');
const JSON_OUT = process.argv.includes('--json');
const GEN_PSEUDO = process.argv.includes('--pseudo');

const SKIP_DIRS = new Set(['landing', '__tests__', 'i18n', 'node_modules', 'dist']);
const SKIP_FILES = new Set(['SuperAdminPlatformExtras.tsx', 'brandedQr.ts', 'themePresets.ts']);

// Terms legitimately identical in Spanish and English
const IDENTICAL_ALLOWLIST = new Set([
  '360partes.cloud', 'automax', 'stock', 'total', 'total:', 'email', 'logo', 'plan', 'normal',
  'error', 'auto', 'global', 'base', 'visual', 'kanban', 'default', 'staff', 'excel', 'pdf',
  'xml', 'pos', 'sku', 'wompi', 'stripe', 'whatsapp', 'webhook', 'mercado pago', 'mercado pago (latam)',
  'mercado pago colombia', 'mercado pago checkout pro', 'superadmin', 'balance', 'subtotal', 'color',
  'client id', 'client secret', 'public key', 'secret key / access token', 'webhook / events secret',
  'integrity secret (wompi)', 'groq api key (gsk_...)', 'software id (dian)', 'software pin',
  'cufe / cude', 'dian / xml', 'dian / factus', 'portable .exe', 'setup .exe', 'offline-first',
  '100% offline', 'windows desktop', 'ibm plex', 'plus jakarta', 'lat', 'lng', 'img', 'no',
  'promo10', 'sku-001', 'sku-0001', 'serial / imei', 'radio km', 'wompi, bre-b, ubl 2.1',
  'smtp.gmail.com / smtp.zoho.com', 'pub_test_... / pk_...', 'prv_... / app_usr-...',
  'pending balance', 'invoices', 'loyalty points', 'use another email / id',
  'email or tax id / document', 'enter the 6-digit code sent to {{v0}}.',
  'colombia (co)', 'dashboard', 'app offline', '✓ default', '.p12 / .pfx', '· vol.', ' incl.',
  '-{{v0}}% auto', '· auto x{{v0}}+', '(factus #{{v0}})', '{{v0}} km', '{{v0}} pts',
  '{{v0}}% off', '{{v0}}.360partes.cloud', '{{v0}}/login?org={{v1}}',
  '{{v0}} · {{v1}} (stock: {{v2}})', '{{v0}} · cloud erp', '{{v0}}•••••••• · scopes: {{v1}}',
  'sku: {{v0}}', 'preset {{v0}}', 'webhook: {{v0}} {{v1}}', 'whatsapp (+57...)',
  '+ stock', 'eur — euros', 'visible',
]);

// Spanish markers to flag untranslated UI literals or identical EN values
const SPANISH_MARKER =
  /[ÁÉÍÓÚáéíóúÑñ¿¡]|\b(el|la|los|las|un|una|de|del|al|en|con|sin|por|para|sobre|entre|hasta|desde|todos|todas|nuevo|nueva|editar|eliminar|guardar|cancelar|cerrar|buscar|filtrar|seleccionar|agregar|crear|ver|mostrar|ocultar|activar|desactivar|ventas|venta|gastos|gasto|compras|compra|clientes|cliente|proveedores|proveedor|productos|producto|repuestos|inventario|sede|sedes|negocio|negocios|bodega|bodegas|pendiente|pendientes|pagado|vencido|activo|inactivo|cargando|guardando|enviando|procesando|este|esta|tu|tus|mi|mis|pedido|tránsito|recibido|revisión|aprobada|reembolsada|efectivo|transferencia|tarjeta|crédito|factura|cotización|remisión|garantía|orden|órdenes|devolución|abono|descuento|impuesto|precio|costo|margen|utilidad|ganancia|saldo|monto|fecha|hora|usuario|dueño|encargado|permiso|permisos|configuración|ajuste|plantilla|etiqueta|correo|teléfono|dirección|ciudad|país|moneda|idioma|claro|oscuro|sistema|sesión|sesiones|dispositivo|copiloto|reporte|gráfica|tabla|resumen|detalle|historial|auditoría|respaldo|enlace|pasarela|certificado|resolución|catálogo|portal|cupón|combo|puntos|lote|cantidad|unidad|unidades|mínimo|máximo|opcional|obligatorio|visible|ejemplo|vista previa|descargar|exportar|importar|imprimir|copiar|enviar|confirmar|continuar|volver|anterior|siguiente|paso|etapa|inicio|principal)\b/i;

function isInsideTCall(node) {
  let cur = node.parent;
  while (cur) {
    if (ts.isCallExpression(cur)) {
      const e = cur.expression;
      if (
        (ts.isIdentifier(e) && (e.text === 't' || e.text === 'translateKey' || e.text === 'localizeVocabulary' || e.text === 'tx')) ||
        (ts.isPropertyAccessExpression(e) && e.name.text === 't' && ts.isIdentifier(e.expression) && (e.expression.text === 'i18n' || e.expression.text === 'i18next')) ||
        (ts.isPropertyAccessExpression(e) && e.name.text === 'exists' && ts.isIdentifier(e.expression) && e.expression.text === 'i18n')
      ) {
        return true;
      }
      if (ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.expression) && e.expression.text === 'console') {
        return true;
      }
    }
    if (ts.isImportDeclaration(cur) || ts.isTypeNode(cur)) return true;
    cur = cur.parent;
  }
  return false;
}

const NON_UI_ATTRS = new Set([
  'className', 'id', 'name', 'type', 'href', 'to', 'src', 'key', 'value', 'accept',
  'target', 'rel', 'role', 'autoComplete', 'inputMode', 'path', 'targetSlug', 'dataKey',
  'filename', 'download', 'htmlFor', 'method', 'encType', 'pattern', 'step', 'min', 'max',
]);

const NON_UI_CALLS = new Set([
  'goTo', 'navTo', 'navLabel', 'isNavShown', 'isRouteActive', 'businessPath', 'pick',
  'isColVisible', 'setActiveTab', 'setSyncState', 'searchParams.get', 'next.set',
]);

function walkFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      walkFiles(p, out);
    } else if ((e.name.endsWith('.tsx') || e.name.endsWith('.ts')) && !SKIP_FILES.has(e.name)) {
      out.push(p);
    }
  }
  return out;
}

function auditLocales() {
  const esMap = JSON.parse(fs.readFileSync(ES_PATH, 'utf8'));
  const enMap = JSON.parse(fs.readFileSync(EN_PATH, 'utf8'));

  const missingInEn = [];
  const identicalSuspicious = [];
  const extraInEn = [];

  for (const [k, esVal] of Object.entries(esMap)) {
    const enVal = enMap[k];
    if (!enVal || !String(enVal).trim()) {
      missingInEn.push(k);
    } else if (
      enVal.trim().toLowerCase() === String(esVal).trim().toLowerCase() &&
      !IDENTICAL_ALLOWLIST.has(enVal.trim().toLowerCase()) &&
      SPANISH_MARKER.test(esVal)
    ) {
      identicalSuspicious.push({ key: k, value: enVal });
    }
  }

  for (const k of Object.keys(enMap)) {
    if (!(k in esMap)) extraInEn.push(k);
  }

  return { esCount: Object.keys(esMap).length, enCount: Object.keys(enMap).length, missingInEn, identicalSuspicious, extraInEn, enMap };
}

function auditSourceFiles() {
  const files = walkFiles(SRC_DIR);
  const findings = [];

  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    const sf = ts.createSourceFile(f, src, ts.ScriptTarget.Latest, true, f.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);

    function visit(node) {
      let text = null;
      let kind = 'LITERAL';
      if (ts.isJsxText(node)) {
        text = node.text.replace(/\s+/g, ' ').trim();
        kind = 'JSX_TEXT';
      } else if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
        text = node.text;
        const p = node.parent;
        if (ts.isJsxAttribute(p)) {
          const attrName = p.name.getText(sf);
          if (NON_UI_ATTRS.has(attrName)) return;
          kind = `JSX_ATTR:${attrName}`;
        } else if (ts.isPropertyAssignment(p)) {
          if (p.name === node) return;
          const propName = p.name.getText(sf).replace(/['"]/g, '');
          if (['keywords', 'key', 'id', 'value', 'path', 'icon', 'color', 'payment_method', 'category', 'brand_subtitle', 'item_label_singular', 'item_label_plural', 'business_label_singular', 'business_label_plural'].includes(propName)) {
            return;
          }
          kind = `OBJ_PROP:${propName}`;
        } else if (ts.isBinaryExpression(p)) {
          if ([ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken].includes(p.operatorToken.kind)) return;
          if (p.operatorToken.kind === ts.SyntaxKind.BarBarToken) kind = 'FALLBACK_OR';
        } else if (ts.isConditionalExpression(p)) {
          kind = 'TERNARY';
        } else if (ts.isCaseClause(p)) {
          return;
        } else if (ts.isCallExpression(p)) {
          const callName = p.expression.getText(sf);
          if (NON_UI_CALLS.has(callName) || callName.startsWith('apiClient.') || callName.startsWith('localStorage.') || callName.startsWith('sessionStorage.') || callName.startsWith('window.') || callName.startsWith('document.') || callName.startsWith('XLSX.')) {
            return;
          }
          if (callName.startsWith('z.')) kind = 'ZOD_VALIDATION';
          else if (callName.startsWith('toast.')) kind = 'TOAST';
          else kind = `CALL:${callName.slice(0, 28)}`;
        }
      }

      if (text && text.length >= 2 && text.length <= 240 && !isInsideTCall(node)) {
        const isPathOrCode = /^(\/|https?:\/\/|#[0-9a-f]{3,8}$|\.|[a-z0-9_.-]+@[a-z0-9.-]+$|\{[a-z_]+\}$)/i.test(text);
        const isCss = /^(flex|grid|w-|h-|p-|px-|py-|text-|bg-|border-|rounded-|space-|gap-|items-|justify-)/.test(text);
        if (!isPathOrCode && !isCss && SPANISH_MARKER.test(text)) {
          const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
          findings.push({
            file: path.relative(WEB_ROOT, f).replace(/\\/g, '/'),
            line: line + 1,
            kind,
            text,
          });
        }
      }

      ts.forEachChild(node, visit);
    }

    visit(sf);
  }

  return { filesScanned: files.length, findings };
}

function main() {
  const localeAudit = auditLocales();

  if (GEN_PSEUDO) {
    const pseudo = {};
    for (const [k, v] of Object.entries(localeAudit.enMap)) {
      pseudo[k] = `⟪${v}⟫`;
    }
    fs.writeFileSync(PSEUDO_PATH, `${JSON.stringify(pseudo, null, 2)}\n`, 'utf8');
    console.log(`[i18n:pseudo] Generated ${path.relative(WEB_ROOT, PSEUDO_PATH)} (${Object.keys(pseudo).length} keys wrapped in ⟪...⟫).`);
    console.log('[i18n:pseudo] Tip: You can also test live in browser with ?pseudo=1 (disable with ?pseudo=0).');
    return;
  }

  const sourceAudit = auditSourceFiles();

  // Separate real UI findings (JSX_TEXT, JSX_ATTR, TOAST, ZOD_VALIDATION, TERNARY, FALLBACK_OR) from static/utility references
  const highPriority = sourceAudit.findings.filter((f) =>
    !f.file.startsWith('src/utils/') &&
    ['JSX_TEXT', 'TOAST', 'ZOD_VALIDATION', 'TERNARY', 'FALLBACK_OR'].includes(f.kind) ||
    f.kind.startsWith('JSX_ATTR:')
  );

  if (JSON_OUT) {
    console.log(JSON.stringify({
      locales: {
        esCount: localeAudit.esCount,
        enCount: localeAudit.enCount,
        missingInEn: localeAudit.missingInEn,
        identicalSuspicious: localeAudit.identicalSuspicious,
        extraInEn: localeAudit.extraInEn,
      },
      source: {
        filesScanned: sourceAudit.filesScanned,
        totalFindings: sourceAudit.findings.length,
        highPriorityCount: highPriority.length,
        findings: sourceAudit.findings,
      },
    }, null, 2));
    return;
  }

  console.log('=== 360PARTES React Web i18n Audit ===');
  console.log(`Locales: es.json=${localeAudit.esCount} | en.json=${localeAudit.enCount}`);
  console.log(`  Missing in en.json:         ${localeAudit.missingInEn.length}`);
  console.log(`  Identical to ES (suspect):  ${localeAudit.identicalSuspicious.length}`);
  console.log(`  Extra orphan keys in en:    ${localeAudit.extraInEn.length}`);
  if (localeAudit.identicalSuspicious.length > 0) {
    for (const item of localeAudit.identicalSuspicious.slice(0, 20)) {
      console.log(`    [SAME] ${JSON.stringify(item.key)}`);
    }
  }
  console.log(`\nSource AST scan (${sourceAudit.filesScanned} files):`);
  console.log(`  Total Spanish literals outside t(): ${sourceAudit.findings.length}`);
  console.log(`  High-priority UI literals:          ${highPriority.length}`);

  const byFile = {};
  for (const item of sourceAudit.findings) {
    byFile[item.file] = (byFile[item.file] || 0) + 1;
  }
  const topFiles = Object.entries(byFile).sort((a, b) => b[1] - a[1]).slice(0, 15);
  if (topFiles.length > 0) {
    console.log('\nTop files with remaining Spanish literals:');
    for (const [file, cnt] of topFiles) {
      console.log(`  ${String(cnt).padStart(4)}  ${file}`);
    }
  }

  if (STRICT && (localeAudit.missingInEn.length > 0 || localeAudit.identicalSuspicious.length > 0 || highPriority.length > 0)) {
    process.exit(1);
  }
}

main();
