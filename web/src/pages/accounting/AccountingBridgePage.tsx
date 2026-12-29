import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import {
  BookOpenCheck,
  Calendar,
  Download,
  FileSpreadsheet,
  FileText,
  Receipt,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Wallet,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { useBusinessStore } from '../../store/businessStore';
import { formatMoney } from '../../utils/formatting';
import { businessPath } from '../../utils/routes';
import { useTranslation } from 'react-i18next';
import ModuleQuickGuide from '../../components/ModuleQuickGuide';

type ExportFormatId = 'standard' | 'siigo' | 'alegra' | 'world_office';

interface FormatCard {
  id: ExportFormatId;
  label: string;
  desc: string;
  tag: string;
}

const FORMAT_CARDS: FormatCard[] = [
  {
    id: 'standard',
    label: 'Libro Contable Estándar',
    desc: 'Libro completo de ventas, compras, gastos, IVA y CUFE en 3 hojas Excel o CSV.',
    tag: 'Multi-hoja',
  },
  {
    id: 'siigo',
    label: 'Compatible Siigo Nube',
    desc: 'Estructura lista para importar comprobantes FV (ventas), FC (compras) y CE (egresos).',
    tag: 'Siigo',
  },
  {
    id: 'alegra',
    label: 'Compatible Alegra',
    desc: 'Columnas de facturas de venta, facturas de proveedor, IVA, estado y medio de pago.',
    tag: 'Alegra',
  },
  {
    id: 'world_office',
    label: 'Compatible World Office',
    desc: 'Formato tabular FV / FC / EG con NIT/CC de terceros, base, IVA y notas.',
    tag: 'World Office',
  },
];

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function AccountingBridgePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const opSettings = user?.tenant_config?.settings;
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);
  const isOwnerOrSuper = !user?.is_employee || user?.is_superadmin;

  const today = new Date();
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
  const [startDate, setStartDate] = useState<string>(toIsoDate(firstDay));
  const [endDate, setEndDate] = useState<string>(toIsoDate(today));
  const [loading, setLoading] = useState(true);
  const [exportingKey, setExportingKey] = useState<string | null>(null);
  const [summaryData, setSummaryData] = useState<any>(null);

  const loadSummary = async (s = startDate, e = endDate) => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/accounting/summary', {
        params: { start_date: s, end_date: e },
      });
      setSummaryData(data);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo cargar el resumen contable.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentBusiness?.id) {
      loadSummary();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentBusiness?.id]);

  const applyPreset = (preset: 'this_month' | 'last_month' | 'bimester' | 'quarter' | 'year') => {
    const now = new Date();
    let s = new Date(now.getFullYear(), now.getMonth(), 1);
    let e = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (preset === 'last_month') {
      s = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      e = new Date(now.getFullYear(), now.getMonth(), 0);
    } else if (preset === 'bimester') {
      const bStartMonth = Math.floor(now.getMonth() / 2) * 2;
      s = new Date(now.getFullYear(), bStartMonth, 1);
    } else if (preset === 'quarter') {
      const qStartMonth = Math.floor(now.getMonth() / 3) * 3;
      s = new Date(now.getFullYear(), qStartMonth, 1);
    } else if (preset === 'year') {
      s = new Date(now.getFullYear(), 0, 1);
    }
    const sStr = toIsoDate(s);
    const eStr = toIsoDate(e);
    setStartDate(sStr);
    setEndDate(eStr);
    loadSummary(sStr, eStr);
  };

  const downloadCsv = async (format: ExportFormatId) => {
    setExportingKey(`${format}-csv`);
    try {
      const resp = await apiClient.get('/accounting/export', {
        params: { format, file_type: 'csv', start_date: startDate, end_date: endDate },
        responseType: 'blob',
      });
      const url = URL.createObjectURL(resp.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `contabilidad_${format}_${startDate}_${endDate}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(t('Archivo CSV ({{v0}}) descargado.', { v0: format.toUpperCase() }));
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo generar el archivo CSV.'));
    } finally {
      setExportingKey(null);
    }
  };

  const downloadExcel = async (format: ExportFormatId) => {
    setExportingKey(`${format}-xlsx`);
    try {
      const { data } = await apiClient.get('/accounting/export', {
        params: { format, file_type: 'json', start_date: startDate, end_date: endDate },
      });
      const wb = XLSX.utils.book_new();
      const s = data.summary || {};

      // Hoja 1: Comprobantes en el formato contable elegido
      const mainSheet = XLSX.utils.aoa_to_sheet([data.headers || [], ...(data.rows || [])]);
      XLSX.utils.book_append_sheet(wb, mainSheet, format === 'standard' ? 'Libro General' : `Import_${format}`);

      // Hoja 2: Resumen Fiscal y Tributario
      const summarySheet = XLSX.utils.aoa_to_sheet([
        ['Concepto', 'Valor'],
        ['Sede', data.business_name],
        ['Período', `${startDate} a ${endDate}`],
        ['Ventas (Cantidad)', s.sales_count ?? 0],
        ['Base / Subtotal Ventas', s.sales_subtotal ?? 0],
        ['IVA Generado en Ventas', s.sales_tax ?? 0],
        ['Descuentos Otorgados', s.sales_discount ?? 0],
        ['Total Ventas', s.sales_total ?? 0],
        ['Compras a Proveedores', s.purchases_total ?? 0],
        ['IVA Descontable en Compras', s.purchases_tax ?? 0],
        ['Gastos Operativos', s.expenses_total ?? 0],
        ['Saldo Neto IVA (Generado - Descontable)', s.net_iva_balance ?? 0],
        ['Resultado Operativo Neto', s.net_operating_result ?? 0],
        ['Facturas DIAN Aceptadas', s.dian_accepted_count ?? 0],
        ['Notas Crédito DIAN', s.dian_credit_notes_count ?? 0],
      ]);
      XLSX.utils.book_append_sheet(wb, summarySheet, 'Resumen Fiscal');

      XLSX.writeFile(wb, `contabilidad_${format}_${startDate}_${endDate}.xlsx`);
      toast.success(t('Libro Excel ({{v0}}) descargado.', { v0: format.toUpperCase() }));
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo generar el libro Excel.'));
    } finally {
      setExportingKey(null);
    }
  };

  const s = summaryData?.summary;
  const paymentEntries = Object.entries(s?.by_payment_method || {}) as [string, number][];

  return (
    <div className="space-y-5">
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpenCheck className="w-5 h-5 text-sky-500" />
             {t('Puente Contable y Exportación para Contadores')} </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
             {t('Resumen tributario de ventas, IVA, compras y gastos listo para importar en Siigo, Alegra o World Office.')} </p>
        </div>

        <button
          type="button"
          onClick={() => loadSummary()}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
           {t('Actualizar')} </button>
      </div>

      <ModuleQuickGuide
        moduleKey="accounting_bridge"
        title="¿Cómo entregarle los reportes a tu contador en 3 pasos?"
        subtitle="Descarga ventas, compras, gastos e IVA listos para importar en Siigo, Alegra o World Office."
        firstVisitTitle="¡Bienvenido al Puente Contable!"
        firstVisitMessage="No tienes que pasar facturas a mano a tu contador: elige las fechas del mes, selecciona el programa que usa tu contador (Siigo, Alegra, World Office o Excel estándar) y descarga el archivo listo."
        aiPrompt="Explícame en palabras simples qué archivo debo descargar aquí para enviarle a mi contador al final del mes."
        steps={[
          {
            title: 'Elige el rango de fechas',
            detail: 'Selecciona el mes o quincena que vas a declarar o revisar con tu contador.',
          },
          {
            title: 'Revisa el resumen de IVA',
            detail: 'Verifica de un vistazo ventas, compras, gastos y saldo neto de IVA del período.',
          },
          {
            title: 'Descarga en el formato de tu contador',
            detail: 'Haz clic en Siigo, Alegra, World Office o Estándar para bajar el Excel/CSV listo para importar.',
          },
        ]}
      />

      {/* Selector de Período */}
      <div className="floating-container p-4 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mr-1">
            <Calendar size={14} />  {t('Período:')} </span>
          {(
            [
              ['this_month', 'Este mes'],
              ['last_month', 'Mes anterior'],
              ['bimester', 'Bimestre IVA'],
              ['quarter', 'Trimestre'],
              ['year', 'Año actual'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => applyPreset(id)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-white/[0.06] hover:bg-sky-500/15 hover:text-sky-600 dark:hover:text-sky-300 text-slate-700 dark:text-slate-200 transition cursor-pointer"
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="input-field py-1.5 text-xs w-36"
          />
          <span className="text-xs text-slate-400">a</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="input-field py-1.5 text-xs w-36"
          />
          <button
            type="button"
            onClick={() => loadSummary(startDate, endDate)}
            className="px-4 py-2 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold cursor-pointer"
          >
             {t('Consultar')} </button>
        </div>
      </div>

      {/* KPIs Tributarios */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="floating-card p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t('Ventas totales (')}{s?.sales_count ?? 0})</span>
            <TrendingUp size={15} className="text-emerald-500" />
          </div>
          <div className="text-xl font-bold text-slate-900 dark:text-white font-mono-num">
            {formatMoney(s?.sales_total ?? 0, opSettings)}
          </div>
          <div className="text-[11px] text-slate-500">
            {t('Base: {{v0}}', { v0: formatMoney(s?.sales_subtotal ?? 0, opSettings) })}</div>
        </div>

        <div className="floating-card p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t('IVA Generado / Neto')}</span>
            <Receipt size={15} className="text-sky-500" />
          </div>
          <div className="text-xl font-bold text-sky-600 dark:text-sky-400 font-mono-num">
            {formatMoney(s?.sales_tax ?? 0, opSettings)}
          </div>
          <div className="text-[11px] text-slate-500">
            {t('Balance neto IVA: {{v0}}', { v0: formatMoney(s?.net_iva_balance ?? 0, opSettings) })}</div>
        </div>

        <div className="floating-card p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t('Compras y Gastos')}</span>
            <Wallet size={15} className="text-amber-500" />
          </div>
          <div className="text-xl font-bold text-slate-900 dark:text-white font-mono-num">
            {formatMoney((s?.purchases_total ?? 0) + (s?.expenses_total ?? 0), opSettings)}
          </div>
          <div className="text-[11px] text-slate-500">
            {s?.purchases_count ?? 0}  {t('compras ·')} {s?.expenses_count ?? 0}  {t('gastos')} </div>
        </div>

        <div className="floating-card p-4 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{t('Documentos DIAN')}</span>
            <FileText size={15} className="text-emerald-500" />
          </div>
          <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 font-mono-num">
            {s?.dian_accepted_count ?? 0}  {t('aceptadas')} </div>
          <div className="text-[11px] text-slate-500">
            {s?.dian_credit_notes_count ?? 0}  {t('notas crédito emitidas')} </div>
        </div>
      </div>

      {/* Formatos de exportación contable */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {FORMAT_CARDS.map((card) => (
          <div key={card.id} className="floating-container p-5 flex flex-col justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t(card.label)}</h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-sky-500/15 text-sky-600 dark:text-sky-300">
                  {card.tag}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {t(card.desc)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-white/[0.06]">
              <button
                type="button"
                disabled={exportingKey !== null}
                onClick={() => downloadExcel(card.id)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
              >
                <FileSpreadsheet size={14} />
                {exportingKey === `${card.id}-xlsx` ? t('Generando...') : t('Descargar Excel (.xlsx)')}
              </button>
              <button
                type="button"
                disabled={exportingKey !== null}
                onClick={() => downloadCsv(card.id)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Download size={14} />
                {exportingKey === `${card.id}-csv` ? t('Generando...') : 'CSV'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Desglose por medio de pago + Invitación gratuita para Contador */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 floating-container p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
             {t('Ingresos por medio de pago en el período')} </h3>
          {paymentEntries.length === 0 ? (
            <p className="text-xs text-slate-500">{t('No hay ventas registradas en el rango seleccionado.')}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {paymentEntries.map(([method, amount]) => (
                <div
                  key={method}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between text-xs"
                >
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{method}</span>
                  <span className="font-bold text-slate-900 dark:text-white font-mono-num">
                    {formatMoney(amount, opSettings)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 floating-container p-5 flex flex-col justify-between gap-4 border-sky-500/30">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-[11px] font-bold">
              <ShieldCheck size={13} />  {t('1 Usuario Contador Gratis incluido')} </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
               {t('Dale acceso de solo lectura a tu contador')} </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
               {t('Crea un usuario con el perfil')} <strong>{t('Contador · Solo Lectura (Gratis)')}</strong>{t('. No consume el límite de encargados de tu plan y solo puede consultar reportes y descargar libros contables (nunca borrar ni modificar datos).')} </p>
          </div>
          {isOwnerOrSuper && (
            <button
              type="button"
              onClick={() => navigate(businessPath(currentBusiness?.id, 'configuracion'))}
              className="w-full py-2.5 rounded-full bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <UserPlus size={14} />
               {t('Crear usuario Contador en Configuración')} </button>
          )}
        </div>
      </div>
    </div>
  );
}
