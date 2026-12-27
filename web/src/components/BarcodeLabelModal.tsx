import { useMemo, useState } from 'react';
import { Printer, Barcode, X, Minus, Plus } from 'lucide-react';
import AnimatedModal from './AnimatedModal';
import { escapeHtml, formatMoney, sanitizeImageUrl, type BarcodeLabelSettings, type OperationalSettings } from '../utils/formatting';
import { useTranslation } from 'react-i18next';

// Tabla Code 128B (ASCII 32..126 + Start B=104 + Stop=106)
const CODE128_PATTERNS: string[] = [
  '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213',
  '221312','231212','112232','122132','122231','113222','123122','123221','223211','221132',
  '221231','213212','223112','312131','311222','321122','321221','312212','322112','322211',
  '212123','212321','232121','111323','131123','131321','112313','132113','132311','211313',
  '231113','231311','112133','112331','132131','113123','113321','133121','313121','211331',
  '231131','213113','213311','213131','311123','311321','331121','312113','312311','332111',
  '314111','221411','431111','111224','111422','121124','121421','141122','141221','112214',
  '112412','122114','122411','142112','142211','241211','221114','413111','241112','134111',
  '111242','121142','121241','114212','124112','124211','411212','421112','421211','212141',
  '214121','412121','111143','111341','131141','114113','114311','411113','411311','113141',
  '114131','311141','411131','211412','211214','211232','2331112',
];

export function encodeCode128BSvg(rawValue: string, height = 38): { svg: string; width: number } {
  const clean = (rawValue || '000000')
    .replace(/[^\x20-\x7E]/g, '')
    .slice(0, 32) || '000000';

  const codes: number[] = [104]; // Start Code B
  let checksum = 104;
  for (let i = 0; i < clean.length; i++) {
    const val = clean.charCodeAt(i) - 32;
    codes.push(val);
    checksum += val * (i + 1);
  }
  codes.push(checksum % 103);
  codes.push(106); // Stop

  const bars: Array<{ x: number; w: number }> = [];
  let cursor = 10; // Quiet zone left
  for (const code of codes) {
    const pattern = CODE128_PATTERNS[code] || CODE128_PATTERNS[0];
    for (let i = 0; i < pattern.length; i++) {
      const w = Number(pattern[i]);
      if (i % 2 === 0) {
        bars.push({ x: cursor, w });
      }
      cursor += w;
    }
  }
  const totalWidth = cursor + 10; // Quiet zone right
  const rects = bars
    .map((b) => `<rect x="${b.x}" y="0" width="${b.w}" height="${height}" fill="#000000" />`)
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${height}" width="100%" height="${height}" preserveAspectRatio="none">${rects}</svg>`;
  return { svg, width: totalWidth };
}

export const LABEL_DIMENSIONS: Record<string, { wMm: number; hMm: number; label: string }> = {
  '40x20mm': { wMm: 40, hMm: 20, label: '40 × 20 mm (Mini)' },
  '50x25mm': { wMm: 50, hMm: 25, label: '50 × 25 mm (Estándar)' },
  '60x40mm': { wMm: 60, hMm: 40, label: '60 × 40 mm (Grande)' },
};

export interface BarcodeLabelPreviewProps {
  name: string;
  code: string;
  price?: number | null;
  brandName?: string;
  logoUrl?: string | null;
  config?: Partial<BarcodeLabelSettings> | null;
  settings?: Partial<OperationalSettings> | null;
}

export function BarcodeLabelPreview({
  name,
  code,
  price,
  brandName,
  logoUrl,
  config,
  settings,
}: BarcodeLabelPreviewProps) {
  const { t } = useTranslation();
  const sizeKey = config?.size || '50x25mm';
  const dim = LABEL_DIMENSIONS[sizeKey] || LABEL_DIMENSIONS['50x25mm'];
  const showName = config?.show_name !== false;
  const showSku = config?.show_sku !== false;
  const showPrice = config?.show_price !== false;
  const showBrand = config?.show_brand !== false;
  const showLogo = Boolean(config?.show_logo && logoUrl);
  const pricePrefix = config?.price_prefix ?? 'PVP';
  const { svg } = useMemo(() => encodeCode128BSvg(code || 'SKU-0001', sizeKey === '40x20mm' ? 28 : sizeKey === '60x40mm' ? 46 : 36), [code, sizeKey]);

  const scale = sizeKey === '40x20mm' ? 4.4 : sizeKey === '60x40mm' ? 3.8 : 4.2;

  return (
    <div
      className="bg-white text-slate-950 rounded-lg border border-slate-300 shadow-sm flex flex-col justify-between overflow-hidden select-none mx-auto"
      style={{
        width: `${Math.round(dim.wMm * scale)}px`,
        minHeight: `${Math.round(dim.hMm * scale)}px`,
        padding: sizeKey === '40x20mm' ? '6px 8px' : '8px 10px',
      }}
    >
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1 min-w-0">
          {showLogo && logoUrl && (
            <img src={logoUrl} alt="" className="h-3.5 w-3.5 object-contain shrink-0" />
          )}
          {showBrand && (
            <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-600 truncate">
              {brandName || '360PARTES'}
            </span>
          )}
        </div>
        {showPrice && price !== undefined && price !== null && (
          <span className="text-[11px] font-extrabold font-mono-num text-slate-950 shrink-0">
            {pricePrefix ? `${pricePrefix} ` : ''}
            {formatMoney(price, settings)}
          </span>
        )}
      </div>

      {showName && (
        <div className="text-[10.5px] font-bold leading-tight text-slate-900 truncate my-0.5">
          {name || t('Producto de ejemplo')}
        </div>
      )}

      <div className="my-0.5" dangerouslySetInnerHTML={{ __html: svg }} />

      {showSku && (
        <div className="text-center text-[9.5px] font-mono font-bold tracking-widest text-slate-800 leading-none">
          {code || t('SKU-0001')}
        </div>
      )}
    </div>
  );
}

interface BarcodeLabelModalProps {
  open: boolean;
  onClose: () => void;
  product: {
    name: string;
    sku?: string | null;
    barcode?: string | null;
    sale_price?: number | null;
  } | null;
  brandName?: string;
  logoUrl?: string | null;
  settings?: Partial<OperationalSettings> | null;
}

export default function BarcodeLabelModal({
  open,
  onClose,
  product,
  brandName,
  logoUrl,
  settings,
}: BarcodeLabelModalProps) {
  const { t } = useTranslation();
  const defaultCfg = settings?.barcode_label;
  const [size, setSize] = useState<'40x20mm' | '50x25mm' | '60x40mm'>(
    (defaultCfg?.size as any) || '50x25mm'
  );
  const [copies, setCopies] = useState(1);

  if (!open || !product) return null;

  const code = (product.barcode || product.sku || 'SKU-0001').trim();
  const effectiveCfg: BarcodeLabelSettings = {
    size,
    show_name: defaultCfg?.show_name !== false,
    show_sku: defaultCfg?.show_sku !== false,
    show_price: defaultCfg?.show_price !== false,
    show_brand: defaultCfg?.show_brand !== false,
    show_logo: Boolean(defaultCfg?.show_logo),
    price_prefix: defaultCfg?.price_prefix ?? 'PVP',
  };

  const handlePrint = () => {
    const dim = LABEL_DIMENSIONS[size] || LABEL_DIMENSIONS['50x25mm'];
    const { svg } = encodeCode128BSvg(code, size === '40x20mm' ? 26 : size === '60x40mm' ? 46 : 34);
    const priceText =
      effectiveCfg.show_price && product.sale_price != null
        ? `${effectiveCfg.price_prefix ? `${effectiveCfg.price_prefix} ` : ''}${formatMoney(product.sale_price, settings)}`
        : '';

    const safeLogo = sanitizeImageUrl(logoUrl);
    const singleLabelHtml = `
      <div class="label">
        <div class="top">
          <div class="brand">
            ${effectiveCfg.show_logo && safeLogo ? `<img src="${safeLogo}" class="logo" />` : ''}
            ${effectiveCfg.show_brand ? `<span>${escapeHtml(brandName || '360PARTES')}</span>` : ''}
          </div>
          ${priceText ? `<div class="price">${escapeHtml(priceText)}</div>` : ''}
        </div>
        ${effectiveCfg.show_name ? `<div class="name">${escapeHtml(product.name)}</div>` : ''}
        <div class="barcode">${svg}</div>
        ${effectiveCfg.show_sku ? `<div class="sku">${escapeHtml(code)}</div>` : ''}
      </div>
    `;

    const allLabels = Array.from({ length: Math.max(1, Math.min(200, copies)) })
      .map(() => singleLabelHtml)
      .join('');

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Etiqueta ${escapeHtml(code)}</title>
  <style>
    @page { size: ${dim.wMm}mm ${dim.hMm}mm; margin: 0; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: Arial, Helvetica, sans-serif; color: #000; background: #fff; }
    .label {
      width: ${dim.wMm}mm;
      height: ${dim.hMm}mm;
      padding: ${size === '40x20mm' ? '1.2mm 1.8mm' : '1.8mm 2.2mm'};
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
      overflow: hidden;
    }
    .top { display: flex; align-items: center; justify-content: space-between; gap: 1mm; }
    .brand { display: flex; align-items: center; gap: 1mm; font-size: ${size === '40x20mm' ? '6pt' : '7pt'}; font-weight: 800; text-transform: uppercase; overflow: hidden; white-space: nowrap; }
    .logo { height: 3mm; width: 3mm; object-fit: contain; }
    .price { font-size: ${size === '40x20mm' ? '7.5pt' : '9pt'}; font-weight: 900; white-space: nowrap; }
    .name { font-size: ${size === '40x20mm' ? '6.8pt' : '8pt'}; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .barcode { width: 100%; line-height: 0; }
    .sku { text-align: center; font-family: 'Courier New', monospace; font-size: ${size === '40x20mm' ? '6.5pt' : '7.5pt'}; font-weight: 700; letter-spacing: 0.8px; }
  </style>
</head>
<body>${allLabels}<script>window.onload=function(){window.print();};</script></body>
</html>`;

    const win = window.open('', '_blank', 'width=460,height=420');
    if (win) {
      win.document.write(html);
      win.document.close();
    }
  };

  return (
    <AnimatedModal open={open} onClose={onClose} maxWidthClass="max-w-md">
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[var(--brand-primary)]/15 text-[var(--brand-primary)] flex items-center justify-center">
              <Barcode size={17} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                 {t('Imprimir Etiqueta Térmica')} </h3>
              <p className="text-[11px] text-slate-500 truncate max-w-[260px]">
                {product.name} · {code}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-4 rounded-xl bg-slate-100/90 dark:bg-slate-950/70 border border-dashed border-slate-300 dark:border-slate-700">
          <BarcodeLabelPreview
            name={product.name}
            code={code}
            price={product.sale_price}
            brandName={brandName}
            logoUrl={logoUrl}
            config={effectiveCfg}
            settings={settings}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="label-field">{t('Tamaño de etiqueta')}</label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['40x20mm', '50x25mm', '60x40mm'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSize(sz)}
                  className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                    size === sz
                      ? 'bg-[var(--brand-primary)] text-white border-transparent'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {sz.replace('mm', '')}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label-field">{t('Cantidad de copias')}</label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCopies((c) => Math.max(1, c - 1))}
                className="btn-secondary p-2"
              >
                <Minus size={14} />
              </button>
              <input
                type="number"
                min={1}
                max={200}
                value={copies}
                onChange={(e) => setCopies(Math.max(1, Math.min(200, Number(e.target.value) || 1)))}
                className="input-field text-center font-mono-num font-bold"
              />
              <button
                type="button"
                onClick={() => setCopies((c) => Math.min(200, c + 1))}
                className="btn-secondary p-2"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <button type="button" onClick={onClose} className="btn-secondary text-xs">
             {t('Cancelar')} </button>
          <button type="button" onClick={handlePrint} className="btn-primary text-xs">
            <Printer size={14} />  {t('Imprimir')} {copies > 1 ? t('{{v0}} etiquetas', { v0: copies }) : t('etiqueta')}
          </button>
        </div>
      </div>
    </AnimatedModal>
  );
}
