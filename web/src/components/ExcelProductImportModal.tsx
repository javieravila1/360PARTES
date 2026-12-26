import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { Download, FileSpreadsheet, Upload, X, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../api/client';
import { useTranslation } from 'react-i18next';

export interface ParsedProductRow {
  sku?: string;
  barcode?: string;
  name: string;
  description?: string;
  category_name?: string;
  brand_name?: string;
  cost_price: number;
  selling_price: number;
  current_stock: number;
  min_stock: number;
  location?: string;
}

function normalizeHeader(raw: string): string {
  return String(raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function toNumber(val: unknown, fallback = 0): number {
  if (val === undefined || val === null || String(val).trim() === '') return fallback;
  if (typeof val === 'number' && !Number.isNaN(val)) return val;
  const cleaned = String(val)
    .replace(/[$\s]/g, '')
    .replace(/\.(?=\d{3}(\D|$))/g, '')
    .replace(',', '.');
  if (!cleaned) return fallback;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function mapRawExcelRows(rawRows: Record<string, unknown>[]): ParsedProductRow[] {
  return rawRows
    .map((row) => {
      const normalized: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(row)) {
        normalized[normalizeHeader(k)] = v;
      }
      const pick = (...keys: string[]) => {
        for (const k of keys) {
          const val = normalized[k];
          if (val !== undefined && val !== null && String(val).trim() !== '') return val;
        }
        return undefined;
      };

      const name = String(pick('nombre', 'producto', 'articulo', 'name', 'title', 'item') ?? '').trim();
      const sku = pick('sku', 'codigo', 'referencia', 'ref', 'code');
      const barcode = pick('codigobarras', 'codigodebarras', 'barcode', 'ean', 'upc');
      const category = pick('categoria', 'category', 'linea', 'grupo');
      const brand = pick('marca', 'brand', 'fabricante');
      const description = pick('descripcion', 'description', 'detalle');
      const location = pick('ubicacion', 'estante', 'bodega', 'location');
      const costPrice = toNumber(pick('preciocompra', 'costo', 'costprice', 'cost', 'valorcompra'), 0);
      const sellingPrice = toNumber(pick('precioventa', 'precio', 'sellingprice', 'price', 'pvp', 'valorventa'), 0);
      const stock = toNumber(pick('stockinicial', 'stock', 'cantidad', 'existencia', 'currentstock', 'qty'), 0);
      const minStock = toNumber(pick('stockminimo', 'minimo', 'minstock'), 5);

      return {
        sku: sku ? String(sku).trim() : undefined,
        barcode: barcode ? String(barcode).trim() : undefined,
        name,
        description: description ? String(description).trim() : undefined,
        category_name: category ? String(category).trim() : undefined,
        brand_name: brand ? String(brand).trim() : undefined,
        cost_price: Math.max(0, costPrice),
        selling_price: Math.max(0, sellingPrice),
        current_stock: Math.max(0, stock),
        min_stock: Math.max(0, minStock),
        location: location ? String(location).trim() : undefined,
      };
    })
    .filter((r) => r.name.length > 0);
}

export default function ExcelProductImportModal({
  open,
  onClose,
  onImported,
}: {
  open: boolean;
  onClose: () => void;
  onImported: () => void;
}) {
  const { t } = useTranslation();
  const [rows, setRows] = useState<ParsedProductRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [updateExisting, setUpdateExisting] = useState(true);
  const [importing, setImporting] = useState(false);

  if (!open) return null;

  const downloadTemplate = () => {
    const sample = [
      {
        SKU: 'REP-1001',
        Nombre: 'Kit Arrastre Reforzado 428H',
        Categoria: 'Transmisión',
        Marca: 'Cassarella',
        Precio_Compra: 52000,
        Precio_Venta: 89000,
        Stock_Inicial: 20,
        Stock_Minimo: 5,
        Codigo_Barras: '7701234567890',
        Ubicacion: 'Estante A-1',
        Descripcion: 'Kit completo cadena, piñón y catalina',
      },
      {
        SKU: 'LUB-2004',
        Nombre: 'Aceite Sintético 10W-40 1L',
        Categoria: 'Lubricantes',
        Marca: 'Motul',
        Precio_Compra: 24000,
        Precio_Venta: 38500,
        Stock_Inicial: 35,
        Stock_Minimo: 8,
        Codigo_Barras: '7709876543210',
        Ubicacion: 'Estante B-3',
        Descripcion: 'Lubricante 4T de alto desempeño',
      },
    ];
    const ws = XLSX.utils.json_to_sheet(sample);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Productos');
    XLSX.writeFile(wb, 'Plantilla_Importacion_360PARTES.xlsx');
    toast.success(t('Plantilla Excel descargada.'));
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = new Uint8Array(ev.target?.result as ArrayBuffer);
        const wb = XLSX.read(data, { type: 'array' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });
        const mapped = mapRawExcelRows(json);
        if (mapped.length === 0) {
          toast.warning(t('No se encontraron filas válidas (verifica que exista la columna "Nombre").'));
          setRows([]);
          return;
        }
        setRows(mapped);
        toast.info(t('{{v0}} productos listos para previsualizar e importar.', { v0: mapped.length }));
      } catch {
        toast.error(t('No se pudo leer el archivo Excel. Verifica que sea .xlsx, .xls o .csv.'));
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const confirmImport = async () => {
    if (rows.length === 0) return;
    setImporting(true);
    try {
      const { data } = await apiClient.post('/products/bulk-import', {
        rows,
        update_existing_by_sku: updateExisting,
      });
      toast.success(
        t('Importación lista: {{v0}} creados, {{v1}} actualizados{{v2}}.', { v0: data.created, v1: data.updated, v2: data.skipped ? `, ${data.skipped} omitidos` : '' })
      );
      setRows([]);
      setFileName('');
      onImported();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('Error durante la importación masiva.'));
    } finally {
      setImporting(false);
    }
  };

  const zeroPriceCount = rows.filter((r) => r.selling_price <= 0).length;

  return (
    <div className="fixed inset-0 z-[80] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-emerald-500" />
               {t('Importación Masiva de Productos (Onboarding Express)')} </h3>
            <p className="text-xs text-slate-500 mt-0.5">
               {t('Carga hasta 2.000 productos en segundos desde Excel (.xlsx, .xls, .csv). Categorías y marcas nuevas se crean automáticamente.')} </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <button
            type="button"
            onClick={downloadTemplate}
            className="p-4 rounded-2xl border border-dashed border-sky-400/60 bg-sky-500/5 hover:bg-sky-500/10 text-left flex items-center gap-3 cursor-pointer transition"
          >
            <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 dark:text-white">{t('1. Descargar Plantilla Excel')}</div>
              <div className="text-[11px] text-slate-500">{t('Formato listo con ejemplos y columnas estándar')}</div>
            </div>
          </button>

          <label className="p-4 rounded-2xl border border-dashed border-emerald-400/60 bg-emerald-500/5 hover:bg-emerald-500/10 text-left flex items-center gap-3 cursor-pointer transition">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Upload className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-slate-900 dark:text-white truncate">
                {fileName ? fileName : t('2. Seleccionar Archivo Excel')}
              </div>
              <div className="text-[11px] text-slate-500">{t('Acepta .xlsx, .xls o .csv (máx. 2.000 filas)')}</div>
            </div>
            <input type="file" accept=".xlsx,.xls,.csv" className="hidden" onChange={handleFile} />
          </label>
        </div>

        {rows.length > 0 && (
          <div className="flex-1 min-h-0 flex flex-col space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold">
                  {t('{{v0}} productos detectados', { v0: rows.length })}</span>
                {zeroPriceCount > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 font-semibold inline-flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> {zeroPriceCount}  {t('con precio venta $0')} </span>
                )}
              </div>
              <label className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={updateExisting}
                  onChange={(e) => setUpdateExisting(e.target.checked)}
                />
                 {t('Actualizar si el SKU ya existe')} </label>
            </div>

            <div className="overflow-auto rounded-2xl border border-slate-200 dark:border-slate-800 max-h-60">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead className="bg-slate-50 dark:bg-slate-800/70 sticky top-0 text-slate-500 uppercase text-[10px]">
                  <tr>
                    <th className="py-2 px-3">SKU</th>
                    <th className="py-2 px-3">{t('Nombre')}</th>
                    <th className="py-2 px-3">{t('Categoría / Marca')}</th>
                    <th className="py-2 px-3 text-right">{t('Costo')}</th>
                    <th className="py-2 px-3 text-right">{t('Precio')}</th>
                    <th className="py-2 px-3 text-right">{t('Stock')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
                  {rows.slice(0, 25).map((r, i) => (
                    <tr key={`${r.sku || r.name}-${i}`}>
                      <td className="py-1.5 px-3 font-mono text-slate-500">{r.sku || '—'}</td>
                      <td className="py-1.5 px-3 font-semibold text-slate-900 dark:text-white">{r.name}</td>
                      <td className="py-1.5 px-3 text-slate-500">
                        {[r.category_name, r.brand_name].filter(Boolean).join(' · ') || '—'}
                      </td>
                      <td className="py-1.5 px-3 text-right font-mono">${r.cost_price.toLocaleString('es-CO')}</td>
                      <td className="py-1.5 px-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                        ${r.selling_price.toLocaleString('es-CO')}
                      </td>
                      <td className="py-1.5 px-3 text-right font-mono">{r.current_stock}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {rows.length > 25 && (
              <p className="text-[11px] text-slate-400">{t('Mostrando las primeras 25 de {{v0}} filas...', { v0: rows.length })}</p>
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
          >
             {t('Cancelar')} </button>
          <button
            type="button"
            disabled={importing || rows.length === 0}
            onClick={confirmImport}
            className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {importing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />  {t('Importando...')} </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />  {t('Importar')} {rows.length > 0 ? t('{{v0}} productos', { v0: rows.length }) : ''}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
