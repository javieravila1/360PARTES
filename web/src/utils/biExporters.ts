import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatMoney, type OperationalSettings } from './formatting';
import type { BiCanvasWidget, BiQueryResult } from './biTypes';

function safeSlug(title: string): string {
  const clean = (title || 'reporte_bi')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase();
  const stamp = new Date().toISOString().slice(0, 10);
  return `${clean || 'reporte_bi'}_${stamp}`;
}

function fmtCell(val: any, fmt: string | undefined, opSettings?: OperationalSettings | null): string {
  if (val === null || val === undefined || val === '') return '—';
  const num = Number(val);
  if (fmt === 'money' && !Number.isNaN(num)) return formatMoney(num, opSettings);
  if (fmt === 'percent' && !Number.isNaN(num)) return `${num.toFixed(1)}%`;
  if (fmt === 'number' && !Number.isNaN(num)) return num.toLocaleString('es-CO');
  return String(val);
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function asciiSafe(text: string): string {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, ' ');
}

/**
 * 1. EXCEL MULTI-HOJA PROFESIONAL (.xlsx):
 *    - Hoja 1: Resumen_Ejecutivo (KPIs + metadatos + SHA-256)
 *    - Hoja 2: Agrupado_BI (Resumen por dimensión / Pivot + % Participación)
 *    - Hoja 3: Detalle_Registros (Registros crudos filtrados)
 */
export function exportBiExcel(opts: {
  title: string;
  result: BiQueryResult;
  groupLabel: string;
  detailRows: Array<Record<string, any>>;
  opSettings?: OperationalSettings | null;
}) {
  const { title, result, groupLabel, detailRows, opSettings } = opts;
  const wb = XLSX.utils.book_new();
  const utcStamp = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

  // Hoja 1: Resumen_Ejecutivo
  const sheet1Rows: any[][] = [
    [title],
    [`Fuente: ${result.source_label} · Generado: ${utcStamp} · SHA-256: ${result.sha256_fingerprint.slice(0, 16)}`],
    [],
    ['Indicador KPI', 'Valor', 'Detalle'],
    ...result.kpis.map((k) => [
      k.label,
      fmtCell(k.value, k.format, opSettings),
      k.key === 'records_count' ? result.source_label : k.agg_label,
    ]),
  ];
  const ws1 = XLSX.utils.aoa_to_sheet(sheet1Rows);
  ws1['!cols'] = [{ wch: 32 }, { wch: 24 }, { wch: 28 }];
  XLSX.utils.book_append_sheet(wb, ws1, 'Resumen_Ejecutivo');

  // Hoja 2: Agrupado_BI
  const hasPivot = Boolean(result.pivot_by && result.pivot_columns?.length);
  const groupedHeader = hasPivot
    ? [groupLabel, 'Registros', '% Participación', ...result.pivot_columns, result.metrics[0]?.label || 'Total']
    : [groupLabel, 'Registros', '% Participación', ...result.metrics.map((m) => m.label)];

  const groupedBody = result.rows.map((r) => {
    if (hasPivot) {
      return [
        r.label,
        r.count,
        `${r.share_pct}%`,
        ...result.pivot_columns.map((pc) => fmtCell(r.pivot?.[pc] ?? 0, result.metrics[0]?.format, opSettings)),
        fmtCell(r.value, result.metrics[0]?.format, opSettings),
      ];
    }
    return [
      r.label,
      r.count,
      `${r.share_pct}%`,
      ...result.metrics.map((m) => fmtCell(r[`m_${m.key}`], m.format, opSettings)),
    ];
  });

  const sheet2Rows: any[][] = [
    [`Resumen por ${groupLabel}`],
    [`${result.total_count} registros analizados · ${result.total_groups} grupos`],
    [],
    groupedHeader,
    ...groupedBody,
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(sheet2Rows);
  ws2['!cols'] = groupedHeader.map((_, idx) => ({ wch: idx === 0 ? 34 : 18 }));
  XLSX.utils.book_append_sheet(wb, ws2, 'Agrupado_BI');

  // Hoja 3: Detalle_Registros
  const detailHeader = result.detail_columns.map((c) => c.label);
  const detailBody = detailRows.map((dr) =>
    result.detail_columns.map((c) => fmtCell(dr[c.key], c.format, opSettings))
  );
  const sheet3Rows: any[][] = [
    [`Detalle de ${result.source_label}`],
    [`Mostrando ${detailRows.length} registros`],
    [],
    detailHeader,
    ...detailBody,
  ];
  const ws3 = XLSX.utils.aoa_to_sheet(sheet3Rows);
  ws3['!cols'] = detailHeader.map((_, idx) => ({ wch: idx <= 2 ? 22 : 16 }));
  XLSX.utils.book_append_sheet(wb, ws3, 'Detalle_Registros');

  XLSX.writeFile(wb, `${safeSlug(title)}.xlsx`);
}

/**
 * 2. PDF EJECUTIVO (diseño corporativo idéntico y superior al de referencia):
 *    - Encabezado azul marino con marca del dueño
 *    - Tarjetas KPI
 *    - Gráfica vectorial horizontal ejecutiva con barras de color + valores + %
 *    - Tabla Resumen Agrupada (autoTable)
 *    - Pie con usuario, negocio, huella SHA-256 y numeración de páginas
 */
export function exportBiExecutivePdf(opts: {
  title: string;
  brandName: string;
  businessName: string;
  userEmail: string;
  groupLabel: string;
  result: BiQueryResult;
  opSettings?: OperationalSettings | null;
}) {
  const { title, brandName, businessName, userEmail, groupLabel, result, opSettings } = opts;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const utcStamp = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

  // Header corporativo oscuro
  doc.setFillColor(15, 34, 71);
  doc.rect(0, 0, pageW, 28, 'F');
  doc.setTextColor(147, 197, 253);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text(asciiSafe(`${brandName.toUpperCase()}  |  CONSTRUCTOR DE REPORTES BI`), 14, 9);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.text(asciiSafe(title), 14, 17);

  doc.setTextColor(203, 213, 225);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(
    asciiSafe(
      `Fuente: ${result.source_label} | Agrupado por: ${groupLabel} | Registros: ${result.total_count} | Generado: ${utcStamp}`
    ),
    14,
    23.5
  );

  // Tarjetas KPI
  const kpisToDraw = result.kpis.slice(0, 4);
  const gap = 5;
  const cardW = (pageW - 28 - gap * (kpisToDraw.length - 1)) / Math.max(1, kpisToDraw.length);
  const kpiY = 34;

  kpisToDraw.forEach((k, idx) => {
    const x = 14 + idx * (cardW + gap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, kpiY, cardW, 21, 2.5, 2.5, 'FD');

    doc.setTextColor(100, 116, 139);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.text(asciiSafe(k.label), x + 4, kpiY + 6.5);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text(asciiSafe(fmtCell(k.value, k.format, opSettings)), x + 4, kpiY + 14);

    doc.setTextColor(100, 116, 139);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text(asciiSafe(k.key === 'records_count' ? result.source_label : k.agg_label), x + 4, kpiY + 18.8);
  });

  // Visualización ejecutiva horizontal vectorial (Top 8)
  let cursorY = 63;
  const primaryMetric = result.metrics[0];
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10.5);
  doc.setFont('helvetica', 'bold');
  doc.text(
    asciiSafe(`Visualizacion ejecutiva: ${primaryMetric?.label || 'Total'} por ${groupLabel}`),
    14,
    cursorY
  );
  cursorY += 5;

  const topBars = result.rows.slice(0, 8);
  const maxVal = Math.max(1, ...topBars.map((r) => Number(r.value || 0)));
  const labelW = 62;
  const valW = 54;
  const barX = 14 + labelW;
  const barMaxW = pageW - 28 - labelW - valW;

  topBars.forEach((row) => {
    const val = Number(row.value || 0);
    const barW = Math.max(1.5, (Math.max(0, val) / maxVal) * barMaxW);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(51, 65, 85);
    doc.text(asciiSafe(String(row.label).slice(0, 32)), 14, cursorY + 3.8);

    doc.setFillColor(241, 245, 249);
    doc.roundedRect(barX, cursorY, barMaxW, 5, 1, 1, 'F');

    doc.setFillColor(37, 99, 235);
    doc.roundedRect(barX, cursorY, barW, 5, 1, 1, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 34, 71);
    const formattedVal = `${fmtCell(val, primaryMetric?.format, opSettings)} (${row.share_pct}%)`;
    doc.text(asciiSafe(formattedVal), barX + barMaxW + 3, cursorY + 3.8);

    cursorY += 7;
  });

  // Tabla Resumen Agrupada
  cursorY += 5;
  doc.setFontSize(10.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(asciiSafe('Tabla Resumen Agrupada'), 14, cursorY);

  const hasPivot = Boolean(result.pivot_by && result.pivot_columns?.length);
  const head = hasPivot
    ? [[groupLabel, 'Registros', '% Part.', ...result.pivot_columns.slice(0, 5), primaryMetric?.label || 'Total']]
    : [[groupLabel, 'Registros', '% Part.', ...result.metrics.map((m) => m.label)]];

  const body = result.rows.map((r) => {
    if (hasPivot) {
      return [
        asciiSafe(String(r.label)),
        String(r.count),
        `${r.share_pct}%`,
        ...result.pivot_columns
          .slice(0, 5)
          .map((pc) => asciiSafe(fmtCell(r.pivot?.[pc] ?? 0, primaryMetric?.format, opSettings))),
        asciiSafe(fmtCell(r.value, primaryMetric?.format, opSettings)),
      ];
    }
    return [
      asciiSafe(String(r.label)),
      String(r.count),
      `${r.share_pct}%`,
      ...result.metrics.map((m) => asciiSafe(fmtCell(r[`m_${m.key}`], m.format, opSettings))),
    ];
  });

  autoTable(doc, {
    startY: cursorY + 3,
    head: head.map((row) => row.map((c) => asciiSafe(c))),
    body,
    theme: 'striped',
    headStyles: { fillColor: [30, 64, 150], textColor: 255, fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 7.8, textColor: [30, 41, 59] },
    margin: { left: 14, right: 14, bottom: 16 },
  });

  // Footer en todas las páginas
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, pageH - 12, pageW - 14, pageH - 12);
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      asciiSafe(
        `${brandName} BI | Sede: ${businessName} | Usuario: ${userEmail} | SHA-256: ${result.sha256_fingerprint.slice(0, 14)} | Pagina ${p} de ${totalPages}`
      ),
      14,
      pageH - 7.5
    );
  }

  doc.save(`${safeSlug(title)}.pdf`);
}

/**
 * 2B. PDF EJECUTIVO DE LIENZO VISUAL PERSONALIZADO (exporta TODOS los bloques en el orden arrastrado!)
 */
export function exportCanvasExecutivePdf(opts: {
  title: string;
  brandName: string;
  businessName: string;
  userEmail: string;
  widgets: BiCanvasWidget[];
  widgetResults: Record<string, BiQueryResult>;
  opSettings?: OperationalSettings | null;
}) {
  const { title, brandName, businessName, userEmail, widgets, widgetResults, opSettings } = opts;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const utcStamp = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

  doc.setFillColor(15, 34, 71);
  doc.rect(0, 0, pageW, 26, 'F');
  doc.setTextColor(147, 197, 253);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text(asciiSafe(`${brandName.toUpperCase()}  |  TABLERO VISUAL BI PERSONALIZADO`), 14, 9);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14.5);
  doc.text(asciiSafe(title), 14, 17);
  doc.setTextColor(203, 213, 225);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text(asciiSafe(`Sede: ${businessName} | Bloques: ${widgets.length} | Generado: ${utcStamp}`), 14, 22.8);

  let y = 34;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageH - 18) {
      doc.addPage();
      y = 18;
    }
  };

  for (const w of widgets) {
    if (w.type === 'note') {
      ensureSpace(22);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(14, y, pageW - 28, 18, 2, 2, 'FD');
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(asciiSafe(w.title), 18, y + 6.5);
      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(asciiSafe((w.note_text || '').slice(0, 180)), 18, y + 13);
      y += 23;
      continue;
    }

    const res = widgetResults[w.id];
    if (!res) continue;

    if (w.type === 'kpi') {
      ensureSpace(32);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(asciiSafe(w.title), 14, y);
      y += 4;
      const kpis = res.kpis.slice(0, 4);
      const gap = 5;
      const cw = (pageW - 28 - gap * (kpis.length - 1)) / Math.max(1, kpis.length);
      kpis.forEach((k, idx) => {
        const x = 14 + idx * (cw + gap);
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(x, y, cw, 20, 2, 2, 'FD');
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100, 116, 139);
        doc.text(asciiSafe(k.label), x + 4, y + 6);
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text(asciiSafe(fmtCell(k.value, k.format, opSettings)), x + 4, y + 14.5);
      });
      y += 27;
    } else if (w.type === 'chart') {
      const top = res.rows.slice(0, 7);
      ensureSpace(14 + top.length * 7);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(asciiSafe(`${w.title} (${res.source_label})`), 14, y);
      y += 5;
      const maxVal = Math.max(1, ...top.map((r) => Number(r.value || 0)));
      const pm = res.metrics[0];
      top.forEach((r) => {
        const val = Number(r.value || 0);
        const bw = Math.max(1.5, (Math.max(0, val) / maxVal) * (pageW - 145));
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(51, 65, 85);
        doc.text(asciiSafe(String(r.label).slice(0, 30)), 14, y + 3.6);
        doc.setFillColor(241, 245, 249);
        doc.roundedRect(76, y, pageW - 145, 4.8, 1, 1, 'F');
        doc.setFillColor(37, 99, 235);
        doc.roundedRect(76, y, bw, 4.8, 1, 1, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 34, 71);
        doc.text(asciiSafe(`${fmtCell(val, pm?.format, opSettings)} (${r.share_pct}%)`), pageW - 65, y + 3.6);
        y += 6.8;
      });
      y += 5;
    } else {
      ensureSpace(40);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(asciiSafe(w.title), 14, y);
      const head = [['Grupo', 'Reg.', '% Part.', ...res.metrics.map((m) => m.label)]];
      const body = res.rows.slice(0, 12).map((r) => [
        asciiSafe(String(r.label)),
        String(r.count),
        `${r.share_pct}%`,
        ...res.metrics.map((m) => asciiSafe(fmtCell(r[`m_${m.key}`], m.format, opSettings))),
      ]);
      autoTable(doc, {
        startY: y + 3,
        head: head.map((row) => row.map((c) => asciiSafe(c))),
        body,
        theme: 'striped',
        headStyles: { fillColor: [30, 64, 150], textColor: 255, fontSize: 7.8 },
        bodyStyles: { fontSize: 7.5 },
        margin: { left: 14, right: 14, bottom: 16 },
      });
      y = ((doc as any).lastAutoTable?.finalY || y + 30) + 8;
    }
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      asciiSafe(`${brandName} BI | Usuario: ${userEmail} | Pagina ${p} de ${totalPages}`),
      14,
      pageH - 7.5
    );
  }
  doc.save(`${safeSlug(title)}_tablero.pdf`);
}

/** 3. CSV (UTF-8 con BOM para abrir con tildes perfectas en Excel) */
export function exportBiCsv(title: string, groupLabel: string, result: BiQueryResult) {
  const headers = [groupLabel, 'Registros', '% Participacion', ...result.metrics.map((m) => m.label)];
  const lines = [
    headers.map((h) => `"${String(h).replace(/"/g, '""')}"`).join(','),
    ...result.rows.map((r) =>
      [r.label, r.count, r.share_pct, ...result.metrics.map((m) => r[`m_${m.key}`] ?? 0)]
        .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
        .join(',')
    ),
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, `${safeSlug(title)}.csv`);
}

/** 4. JSON con metadatos y huella SHA-256 */
export function exportBiJson(title: string, result: BiQueryResult) {
  const payload = {
    report_title: title,
    generated_at: new Date().toISOString(),
    sha256_fingerprint: result.sha256_fingerprint,
    data_source: result.data_source,
    source_label: result.source_label,
    group_by: result.group_by,
    pivot_by: result.pivot_by,
    total_count: result.total_count,
    kpis: result.kpis,
    rows: result.rows,
    detail_rows: result.detail_rows,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8;' });
  downloadBlob(blob, `${safeSlug(title)}.json`);
}

/** 5. XML estructurado con huella SHA-256 */
export function exportBiXml(title: string, result: BiQueryResult) {
  const esc = (v: any) =>
    String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const kpiXml = result.kpis
    .map(
      (k) =>
        `    <Kpi key="${esc(k.key)}" label="${esc(k.label)}" aggregation="${esc(k.agg_label)}">${esc(k.value)}</Kpi>`
    )
    .join('\n');

  const rowsXml = result.rows
    .map((r) => {
      const mXml = result.metrics
        .map((m) => `      <Metric key="${esc(m.key)}" label="${esc(m.label)}">${esc(r[`m_${m.key}`] ?? 0)}</Metric>`)
        .join('\n');
      return `    <Group label="${esc(r.label)}" count="${esc(r.count)}" share_pct="${esc(r.share_pct)}">\n${mXml}\n    </Group>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<BiReport title="${esc(title)}" source="${esc(result.source_label)}" groupBy="${esc(result.group_by)}" generatedAt="${new Date().toISOString()}" sha256="${esc(result.sha256_fingerprint)}">
  <Kpis>
${kpiXml}
  </Kpis>
  <Groups total="${result.total_groups}">
${rowsXml}
  </Groups>
</BiReport>`;

  const blob = new Blob([xml], { type: 'application/xml;charset=utf-8;' });
  downloadBlob(blob, `${safeSlug(title)}.xml`);
}
