import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  BarChart3,
  Bookmark,
  Layers,
  Play,
  Save,
  Trash2,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { useBusinessStore } from '../../store/businessStore';
import { ExcelActions } from '../../components/ExcelActions';
import { formatMoney } from '../../utils/formatting';
import { useI18nStore } from '../../i18n/translations';

const COLORS = ['#0284C7', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6', '#F43F5E', '#6366F1'];

const DIMENSIONS_BY_SOURCE: Record<string, Array<{ value: string; label: string }>> = {
  sales: [
    { value: 'payment_method', label: 'Método de Pago' },
    { value: 'day', label: 'Día' },
    { value: 'month', label: 'Mes' },
    { value: 'category', label: 'Categoría de Producto' },
    { value: 'brand', label: 'Marca' },
    { value: 'product', label: 'Producto' },
    { value: 'customer', label: 'Cliente' },
    { value: 'seller', label: 'Vendedor' },
    { value: 'status', label: 'Estado de Pago' },
  ],
  products: [
    { value: 'category', label: 'Categoría' },
    { value: 'brand', label: 'Marca' },
    { value: 'status', label: 'Estado de Stock' },
  ],
  expenses: [
    { value: 'category', label: 'Categoría de Gasto' },
    { value: 'payment_method', label: 'Método de Pago' },
    { value: 'day', label: 'Día' },
    { value: 'month', label: 'Mes' },
  ],
  customers: [
    { value: 'price_list', label: 'Lista de Precios' },
    { value: 'city', label: 'Ciudad' },
    { value: 'status', label: 'Estado de Puntos' },
  ],
};

export default function BiReportBuilderPage() {
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);
  const opSettings = useAuthStore((s) => s.user?.tenant_config?.settings);
  const t = useI18nStore((s) => s.t);

  const [dataSource, setDataSource] = useState<'sales' | 'products' | 'expenses' | 'customers'>('sales');
  const [groupBy, setGroupBy] = useState('category');
  const [metric, setMetric] = useState('sum_total');
  const [chartType, setChartType] = useState<'bar' | 'line' | 'pie' | 'table'>('bar');
  const [dateRange, setDateRange] = useState('30d');

  const [result, setResult] = useState<{ rows: any[]; total_value: number; total_count: number } | null>(null);
  const [running, setRunning] = useState(false);

  const [savedReports, setSavedReports] = useState<any[]>([]);
  const [saveName, setSaveName] = useState('');
  const [saving, setSaving] = useState(false);

  const loadSaved = async () => {
    try {
      const { data } = await apiClient.get('/reports-bi/');
      setSavedReports(data || []);
    } catch {
      // ignore
    }
  };

  const runReport = async (override?: Partial<{ data_source: string; group_by: string; metric: string; chart_type: string; date_range: string }>) => {
    setRunning(true);
    try {
      const { data } = await apiClient.post('/reports-bi/run', {
        data_source: override?.data_source || dataSource,
        group_by: override?.group_by || groupBy,
        metric: override?.metric || metric,
        chart_type: override?.chart_type || chartType,
        date_range: override?.date_range || dateRange,
      });
      setResult(data);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'No se pudo ejecutar el reporte BI.');
    } finally {
      setRunning(false);
    }
  };

  useEffect(() => {
    if (currentBusiness?.id) {
      loadSaved();
      runReport();
    }
  }, [currentBusiness?.id]);

  const handleSourceChange = (nextSource: 'sales' | 'products' | 'expenses' | 'customers') => {
    setDataSource(nextSource);
    const firstDim = DIMENSIONS_BY_SOURCE[nextSource]?.[0]?.value || 'status';
    setGroupBy(firstDim);
  };

  const handleSaveReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!saveName.trim()) return;
    setSaving(true);
    try {
      await apiClient.post('/reports-bi/', {
        name: saveName.trim(),
        data_source: dataSource,
        group_by: groupBy,
        metric,
        chart_type: chartType,
        date_range: dateRange,
      });
      setSaveName('');
      toast.success(t('Reporte BI guardado en tu biblioteca.'));
      loadSaved();
    } catch {
      toast.error(t('No se pudo guardar el reporte.'));
    } finally {
      setSaving(false);
    }
  };

  const isMoneyMetric = metric !== 'count' && metric !== 'stock_units' && dataSource !== 'customers';
  const fmtVal = (v: number) => (isMoneyMetric ? formatMoney(v, opSettings) : Number(v || 0).toLocaleString('es-CO'));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Layers className="text-sky-500" /> {t('bi.title', 'Constructor Visual de Reportes BI')}
          </h1>
          <p className="text-xs text-slate-500">
            {t('bi.subtitle', 'Crea gráficas y tablas cruzadas personalizadas, guárdalas y expórtalas a Excel.')}
          </p>
        </div>
        {result?.rows && result.rows.length > 0 && (
          <ExcelActions data={result.rows} filename={`Reporte_BI_${dataSource}_${groupBy}`} />
        )}
      </div>

      {/* Panel de configuración del reporte */}
      <div className="floating-card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end text-xs">
        <div>
          <label className="label-field">{t('Fuente de datos')}</label>
          <select value={dataSource} onChange={(e) => handleSourceChange(e.target.value as any)} className="input-field py-2">
            <option value="sales">{t('Ventas')}</option>
            <option value="products">{t('Inventario / Productos')}</option>
            <option value="expenses">{t('Gastos')}</option>
            <option value="customers">{t('Clientes y Puntos')}</option>
          </select>
        </div>
        <div>
          <label className="label-field">{t('Agrupar por (Dimensión)')}</label>
          <select value={groupBy} onChange={(e) => setGroupBy(e.target.value)} className="input-field py-2">
            {(DIMENSIONS_BY_SOURCE[dataSource] || []).map((d) => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label-field">{t('Métrica')}</label>
          <select value={metric} onChange={(e) => setMetric(e.target.value)} className="input-field py-2">
            <option value="sum_total">{t('Suma Total ($ / Valor)')}</option>
            <option value="count">{t('Cantidad de Registros')}</option>
            <option value="avg_ticket">{t('Promedio')}</option>
            {dataSource === 'sales' && <option value="sum_discount">{t('Total Descuentos')}</option>}
            {dataSource === 'products' && <option value="stock_units">{t('Unidades en Stock')}</option>}
          </select>
        </div>
        <div>
          <label className="label-field">{t('Visualización')}</label>
          <select value={chartType} onChange={(e) => setChartType(e.target.value as any)} className="input-field py-2">
            <option value="bar">{t('Gráfica de Barras')}</option>
            <option value="line">{t('Gráfica de Línea')}</option>
            <option value="pie">{t('Gráfica Circular (Pie)')}</option>
            <option value="table">{t('Solo Tabla Cruzada')}</option>
          </select>
        </div>
        <div>
          <label className="label-field">{t('Período')}</label>
          <select value={dateRange} onChange={(e) => setDateRange(e.target.value)} className="input-field py-2">
            <option value="7d">{t('Últimos 7 días')}</option>
            <option value="30d">{t('Últimos 30 días')}</option>
            <option value="90d">{t('Últimos 90 días')}</option>
            <option value="year">{t('Último año')}</option>
            <option value="all">{t('Todo el histórico')}</option>
          </select>
        </div>
        <button type="button" disabled={running} onClick={() => runReport()} className="btn-primary py-2 text-xs justify-center">
          <Play size={14} /> {running ? t('Calculando...') : t('bi.run', 'Ejecutar Reporte')}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Visualización + Tabla Cruzada */}
        <div className="lg:col-span-9 space-y-4">
          {result && chartType !== 'table' && result.rows.length > 0 && (
            <div className="floating-card p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <BarChart3 size={14} className="text-sky-500" />
                   {t('Total:')} <span className="text-slate-900 dark:text-white font-mono-num">{fmtVal(result.total_value)}</span>
                  · {result.total_count}  {t('registros')} </div>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  {chartType === 'bar' ? (
                    <BarChart data={result.rows.slice(0, 14)}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(v: any) => fmtVal(Number(v))} />
                      <Bar dataKey="value" fill="#0284C7" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  ) : chartType === 'line' ? (
                    <LineChart data={result.rows.slice(0, 30)}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(v: any) => fmtVal(Number(v))} />
                      <Line type="monotone" dataKey="value" stroke="#0284C7" strokeWidth={2.5} dot={{ r: 3 }} />
                    </LineChart>
                  ) : (
                    <PieChart>
                      <Pie data={result.rows.slice(0, 8)} dataKey="value" nameKey="label" cx="50%" cy="50%" outerRadius={105} label>
                        {result.rows.slice(0, 8).map((_: any, i: number) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: any) => fmtVal(Number(v))} />
                    </PieChart>
                  )}
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Tabla cruzada */}
          <div className="table-container overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr>
                  <th className="px-4 py-3">{t('Dimensión')}</th>
                  <th className="px-4 py-3 text-right">{t('Registros')}</th>
                  <th className="px-4 py-3 text-right">{t('Valor')}</th>
                  <th className="px-4 py-3 text-right">{t('% Participación')}</th>
                </tr>
              </thead>
              <tbody>
                {!result || result.rows.length === 0 ? (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-slate-400">{t('Sin datos para este criterio.')}</td></tr>
                ) : (
                  result.rows.map((r, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-2.5 font-semibold">{r.label}</td>
                      <td className="px-4 py-2.5 text-right font-mono-num text-slate-500">{r.count}</td>
                      <td className="px-4 py-2.5 text-right font-mono-num font-bold">{fmtVal(r.value)}</td>
                      <td className="px-4 py-2.5 text-right font-mono-num text-sky-600 font-semibold">{r.share_pct}%</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Biblioteca de Reportes Guardados */}
        <aside className="lg:col-span-3 floating-card p-4 space-y-4 text-xs">
          <div className="font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Bookmark size={14} className="text-amber-500" />  {t('Mis Reportes Guardados')} </div>

          <form onSubmit={handleSaveReport} className="space-y-2">
            <input
              required
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder={t('Ej. Ventas por Categoría (Mes)')}
              className="input-field py-1.5 text-xs"
            />
            <button type="submit" disabled={saving} className="btn-secondary w-full text-xs py-1.5 justify-center">
              <Save size={13} /> {t('bi.save', 'Guardar Reporte')}
            </button>
          </form>

          <div className="space-y-2">
            {savedReports.length === 0 ? (
              <p className="text-[11px] text-slate-400">{t('Guarda combinaciones frecuentes para abrirlas en 1 clic.')}</p>
            ) : (
              savedReports.map((rep) => (
                <div key={rep.id} className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDataSource(rep.data_source);
                      setGroupBy(rep.group_by);
                      setMetric(rep.metric);
                      setChartType(rep.chart_type);
                      setDateRange(rep.date_range);
                      runReport(rep);
                    }}
                    className="text-left flex-1 min-w-0 cursor-pointer"
                  >
                    <div className="font-semibold text-slate-900 dark:text-white truncate">{rep.name}</div>
                    <div className="text-[10.5px] text-slate-500">
                      {rep.data_source} · {rep.group_by} ({rep.chart_type})
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiClient.delete(`/reports-bi/${rep.id}`);
                      toast.success(t('Reporte eliminado'));
                      loadSaved();
                    }}
                    className="p-1 text-rose-500 hover:bg-rose-500/10 rounded cursor-pointer"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
