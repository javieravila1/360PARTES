/**
 * Post-build SEO static HTML prerenderer for 360PARTES.
 *
 * Injects crawlable semantic HTML inside <div id="root"> of dist/index.html
 * and generates dedicated static HTML entrypoints for each high-intent SEO
 * landing page (served directly by nginx via `try_files $uri $uri/ /index.html`).
 *
 * Googlebot, Bingbot and AI Overviews read complete Spanish copy, structured JSON-LD,
 * canonical URLs and internal links on byte 0 before JS executes, while browsers
 * seamlessly hydrate the full React SPA over #root.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const BASE_HTML_PATH = path.join(DIST_DIR, 'index.html');

if (!fs.existsSync(BASE_HTML_PATH)) {
  console.error('[prerender-seo] dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const baseHtml = fs.readFileSync(BASE_HTML_PATH, 'utf-8');

const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const SEO_PAGES = [
  {
    slug: 'software-gestion-multi-inventario-erp',
    title: 'Software de Gestión Multi-Inventario ERP en la Nube | 360PARTES',
    description:
      'Plataforma ERP para gestión multi-inventario y múltiples bodegas en tiempo real. Controla stock por sede, lotes FIFO/FEFO, traslados internos, código de barras, POS offline y analítica BI en Colombia y LATAM.',
    keywords:
      'pagina para gestion multi inventario erp, software gestion multi inventario, erp multi bodega colombia, control de inventario varias sucursales, sistema inventario nube fifo fefo',
    h1: 'Software ERP para Gestión Multi-Inventario y Multi-Bodega en Tiempo Real',
    lead: 'Controla existencias, costos por lote FIFO/FEFO, alertas de stock mínimo y traslados entre todas tus sedes desde una sola plataforma ERP en la nube. Activa tu empresa en 2 minutos desde $120.000 COP/mes.',
    bullets: [
      'Inventario multi-sede sincronizado al segundo con mapa de stock disponible por cercanía.',
      'Lotes FIFO/FEFO, costos reales, kardex auditable e importación masiva desde Excel.',
      'Listas de precios mayoristas, combos, cupones y generación de códigos de barras térmicos.',
      'Integrado con POS Offline Web + Android, Facturación Electrónica DIAN, Wompi y Constructor Visual BI.',
    ],
    faqs: [
      {
        q: '¿Cuántas bodegas o sedes puedo gestionar con 360PARTES ERP?',
        a: 'Desde el Plan Emprendedor ($120.000 COP/mes) gestionas hasta 3 sedes y 20 encargados; en Plan Pro ($180.000 COP/mes) hasta 8 sedes y 50 encargados; y en Plan Empresarial (desde $249.000 COP/mes) hasta 25 sedes con equipo ilimitado.',
      },
      {
        q: '¿Puedo importar mi inventario actual desde Excel?',
        a: 'Sí. 360PARTES incluye importación masiva desde Excel/CSV con validación de SKU, marcas, categorías, costos, precios y stock por sede.',
      },
    ],
  },
  {
    slug: 'sistema-pos-offline-colombia',
    title: 'Sistema POS Offline en Colombia (Web + Android) | 360PARTES',
    description:
      'Punto de venta POS ultrarrápido con modo Offline-First para Colombia. Factura en computador o celular Android sin internet, cobra con Wompi, Nequi, PSE y Bre-B QR, y sincroniza todo automáticamente.',
    keywords:
      'sistema pos offline colombia, punto de venta sin internet, software pos android colombia, pos con wompi nequi bre-b, sistema de caja registradora nube',
    h1: 'Sistema POS Offline para Colombia: Cobra en Mostrador y Android sin Parar',
    lead: 'Punto de venta veloz con lector de código de barras, atajos de teclado, cobros con Wompi/Nequi/PSE y cola offline automática para que jamás detengas tu caja.',
    bullets: [
      'Opera sin internet en PC o App Android y sincroniza automáticamente al reconectar.',
      'Combos promocionales, cupones de descuento, listas de precios y cierre de caja por turno.',
      'Links de pago y códigos QR con logo para cobrar con Wompi, PSE, Nequi y Bre-B.',
      'Impresión térmica 58mm/80mm personalizable por sede y envío de comprobantes por WhatsApp.',
    ],
    faqs: [
      {
        q: '¿Necesito hardware especial para usar el POS de 360PARTES?',
        a: 'No. Funciona en cualquier computador Windows/Mac, tablet o celular Android con impresoras térmicas de 58mm/80mm y lectores de código de barras.',
      },
    ],
  },
  {
    slug: 'facturacion-electronica-dian-factus',
    title: 'Software de Facturación Electrónica DIAN y Factus API en Colombia | 360PARTES',
    description:
      'Emite facturas electrónicas válidas ante la DIAN (UBL 2.1 o Factus API), notas crédito y documentos soporte integrados directamente con tu inventario, POS y Portal de Clientes B2B.',
    keywords:
      'facturacion electronica dian colombia, software facturacion dian con inventario, integracion factus api, pos con facturacion electronica colombia, xml cufe dian',
    h1: 'Facturación Electrónica DIAN Integrada con tu Inventario y Punto de Venta',
    lead: 'Conecta tu certificado .p12 directamente a la DIAN (UBL 2.1) o factura con Factus API Colombia generando CUFE, PDF y XML automáticamente en cada venta.',
    bullets: [
      'Doble modalidad: Conexión Directa DIAN (UBL 2.1) o Factus API Colombia.',
      'Facturas electrónicas, Notas Crédito y Documento Soporte con envío automático de PDF y XML.',
      'Portal de Clientes B2B para que tus clientes consulten facturas DIAN y paguen saldos solos.',
      'Puente Contable exportable y rol Contador dedicado.',
    ],
    faqs: [
      {
        q: '¿Puedo usar 360PARTES con Factus API o con certificado propio DIAN?',
        a: 'Sí. El módulo fiscal soporta ambos esquemas directamente desde el panel de Configuración.',
      },
    ],
  },
  {
    slug: 'software-repuestos-ferreterias',
    title: 'Software para Almacenes de Repuestos, Autopartes y Ferreterías | 360PARTES',
    description:
      'ERP especializado para almacenes de repuestos de carros y motos, ferreterías, talleres y depósitos. Búsqueda por referencia OEM, cotizaciones Kanban, garantías y control multi-bodega.',
    keywords:
      'software para almacen de repuestos, sistema inventario autopartes colombia, software ferreterias multi sede, programa para talleres y repuestos, cotizaciones y ordenes kanban',
    h1: 'Software ERP Especializado para Almacenes de Repuestos y Ferreterías',
    lead: 'Busca referencias OEM en milisegundos, controla varias bodegas, gestiona cotizaciones y garantías en tablero Kanban y convierte órdenes a factura en un clic.',
    bullets: [
      'Búsqueda instantánea por SKU, referencia OEM, marca, categoría y disponibilidad en otras sedes.',
      'Tablero Kanban personalizable para cotizaciones, órdenes de servicio, remisiones y garantías.',
      'Listas de precios para mostrador, mecánicos y mayoristas con control de margen mínimo.',
      'Constructor Visual BI y Copiloto IA operativo para detectar stock estancado y reposiciones.',
    ],
    faqs: [
      {
        q: '¿Sirve para repuestos de motos, carros y también ferreterías?',
        a: 'Sí. Incluye perfiles por industria, campos personalizados y terminología adaptable a repuestos, ferreterías, talleres y retail.',
      },
    ],
  },
];

function replaceHeadMeta(html, { title, description, keywords, canonicalUrl, jsonLdObj }) {
  let out = html;
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`);
  out = out.replace(
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${esc(description)}" />`
  );
  out = out.replace(
    /<meta\s+name="keywords"[\s\S]*?\/>/i,
    `<meta name="keywords" content="${esc(keywords)}" />`
  );
  out = out.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/i,
    `<link rel="canonical" href="${esc(canonicalUrl)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/i,
    `<meta property="og:url" content="${esc(canonicalUrl)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/i,
    `<meta property="og:title" content="${esc(title)}" />`
  );
  out = out.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${esc(description)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
    `<meta name="twitter:title" content="${esc(title)}" />`
  );
  out = out.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta name="twitter:description" content="${esc(description)}" />`
  );
  if (jsonLdObj) {
    out = out.replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script type="application/ld+json">${JSON.stringify(jsonLdObj)}</script>`
    );
  }
  return out;
}

function injectRootContent(html, innerHtml) {
  const re = /<div id="root">[\s\S]*?<\/div>(\s*(?:<script\b|<\/body>))/i;
  if (!re.test(html)) {
    throw new Error('[prerender-seo] Could not find <div id="root">...</div> before <script> or </body>');
  }
  return html.replace(re, `<div id="root">\n${innerHtml}\n  </div>$1`);
}

// 1. Enrich root dist/index.html with complete crawlable SEO markup inside #root
const homeLinksHtml = SEO_PAGES.map(
  (p) => `<li><a href="/${p.slug}">${esc(p.h1)}</a></li>`
).join('');

const homeCrawlHtml = `
<main style="background:#080B12;color:#FFFFFF;font-family:system-ui,sans-serif;padding:48px 24px;max-width:1120px;margin:0 auto">
  <h1>360PARTES — Software ERP de Gestión Multi-Inventario, POS Offline y Facturación DIAN</h1>
  <p>Plataforma ERP comercial multi-sede en la nube para Colombia y LATAM. Controla múltiples bodegas e inventarios FIFO/FEFO en tiempo real, punto de venta POS Web y Android offline, facturación electrónica DIAN/Factus, pagos Wompi/PSE/Nequi/Bre-B, Constructor Visual BI, Cotizaciones Kanban y Portal de Clientes B2B.</p>
  <section>
    <h2>Soluciones ERP por necesidad</h2>
    <ul>${homeLinksHtml}</ul>
  </section>
  <section>
    <h2>Planes transparentes en Colombia</h2>
    <ul>
      <li>Plan Emprendedor ($120.000 COP/mes): hasta 3 sedes y 20 encargados, POS Offline, inventario multi-bodega, caja, compras y reportes.</li>
      <li>Plan Negocio Pro ($180.000 COP/mes): hasta 8 sedes y 50 encargados, Facturación Electrónica DIAN/Factus, Wompi, Cotizaciones Kanban y Copiloto IA.</li>
      <li>Plan Empresarial (desde $249.000 COP/mes): hasta 25 sedes, encargados ilimitados, Constructor BI, Portal B2B, Puente Contable y respaldos propios SQL/ZIP.</li>
    </ul>
  </section>
  <p><a href="/registro">Crear cuenta y activar en 2 minutos</a> · <a href="/login">Iniciar sesión</a></p>
</main>
`.trim();

fs.writeFileSync(BASE_HTML_PATH, injectRootContent(baseHtml, homeCrawlHtml), 'utf-8');
console.log('[prerender-seo] Updated dist/index.html with crawlable SEO content.');

// 2. Generate dedicated static HTML pages for each SEO route
for (const page of SEO_PAGES) {
  const canonicalUrl = `https://360partes.cloud/${page.slug}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        name: page.title,
        url: canonicalUrl,
        description: page.description,
        inLanguage: 'es-CO',
      },
      {
        '@type': 'SoftwareApplication',
        name: '360PARTES ERP',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web, Android',
        url: canonicalUrl,
        description: page.description,
        offers: {
          '@type': 'AggregateOffer',
          lowPrice: '120000',
          highPrice: '249000',
          priceCurrency: 'COP',
          offerCount: '3',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://360partes.cloud/' },
          { '@type': 'ListItem', position: 2, name: page.h1, item: canonicalUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: page.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  const pageBody = `
<main style="background:#080B12;color:#FFFFFF;font-family:system-ui,sans-serif;padding:48px 24px;max-width:1120px;margin:0 auto">
  <nav><a href="/">360PARTES Inicio</a> · <a href="/registro">Crear cuenta</a></nav>
  <h1>${esc(page.h1)}</h1>
  <p>${esc(page.lead)}</p>
  <h2>Capacidades principales</h2>
  <ul>${page.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
  <h2>Preguntas frecuentes</h2>
  ${page.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}
  <h2>Otras soluciones 360PARTES</h2>
  <ul>${SEO_PAGES.filter((o) => o.slug !== page.slug)
    .map((o) => `<li><a href="/${o.slug}">${esc(o.h1)}</a></li>`)
    .join('')}</ul>
</main>
`.trim();

  let pageHtml = replaceHeadMeta(baseHtml, {
    title: page.title,
    description: page.description,
    keywords: page.keywords,
    canonicalUrl,
    jsonLdObj: jsonLd,
  });
  pageHtml = injectRootContent(pageHtml, pageBody);

  const outDir = path.join(DIST_DIR, page.slug);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), pageHtml, 'utf-8');
  console.log(`[prerender-seo] Generated dist/${page.slug}/index.html`);
}
