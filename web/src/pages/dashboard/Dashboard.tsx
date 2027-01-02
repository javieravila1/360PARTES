import { useEffect, useMemo, useState } from 'react';
import { useBusinessStore } from '../../store/businessStore';
import apiClient from '../../api/client';
import { toast } from 'react-toastify';
import {
  DollarSign,
  Package,
  CreditCard,
  TrendingUp,
  Activity,
  ShoppingBag,
  AlertTriangle,
  ArrowUpRight,
  Clock,
  Truck,
  Boxes,
  Store,
  Calendar,
  X,
  Coins,
  Search,
  LayoutGrid,
  Table2,
} from 'lucide-react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  Bar,
  BarChart,
  Line,
  LineChart,
} from 'recharts';
import SearchableSelect from '../../components/SearchableSelect';
import {
  ActivityHeatmapCard,
  BusinessRadarCard,
  CenteredDonutCard,
  SegmentedRadialGauge,
  SparklineKpiCard,
} from '../../components/AgentixChartsKit';
import { DashboardSkeleton, SnapCarousel } from '../../components/MobileUiPatterns';
import { useTranslation } from 'react-i18next';

const PERIOD_OPTIONS = [
  { value: 'today', label: 'Hoy' },
  { value: 'this_week', label: 'Esta semana' },
  { value: 'this_month', label: 'Este mes' },
  { value: 'this_semester', label: 'Este semestre' },
  { value: 'this_year', label: 'Este año' },
  { value: 'all_time', label: 'Todo el tiempo' },
];

export default function Dashboard() {
  const { t } = useTranslation();
  const currentBusiness = useBusinessStore((state) => state.currentBusiness);
  const setCurrentBusiness = useBusinessStore((state) => state.setCurrentBusiness);
  const [metrics, setMetrics] = useState<any>({
    total_sales: 0,
    total_products: 0,
    inventory_cost: 0,
    inventory_value: 0,
    potential_profit: 0,
    total_payables: 0,
    total_expenses: 0,
    total_suppliers: 0,
    profit_after_expenses: 0,
    businesses_inventory: [],
    low_stock: [],
    top_sold: [],
    least_sold: [],
    recent_activity: [],
    sales_chart: [],
  });

  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState('today');
  const [chartTimeFilter, setChartTimeFilter] = useState('this_month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [branchSearch, setBranchSearch] = useState('');
  const [branchView, setBranchView] = useState<'table' | 'cards'>('table');
  const [chartStyle, setChartStyle] = useState<'stacked_area' | 'line' | 'bar'>('stacked_area');

  useEffect(() => {
    const fetchMetrics = async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        let params = `time_filter=${timeFilter}&chart_time_filter=${chartTimeFilter}`;
        if (startDate) params += `&start_date=${startDate}`;
        if (endDate) params += `&end_date=${endDate}`;
        const { data } = await apiClient.get(`/dashboard/?${params}`);
        setMetrics(data);
      } catch {
        if (!silent) toast.error(t('Error al cargar métricas del dashboard'));
      } finally {
        if (!silent) setLoading(false);
      }
    };
    if (currentBusiness) fetchMetrics(false);

    const handler = () => {
      if (currentBusiness) fetchMetrics(true);
    };
    window.addEventListener('db_updated', handler);
    return () => window.removeEventListener('db_updated', handler);
  }, [currentBusiness, timeFilter, chartTimeFilter, startDate, endDate]);

  const totalAllBusinessesCost = (metrics.businesses_inventory || []).reduce(
    (acc: number, b: any) => acc + (Number(b.inventory_cost) || 0),
    0
  );

  const totalAllBusinessesRetail = (metrics.businesses_inventory || []).reduce(
    (acc: number, b: any) => acc + (Number(b.inventory_value) || 0),
    0
  );

  const totalAllProjectedProfit = Math.max(0, totalAllBusinessesRetail - totalAllBusinessesCost);

  const filteredBranches = useMemo(() => {
    const q = branchSearch.trim().toLowerCase();
    const list = metrics.businesses_inventory || [];
    if (!q) return list;
    return list.filter((b: any) => (b.business_name || '').toLowerCase().includes(q));
  }, [metrics.businesses_inventory, branchSearch]);

  const handleSwitchBusiness = (biz: any) => {
    setCurrentBusiness({
      id: biz.business_id,
      name: biz.business_name,
      currency: '$',
    });
    window.dispatchEvent(new Event('db_updated'));
    toast.info(t('Negocio activo: {{v0}}', { v0: biz.business_name }));
  };

  const profitAfterExpenses =
    metrics.profit_after_expenses !== undefined
      ? Number(metrics.profit_after_expenses)
      : (Number(metrics.total_sales) || 0) - (Number(metrics.total_expenses) || 0);

  const formattedProfitAfterExpenses =
    profitAfterExpenses < 0
      ? `-$${Math.abs(profitAfterExpenses).toLocaleString('es-CO')}`
      : `$${profitAfterExpenses.toLocaleString('es-CO')}`;

  const inventoryMarginPct =
    Number(metrics.inventory_value || 0) > 0
      ? Math.round((Number(metrics.potential_profit || 0) / Number(metrics.inventory_value)) * 100)
      : 0;

  // Datos derivados para los 6 patrones de Chart UI + Agentix
  const salesSparkData = useMemo(() => {
    const arr = (metrics.sales_chart || []).map((d: any) => Number(d.total || 0));
    return arr.length >= 2 ? arr.slice(-10) : [0, Number(metrics.total_sales || 0)];
  }, [metrics.sales_chart, metrics.total_sales]);

  const profitSparkData = useMemo(() => {
    const arr = (metrics.sales_chart || []).map((d: any) => Number(d.profit || 0));
    return arr.length >= 2 ? arr.slice(-10) : [0, Number(metrics.total_profit || 0)];
  }, [metrics.sales_chart, metrics.total_profit]);

  const expenseSparkData = useMemo(() => {
    const base = Number(metrics.total_expenses || 0);
    if (salesSparkData.length >= 2) {
      return salesSparkData.map((v: number, i: number) => Math.max(0, Math.round(v * 0.28 + (i % 3) * (base * 0.04))));
    }
    return [0, base];
  }, [salesSparkData, metrics.total_expenses]);

  const profitMarginPct = useMemo(() => {
    const s = Number(metrics.total_sales || 0);
    const p = Number(metrics.total_profit || 0);
    if (s <= 0) return inventoryMarginPct;
    return Math.max(0, Math.min(100, Math.round((p / s) * 100)));
  }, [metrics.total_sales, metrics.total_profit, inventoryMarginPct]);

  const donutTopSoldItems = useMemo(() => {
    const palette = ['#38BDF8', '#10B981', '#8B5CF6', '#F59E0B', '#EC4899'];
    return (metrics.top_sold || []).slice(0, 5).map((p: any, idx: number) => ({
      name: p.name || `#${idx + 1}`,
      value: Number(p.quantity || 0),
      color: palette[idx % palette.length],
    }));
  }, [metrics.top_sold]);

  const totalTopSoldUnits = useMemo(
    () => donutTopSoldItems.reduce((acc: number, item: any) => acc + item.value, 0),
    [donutTopSoldItems]
  );

  const healthRadarMetrics = useMemo(() => {
    const totalProds = Math.max(1, Number(metrics.total_products || 0));
    const lowStockCount = Number(metrics.low_stock?.length || 0);
    const healthyStockScore = Math.max(10, Math.min(100, Math.round(((totalProds - lowStockCount) / totalProds) * 100)));
    const sales = Number(metrics.total_sales || 0);
    const expenses = Number(metrics.total_expenses || 0);
    const payables = Number(metrics.total_payables || 0);
    const liquidityScore = sales + expenses > 0 ? Math.max(15, Math.min(100, Math.round((sales / (sales + expenses + payables * 0.25)) * 100))) : 72;
    const rotationScore = Math.max(18, Math.min(100, Math.round(Math.min(100, (totalTopSoldUnits / Math.max(1, totalProds * 0.35)) * 100))));
    const activityScore = Math.max(20, Math.min(100, Math.min(100, (metrics.recent_activity?.length || 0) * 10 + 25)));
    return [
      { label: t('Margen'), score: Math.max(15, profitMarginPct || 35) },
      { label: t('Stock Sano'), score: healthyStockScore },
      { label: t('Liquidez'), score: liquidityScore },
      { label: t('Rotación'), score: rotationScore },
      { label: t('Actividad'), score: activityScore },
    ];
  }, [metrics, profitMarginPct, totalTopSoldUnits, t]);

  const heatmapEvents = useMemo(() => {
    const actEvents = (metrics.recent_activity || [])
      .map((act: any) => ({
        timestamp: act.created_at || act.date || act.timestamp || null,
        amount: Number(act.amount || 0),
      }))
      .filter((e: any) => Boolean(e.timestamp));
    if (actEvents.length > 0) return actEvents;
    return (metrics.sales_chart || [])
      .filter((d: any) => Number(d.total || 0) > 0)
      .map((d: any) => ({
        timestamp: `${d.date}T14:00:00`,
        amount: Number(d.total || 0),
      }));
  }, [metrics.recent_activity, metrics.sales_chart]);

  return (
    <div className="space-y-5">
      {/* Encabezado ejecutivo */}
      <div className="erp-page-header mb-0">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="erp-badge bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
              <Activity size={11} />  {t('EN LÍNEA')} </span>
            <span className="text-[11px] font-mono-num uppercase tracking-wider text-slate-400">
               {t('TABLERO OPERATIVO')} </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {currentBusiness?.name || t('Tu Negocio')}
          </h1>
          <p className="erp-page-subtitle">
             {t('Indicadores financieros, valoración de stock y control multi-sede en tiempo real')} </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Rango de fechas */}
          <div className="flex items-center gap-1.5 floating-card px-3 py-1.5">
            <Calendar size={14} className="text-slate-400 mr-0.5 shrink-0" />
            <span className="text-[10px] font-mono-num uppercase tracking-wider text-slate-400">{t('Desde')}</span>
            <input
              id="dashboard-start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-transparent border-none outline-none text-xs font-mono-num font-medium text-slate-700 dark:text-slate-200 cursor-pointer p-1 dark:[color-scheme:dark]"
            />
            <span className="text-slate-300 dark:text-slate-600">—</span>
            <span className="text-[10px] font-mono-num uppercase tracking-wider text-slate-400">{t('Hasta')}</span>
            <input
              id="dashboard-end-date"
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-transparent border-none outline-none text-xs font-mono-num font-medium text-slate-700 dark:text-slate-200 cursor-pointer p-1 dark:[color-scheme:dark]"
            />
            {(startDate || endDate) && (
              <button
                id="dashboard-date-clear"
                onClick={() => {
                  setStartDate('');
                  setEndDate('');
                }}
                title={t('Limpiar rango')}
                className="ml-0.5 p-1 rounded text-slate-400 hover:text-rose-500 transition"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <div className="w-44">
            <SearchableSelect
              value={timeFilter}
              onChange={setTimeFilter}
              options={PERIOD_OPTIONS.map((o) => ({ value: o.value, label: t(o.label) }))}
              disabled={Boolean(startDate || endDate)}
              clearable={false}
              icon={<Clock size={14} />}
              searchPlaceholder={t('Periodo...')}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-5">
          {/* NIVEL 1: AGENTIX SPARKLINE KPI CARDS + SNAP CAROUSEL MÓVIL (Patrones #5 Sparklines + #5 Carousel) */}
          <SnapCarousel
            items={[
              <SparklineKpiCard
                key="sales"
                title={t('Ventas Totales')}
                value={`$${Number(metrics.total_sales || 0).toLocaleString('es-CO')}`}
                subtitle={t('Facturación bruta del periodo')}
                delta={`${salesSparkData.length}d`}
                positive
                data={salesSparkData}
                variant="bars"
                accentColor="#38BDF8"
                icon={<TrendingUp size={16} />}
              />,
              <SparklineKpiCard
                key="balance"
                title={t('Balance Neto')}
                value={formattedProfitAfterExpenses}
                subtitle={t('Ventas Totales − Gastos Totales')}
                delta={profitAfterExpenses >= 0 ? `+${profitMarginPct}%` : t('Déficit')}
                positive={profitAfterExpenses >= 0}
                data={profitSparkData}
                variant={profitAfterExpenses >= 0 ? 'hero' : 'bars'}
                accentColor={profitAfterExpenses >= 0 ? '#10B981' : '#EF4444'}
                icon={<Activity size={16} />}
              />,
              <SparklineKpiCard
                key="profit"
                title={t('Utilidad sobre Ventas')}
                value={`$${Number(metrics.total_profit || 0).toLocaleString('es-CO')}`}
                subtitle={t('Margen real sobre costo de lote')}
                delta={`${profitMarginPct}%`}
                positive
                data={profitSparkData}
                variant="line"
                accentColor="#10B981"
                icon={<Coins size={16} />}
              />,
              <SparklineKpiCard
                key="expenses"
                title={t('Gastos Totales')}
                value={`$${Number(metrics.total_expenses || 0).toLocaleString('es-CO')}`}
                subtitle={t('Egresos operativos registrados')}
                delta={t('Operativo')}
                positive={false}
                data={expenseSparkData}
                variant="bars"
                accentColor="#F59E0B"
                icon={<DollarSign size={16} />}
              />,
            ]}
          />

          {/* NIVEL 2: CINTA DE CAPITAL E INVENTARIO (5 métricas compactas en barra estructurada) */}
          <div className="floating-card grid grid-cols-2 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-slate-200/70 dark:divide-slate-800">
            <button
              type="button"
              onClick={() => document.getElementById('inventory-by-business-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="p-4 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition"
            >
              <div className="flex items-center gap-1.5 text-[10.5px] font-mono-num uppercase tracking-wider text-slate-500">
                <Boxes size={13} />  {t('Costo Inventario')} </div>
              <div className="text-lg font-semibold font-mono-num mt-1">
                ${Number(metrics.inventory_cost ?? 0).toLocaleString('es-CO')}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">{t('Capital invertido')}</div>
            </button>

            <button
              type="button"
              onClick={() => document.getElementById('inventory-by-business-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="p-4 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition"
            >
              <div className="flex items-center gap-1.5 text-[10.5px] font-mono-num uppercase tracking-wider text-slate-500">
                <Coins size={13} />  {t('Valor Comercial')} </div>
              <div className="text-lg font-semibold font-mono-num mt-1">
                ${Number(metrics.inventory_value || 0).toLocaleString('es-CO')}
              </div>
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono-num mt-0.5">
                +${Number(metrics.potential_profit || 0).toLocaleString('es-CO')} ({inventoryMarginPct}%)
              </div>
            </button>

            <div className="p-4">
              <div className="flex items-center gap-1.5 text-[10.5px] font-mono-num uppercase tracking-wider text-slate-500">
                <CreditCard size={13} />  {t('Cuentas por Pagar')} </div>
              <div className="text-lg font-semibold font-mono-num mt-1 text-rose-600 dark:text-rose-400">
                ${Number(metrics.total_payables || 0).toLocaleString('es-CO')}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">{t('Saldo pendiente')}</div>
            </div>

            <div className="p-4">
              <div className="flex items-center gap-1.5 text-[10.5px] font-mono-num uppercase tracking-wider text-slate-500">
                <Package size={13} />  {t('Referencias')} </div>
              <div className="text-lg font-semibold font-mono-num mt-1">
                {Number(metrics.total_products || 0).toLocaleString('es-CO')}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {metrics.low_stock?.length || 0}  {t('en stock crítico')} </div>
            </div>

            <div className="p-4 col-span-2 md:col-span-1">
              <div className="flex items-center gap-1.5 text-[10.5px] font-mono-num uppercase tracking-wider text-slate-500">
                <Truck size={13} />  {t('Proveedores')} </div>
              <div className="text-lg font-semibold font-mono-num mt-1">
                {Number(metrics.total_suppliers || 0).toLocaleString('es-CO')}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">{t('Registrados en sede')}</div>
            </div>
          </div>

          {/* NIVEL 3: GRÁFICO DE EVOLUCIÓN DE VENTAS Y GANANCIAS */}
          <div className="floating-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b border-slate-200/70 dark:border-slate-800">
              <div>
                <h3 className="text-base font-semibold tracking-tight">
                   {t('Evolución de Ventas y Ganancias')} </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                   {t('Comparativa diaria de facturación frente a utilidad bruta')} </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {/* Selector Chart UI: Stacked Area / Line / Bar */}
                <div className="inline-flex items-center rounded-xl p-0.5 bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-[11px] font-semibold">
                  {(
                    [
                      { id: 'stacked_area', label: t('Área') },
                      { id: 'line', label: t('Líneas') },
                      { id: 'bar', label: t('Barras') },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setChartStyle(mode.id)}
                      className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                        chartStyle === mode.id
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                <div className="hidden sm:flex items-center gap-3 text-xs font-mono-num text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-sky-400" />
                     {t('Ventas')} </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
                     {t('Ganancias')} </span>
                </div>
                <div className="w-40">
                  <SearchableSelect
                    value={chartTimeFilter}
                    onChange={setChartTimeFilter}
                    options={PERIOD_OPTIONS.map((o) => ({ value: o.value, label: t(o.label) }))}
                    clearable={false}
                    searchPlaceholder={t('Periodo...')}
                  />
                </div>
              </div>
            </div>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chartStyle === 'bar' ? (
                  <BarChart data={metrics.sales_chart || []} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.22} />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(val) => {
                        const date = new Date(val);
                        const localDate = new Date(date.getTime() + date.getTimezoneOffset() * 60000);
                        return `${localDate.getDate()}/${localDate.getMonth() + 1}`;
                      }}
                      stroke="#94a3b8"
                      fontSize={11}
                      tickMargin={10}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(val) => `$${val.toLocaleString()}`}
                      stroke="#94a3b8"
                      fontSize={11}
                      width={78}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(value: any, name: any) => [
                        `$${Number(value).toLocaleString('es-CO')}`,
                        name === 'profit' ? t('Ganancia') : t('Ventas'),
                      ]}
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid rgba(148, 163, 184, 0.25)',
                        backgroundColor: '#111827',
                        color: '#F8FAFC',
                        fontSize: '12px',
                        padding: '10px 12px',
                      }}
                    />
                    <Bar dataKey="total" fill="#38BDF8" radius={[6, 6, 0, 0]} maxBarSize={24} />
                    <Bar dataKey="profit" fill="#10B981" radius={[6, 6, 0, 0]} maxBarSize={24} />
                  </BarChart>
                ) : chartStyle === 'line' ? (
                  <LineChart data={metrics.sales_chart || []} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.22} />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(val) => {
                        const date = new Date(val);
                        const localDate = new Date(date.getTime() + date.getTimezoneOffset() * 60000);
                        return `${localDate.getDate()}/${localDate.getMonth() + 1}`;
                      }}
                      stroke="#94a3b8"
                      fontSize={11}
                      tickMargin={10}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(val) => `$${val.toLocaleString()}`}
                      stroke="#94a3b8"
                      fontSize={11}
                      width={78}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(value: any, name: any) => [
                        `$${Number(value).toLocaleString('es-CO')}`,
                        name === 'profit' ? t('Ganancia') : t('Ventas'),
                      ]}
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid rgba(148, 163, 184, 0.25)',
                        backgroundColor: '#111827',
                        color: '#F8FAFC',
                        fontSize: '12px',
                        padding: '10px 12px',
                      }}
                    />
                    <Line type="monotone" dataKey="total" stroke="#38BDF8" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                    <Line type="monotone" dataKey="profit" stroke="#10B981" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                  </LineChart>
                ) : (
                  <AreaChart data={metrics.sales_chart || []} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSalesErp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.34} />
                        <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="colorProfitErp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.34} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.22} />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(val) => {
                        const date = new Date(val);
                        const localDate = new Date(date.getTime() + date.getTimezoneOffset() * 60000);
                        return `${localDate.getDate()}/${localDate.getMonth() + 1}`;
                      }}
                      stroke="#94a3b8"
                      fontSize={11}
                      tickMargin={10}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tickFormatter={(val) => `$${val.toLocaleString()}`}
                      stroke="#94a3b8"
                      fontSize={11}
                      width={78}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(value: any, name: any) => [
                        `$${Number(value).toLocaleString('es-CO')}`,
                        name === 'profit' ? t('Ganancia') : t('Ventas'),
                      ]}
                      labelFormatter={(label: any) => {
                        const date = new Date(label as string);
                        const localDate = new Date(date.getTime() + date.getTimezoneOffset() * 60000);
                        return localDate.toLocaleDateString('es-CO');
                      }}
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid rgba(148, 163, 184, 0.25)',
                        backgroundColor: '#111827',
                        color: '#F8FAFC',
                        fontSize: '12px',
                        padding: '10px 12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="total"
                      stackId="1"
                      stroke="#38BDF8"
                      strokeWidth={2.2}
                      fillOpacity={1}
                      fill="url(#colorSalesErp)"
                      activeDot={{ r: 5, strokeWidth: 2 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="profit"
                      stackId="1"
                      stroke="#10B981"
                      strokeWidth={2.2}
                      fillOpacity={1}
                      fill="url(#colorProfitErp)"
                      activeDot={{ r: 5, strokeWidth: 2 }}
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* NIVEL 3.5: PANEL EJECUTIVO AGENTIX (Donut Central + Radial Gauge 36 ticks + Health Radar + Peak Hours Heatmap) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <CenteredDonutCard
              title={t('Distribución de Top Ventas')}
              subtitle={t('Participación por producto más vendido en el periodo')}
              centerValue={totalTopSoldUnits.toLocaleString('es-CO')}
              centerSublabel={t('Unidades')}
              items={donutTopSoldItems}
              formatValue={(v) => `${v.toLocaleString('es-CO')} u`}
            />

            <SegmentedRadialGauge
              title={t('Eficiencia de Margen Operativo')}
              subtitle={t('Rentabilidad real sobre facturación y valoración de stock')}
              percentage={profitMarginPct}
              centerLabel={t('Margen')}
              accentColor="#10B981"
              rows={[
                {
                  label: t('Ventas del periodo'),
                  value: `$${Number(metrics.total_sales || 0).toLocaleString('es-CO')}`,
                  dotColor: '#38BDF8',
                },
                {
                  label: t('Utilidad bruta'),
                  value: `$${Number(metrics.total_profit || 0).toLocaleString('es-CO')}`,
                  dotColor: '#10B981',
                },
                {
                  label: t('Gastos operativos'),
                  value: `$${Number(metrics.total_expenses || 0).toLocaleString('es-CO')}`,
                  dotColor: '#F59E0B',
                },
              ]}
            />

            <BusinessRadarCard
              title={t('Radar de Salud del Negocio')}
              subtitle={t('Evaluación 360° en tiempo real de rentabilidad, stock y liquidez')}
              metrics={healthRadarMetrics}
              accentColor="#10B981"
            />

            <ActivityHeatmapCard
              title={t('Mapa de Calor · Horas Pico')}
              subtitle={t('Concentración de movimientos por día de la semana y franja horaria')}
              events={heatmapEvents}
              accentRgb="56, 189, 248"
              valueFormatter={(v) => `$${Math.round(v).toLocaleString('es-CO')}`}
            />
          </div>

          {/* NIVEL 4: LISTAS OPERATIVAS (4 paneles técnicos compactos) */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="floating-card p-4 flex flex-col">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/70 dark:border-slate-800">
                <h3 className="text-xs font-mono-num font-semibold uppercase tracking-wider flex items-center gap-2">
                  <AlertTriangle size={14} className="text-rose-500" />  {t('Stock Crítico')} </h3>
                <span className="erp-badge bg-rose-500/12 text-rose-600 dark:text-rose-400">
                  {metrics.low_stock?.length || 0}
                </span>
              </div>
              <div className="space-y-2 overflow-y-auto max-h-60">
                {metrics.low_stock.length === 0 ? (
                  <p className="text-slate-500 text-xs py-4">{t('Inventario sin alertas críticas.')}</p>
                ) : (
                  metrics.low_stock.map((p: any, i: number) => (
                    <div
                      key={i}
                      className="px-3 py-2 rounded-md border border-slate-200/70 dark:border-slate-800 flex justify-between items-center gap-2"
                    >
                      <span className="text-xs font-medium truncate">{p.name}</span>
                      <span
                        className={`erp-badge shrink-0 ${
                          p.stock === 0
                            ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400'
                            : 'bg-amber-500/12 text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {p.stock === 0 ? t('Agotado') : t('{{v0}} un', { v0: p.stock })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="floating-card p-4 flex flex-col">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/70 dark:border-slate-800">
                <h3 className="text-xs font-mono-num font-semibold uppercase tracking-wider flex items-center gap-2">
                  <Clock size={14} className="text-amber-500" />  {t('Créditos por Vencer')} </h3>
                <span className="erp-badge bg-amber-500/12 text-amber-700 dark:text-amber-300">
                  {metrics.payable_alerts?.length || 0}
                </span>
              </div>
              <div className="space-y-2 overflow-y-auto max-h-60">
                {!metrics.payable_alerts || metrics.payable_alerts.length === 0 ? (
                  <p className="text-slate-500 text-xs py-4">{t('Sin créditos próximos a vencer.')}</p>
                ) : (
                  metrics.payable_alerts.map((p: any, i: number) => (
                    <div
                      key={i}
                      className="px-3 py-2 rounded-md border border-slate-200/70 dark:border-slate-800 flex justify-between items-center gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium truncate">{p.supplier_name}</div>
                        <div className={`text-[10px] font-mono-num uppercase ${p.is_overdue ? 'text-rose-500' : 'text-amber-500'}`}>
                          {p.is_overdue ? t('VENCIDO') : t('Vence {{v0}}', { v0: p.due_date })}
                        </div>
                      </div>
                      <span className="text-xs font-mono-num font-semibold shrink-0">
                        ${Number(p.balance || 0).toLocaleString('es-CO')}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="floating-card p-4 flex flex-col">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/70 dark:border-slate-800">
                <h3 className="text-xs font-mono-num font-semibold uppercase tracking-wider flex items-center gap-2">
                  <ArrowUpRight size={14} className="text-emerald-500" />  {t('Top Ventas')} </h3>
              </div>
              <div className="space-y-2 overflow-y-auto max-h-60">
                {metrics.top_sold.length === 0 ? (
                  <p className="text-slate-500 text-xs py-4">{t('Sin ventas registradas en el periodo.')}</p>
                ) : (
                  metrics.top_sold.map((p: any, i: number) => (
                    <div
                      key={i}
                      className="px-3 py-2 rounded-md border border-slate-200/70 dark:border-slate-800 flex justify-between items-center gap-2"
                    >
                      <span className="text-xs font-medium truncate">{p.name}</span>
                      <span className="erp-badge bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 shrink-0">
                        {t('{{v0}} un', { v0: p.quantity })}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="floating-card p-4 flex flex-col">
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/70 dark:border-slate-800">
                <h3 className="text-xs font-mono-num font-semibold uppercase tracking-wider flex items-center gap-2">
                  <ShoppingBag size={14} className="text-slate-400" />  {t('Actividad Reciente')} </h3>
              </div>
              <div className="space-y-2 overflow-y-auto max-h-60">
                {metrics.recent_activity.length === 0 ? (
                  <p className="text-slate-500 text-xs py-4">{t('Sin movimientos recientes.')}</p>
                ) : (
                  metrics.recent_activity.map((act: any, i: number) => (
                    <div
                      key={i}
                      className="px-3 py-2 rounded-md border border-slate-200/70 dark:border-slate-800 flex justify-between items-center gap-2"
                    >
                      <span className="text-xs font-medium">{act.type}</span>
                      <span
                        className={`erp-badge ${
                          act.type === 'Venta'
                            ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-500/12 text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {act.type === 'Venta' ? '+' : '-'}${Number(act.amount || 0).toLocaleString('es-CO')}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* NIVEL 5: VALORACIÓN DE INVENTARIO MULTI-SEDE (Tabla ejecutiva o tarjetas limpias) */}
          <div id="inventory-by-business-section" className="floating-card overflow-hidden">
            <div className="p-5 border-b border-slate-200/70 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70">
                  <Store size={18} />
                </div>
                <div>
                  <h3 className="text-base font-semibold tracking-tight">
                     {t('Valoración de Inventario por Sede')} </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                     {t('Capital invertido a costo frente a valor comercial disponible en cada negocio')} </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-4 px-3.5 py-2 rounded-md border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900/40 text-xs font-mono-num">
                  <div>
                    <span className="block text-[10px] uppercase text-slate-400">{t('Costo Global')}</span>
                    <span className="font-semibold">${totalAllBusinessesCost.toLocaleString('es-CO')}</span>
                  </div>
                  <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />
                  <div>
                    <span className="block text-[10px] uppercase text-slate-400">{t('Venta Global')}</span>
                    <span className="font-semibold">${totalAllBusinessesRetail.toLocaleString('es-CO')}</span>
                  </div>
                  <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />
                  <div>
                    <span className="block text-[10px] uppercase text-slate-400">{t('Margen Est.')}</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                      +${totalAllProjectedProfit.toLocaleString('es-CO')}
                    </span>
                  </div>
                </div>

                <div className="relative w-48">
                  <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={branchSearch}
                    onChange={(e) => setBranchSearch(e.target.value)}
                    placeholder={t('Buscar sede...')}
                    className="input-field pl-8 py-1.5 text-xs"
                  />
                </div>

                <div className="inline-flex p-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setBranchView('table')}
                    className={`p-1.5 rounded text-xs transition ${
                      branchView === 'table' ? 'text-white' : 'text-slate-500'
                    }`}
                    style={branchView === 'table' ? { backgroundColor: 'var(--brand-primary)' } : undefined}
                    title={t('Vista tabla')}
                  >
                    <Table2 size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setBranchView('cards')}
                    className={`p-1.5 rounded text-xs transition ${
                      branchView === 'cards' ? 'text-white' : 'text-slate-500'
                    }`}
                    style={branchView === 'cards' ? { backgroundColor: 'var(--brand-primary)' } : undefined}
                    title={t('Vista tarjetas')}
                  >
                    <LayoutGrid size={15} />
                  </button>
                </div>
              </div>
            </div>

            {branchView === 'table' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead className="bg-slate-50/90 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
                    <tr className="text-[11px] font-mono-num uppercase tracking-wider text-slate-500">
                      <th className="px-5 py-3 font-semibold">{t('Sede')}</th>
                      <th className="px-4 py-3 font-semibold text-right">{t('Referencias / Und.')}</th>
                      <th className="px-4 py-3 font-semibold text-right">{t('Costo Stock')}</th>
                      <th className="px-4 py-3 font-semibold text-right">{t('Valor Comercial')}</th>
                      <th className="px-4 py-3 font-semibold text-right">{t('Margen Proyectado')}</th>
                      <th className="px-4 py-3 font-semibold w-36">{t('Participación')}</th>
                      <th className="px-5 py-3 font-semibold text-right">{t('Acción')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
                    {filteredBranches.map((biz: any) => {
                      const isCurrent = biz.business_id === currentBusiness?.id;
                      const pct =
                        totalAllBusinessesCost > 0
                          ? Math.round((Number(biz.inventory_cost || 0) / totalAllBusinessesCost) * 100)
                          : 0;
                      const marginPct =
                        Number(biz.inventory_value || 0) > 0
                          ? Math.round((Number(biz.potential_profit || 0) / Number(biz.inventory_value)) * 100)
                          : 0;
                      return (
                        <tr
                          key={biz.business_id}
                          className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                            isCurrent ? 'bg-slate-50/70 dark:bg-slate-800/30' : ''
                          }`}
                        >
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2">
                              <span
                                className="w-2 h-2 rounded-full shrink-0"
                                style={{ backgroundColor: isCurrent ? 'var(--brand-primary)' : '#64748B' }}
                              />
                              <span className="font-semibold text-sm">{biz.business_name}</span>
                              {isCurrent && (
                                <span
                                  className="erp-badge text-white"
                                  style={{ backgroundColor: 'var(--brand-primary)' }}
                                >
                                   {t('ACTUAL')} </span>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right font-mono-num text-xs text-slate-500">
                            {biz.total_products || 0}  {t('ref ·')} {biz.total_stock ?? 0}  {t('un')} </td>
                          <td className="px-4 py-3 text-right font-mono-num text-sm font-medium">
                            ${Number(biz.inventory_cost || 0).toLocaleString('es-CO')}
                          </td>
                          <td className="px-4 py-3 text-right font-mono-num text-sm font-semibold">
                            ${Number(biz.inventory_value || 0).toLocaleString('es-CO')}
                          </td>
                          <td className="px-4 py-3 text-right font-mono-num text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                            +${Number(biz.potential_profit || 0).toLocaleString('es-CO')} ({marginPct}%)
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{
                                    width: `${Math.max(pct, 2)}%`,
                                    backgroundColor: isCurrent ? 'var(--brand-primary)' : '#64748B',
                                  }}
                                />
                              </div>
                              <span className="font-mono-num text-[11px] text-slate-500 w-8 text-right">{pct}%</span>
                            </div>
                          </td>
                          <td className="px-5 py-3 text-right">
                            {!isCurrent && (
                              <button
                                onClick={() => handleSwitchBusiness(biz)}
                                className="btn-secondary text-xs px-2.5 py-1 inline-flex"
                              >
                                 {t('Abrir')} <ArrowUpRight size={13} />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredBranches.map((biz: any) => {
                  const isCurrent = biz.business_id === currentBusiness?.id;
                  const pct =
                    totalAllBusinessesCost > 0
                      ? Math.round((Number(biz.inventory_cost || 0) / totalAllBusinessesCost) * 100)
                      : 0;
                  const marginPct =
                    Number(biz.inventory_value || 0) > 0
                      ? Math.round((Number(biz.potential_profit || 0) / Number(biz.inventory_value)) * 100)
                      : 0;

                  return (
                    <div
                      key={biz.business_id}
                      className="floating-card p-4 space-y-3"
                      style={isCurrent ? { borderColor: 'var(--brand-primary)' } : undefined}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm truncate">{biz.business_name}</span>
                        {isCurrent ? (
                          <span
                            className="erp-badge text-white"
                            style={{ backgroundColor: 'var(--brand-primary)' }}
                          >
                             {t('ACTUAL')} </span>
                        ) : (
                          <button
                            onClick={() => handleSwitchBusiness(biz)}
                            className="btn-secondary text-xs px-2.5 py-1"
                          >
                             {t('Abrir')} <ArrowUpRight size={12} />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="p-2.5 rounded-md border border-slate-200/70 dark:border-slate-800">
                          <div className="text-[10px] font-mono-num uppercase text-slate-400">{t('Costo')}</div>
                          <div className="text-sm font-semibold font-mono-num mt-0.5">
                            ${Number(biz.inventory_cost || 0).toLocaleString('es-CO')}
                          </div>
                        </div>
                        <div className="p-2.5 rounded-md border border-slate-200/70 dark:border-slate-800">
                          <div className="text-[10px] font-mono-num uppercase text-slate-400">{t('Venta')}</div>
                          <div className="text-sm font-semibold font-mono-num mt-0.5">
                            ${Number(biz.inventory_value || 0).toLocaleString('es-CO')}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs font-mono-num text-emerald-600 dark:text-emerald-400">
                        <span>{t('Margen proyectado')}</span>
                        <span className="font-semibold">
                          +${Number(biz.potential_profit || 0).toLocaleString('es-CO')} ({marginPct}%)
                        </span>
                      </div>

                      <div className="space-y-1 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                        <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-500">
                          <span>
                            {biz.total_products || 0}  {t('ref ·')} {biz.total_stock ?? 0}  {t('un')} </span>
                          <span>{pct}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.max(pct, 2)}%`,
                              backgroundColor: isCurrent ? 'var(--brand-primary)' : '#64748B',
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
