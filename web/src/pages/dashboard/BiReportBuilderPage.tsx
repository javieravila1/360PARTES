import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AreaChart as AreaIcon,
  BarChart2,
  BarChart3,
  BarChartHorizontal,
  Check,
  Database,
  Download,
  FileCode2,
  FileJson,
  FileSpreadsheet,
  FileText,
  Filter,
  FolderOpen,
  Layers,
  LayoutDashboard,
  LineChart as LineIcon,
  Loader2,
  PieChart as PieIcon,
  Plus,
  RefreshCw,
  Save,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Table2,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { useBusinessStore } from '../../store/businessStore';
import { formatMoney } from '../../utils/formatting';
import BiChartRenderer from '../../components/BiChartRenderer';
import BiVisualCanvas from '../../components/BiVisualCanvas';
import {
  BI_PALETTES,
  BUILTIN_BI_TEMPLATES,
  getPaletteColors,
  type BiAggType,
  type BiCanvasWidget,
  type BiChartType,
  type BiFilterCondition,
  type BiFilterOp,
  type BiMetricSpec,
  type BiQueryResult,
  type BiSourceMeta,
  type SavedBiReportRecord,
} from '../../utils/biTypes';
import {
  exportBiCsv,
  exportBiExcel,
  exportBiExecutivePdf,
  exportBiJson,
  exportBiXml,
  exportCanvasExecutivePdf,
} from '../../utils/biExporters';

const VISUAL_TYPES: Array<{ key: BiChartType; label: string; icon: any }> = [
  { key: 'bar', label: 'Barras', icon: BarChart3 },
  { key: 'horizontal_bar', label: 'Horizontal', icon: BarChartHorizontal },
  { key: 'stacked_bar', label: 'Apiladas', icon: Layers },
  { key: 'line', label: 'Líneas', icon: LineIcon },
  { key: 'area', label: 'Área', icon: AreaIcon },
  { key: 'composed', label: 'Combinado', icon: Activity },
  { key: 'donut', label: 'Dona', icon: PieIcon },
  { key: 'table', label: 'Tabla', icon: Table2 },
];

export default function BiReportBuilderPage() {
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);
  const authUser = useAuthStore((s) => s.user);
  const opSettings = authUser?.tenant_config?.settings;
  const brandName = authUser?.tenant_config?.branding?.brand_name || '360PARTES';

  const [mode, setMode] = useState<'explorer' | 'canvas'>('explorer');
  const [sources, setSources] = useState<BiSourceMeta[]>([]);
  const [savedReports, setSavedReports] = useState<SavedBiReportRecord[]>([]);
  const [selectedReportId, setSelectedReportId] = useState<string>('');
  const [reportTitle, setReportTitle] = useState<string>('Ventas y Facturación por Categoría de Producto');

  // Explorer configurator state
  const [dataSource, setDataSource] = useState<string>('sales');
  const [chartType, setChartType] = useState<BiChartType>('bar');
  const [palette, setPalette] = useState<string>('corporate_blue');
  const [topN, setTopN] = useState<number>(10);
  const [groupBy, setGroupBy] = useState<string>('category');
  const [pivotBy, setPivotBy] = useState<string>('');
  const [metrics, setMetrics] = useState<BiMetricSpec[]>([
    { key: 'total', agg: 'sum' },
    { key: 'profit', agg: 'sum' },
  ]);
  const [sortBy, setSortBy] = useState<string>('total');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const [dateRange, setDateRange] = useState<string>('30d');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [filters, setFilters] = useState<BiFilterCondition[]>([]);

  // New filter inline form
  const [newFilterField, setNewFilterField] = useState<string>('category');
  const [newFilterOp, setNewFilterOp] = useState<BiFilterOp>('contains');
  const [newFilterValue, setNewFilterValue] = useState<string>('');

  // Explorer results & view tabs
  const [result, setResult] = useState<BiQueryResult | null>(null);
  const [running, setRunning] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [explorerView, setExplorerView] = useState<'both' | 'chart' | 'detail'>('both');
  const [crossFilter, setCrossFilter] = useState<string | null>(null);
  const [detailSearch, setDetailSearch] = useState<string>('');

  // Visual Drag & Drop Canvas state
  const [canvasWidgets, setCanvasWidgets] = useState<BiCanvasWidget[]>(
    BUILTIN_BI_TEMPLATES.find((t) => t.id === 'tpl_executive_board')?.canvas_widgets || []
  );
  const [widgetResults, setWidgetResults] = useState<Record<string, BiQueryResult>>({});

  const currentSourceMeta = useMemo(
    () => sources.find((s) => s.key === dataSource) || sources[0] || null,
    [sources, dataSource]
  );

  const currentGroupLabel = useMemo(() => {
    return (
      currentSourceMeta?.dimensions.find((d) => d.key === groupBy)?.label || groupBy
    );
  }, [currentSourceMeta, groupBy]);

  const loadSchemaAndSaved = useCallback(async () => {
    try {
      const [schemaRes, savedRes] = await Promise.all([
        apiClient.get('/reports-bi/schema'),
        apiClient.get('/reports-bi/'),
      ]);
      const loadedSources: BiSourceMeta[] = schemaRes.data?.sources || [];
      setSources(loadedSources);
      setSavedReports(savedRes.data || []);
    } catch {
      toast.error('No se pudo cargar el catálogo BI');
    }
  }, []);

  const runExplorerQuery = useCallback(
    async (overrides?: Partial<{
      data_source: string;
      group_by: string;
      pivot_by: string;
      metrics: BiMetricSpec[];
      chart_type: BiChartType;
      date_range: string;
      date_from: string;
      date_to: string;
      top_n: number;
      sort_by: string;
      sort_dir: 'desc' | 'asc';
      filters: BiFilterCondition[];
    }>) => {
      if (!currentBusiness) return;
      setRunning(true);
      try {
        const src = overrides?.data_source ?? dataSource;
        const grp = overrides?.group_by ?? groupBy;
        const pvt = overrides?.pivot_by ?? pivotBy;
        const mts = overrides?.metrics ?? metrics;
        const ct = overrides?.chart_type ?? chartType;
        const dr = overrides?.date_range ?? dateRange;
        const df = overrides?.date_from ?? dateFrom;
        const dt = overrides?.date_to ?? dateTo;
        const tn = overrides?.top_n ?? topN;
        const sb = overrides?.sort_by ?? sortBy;
        const sd = overrides?.sort_dir ?? sortDir;
        const flt = overrides?.filters ?? filters;

        const { data } = await apiClient.post('/reports-bi/run', {
          data_source: src,
          group_by: grp,
          pivot_by: pvt || null,
          metrics: mts.map((m) => ({ key: m.key, agg: m.agg })),
          chart_type: ct,
          date_range: df || dt ? 'custom' : dr,
          date_from: df || null,
          date_to: dt || null,
          top_n: tn,
          sort_by: sb || null,
          sort_dir: sd,
          filters: flt.map((f) => ({
            field: f.field,
            operator: f.operator,
            value: f.value,
          })),
        });
        setResult(data);
        setCrossFilter(null);
      } catch (err: any) {
        toast.error(err?.response?.data?.detail || 'No se pudo ejecutar la consulta BI');
      } finally {
        setRunning(false);
      }
    },
    [
      currentBusiness,
      dataSource,
      groupBy,
      pivotBy,
      metrics,
      chartType,
      dateRange,
      dateFrom,
      dateTo,
      topN,
      sortBy,
      sortDir,
      filters,
    ]
  );

  useEffect(() => {
    loadSchemaAndSaved();
  }, [loadSchemaAndSaved]);

  // Ejecutar automáticamente al cambiar configuración del explorador
  useEffect(() => {
    if (!currentBusiness) return;
    const t = window.setTimeout(() => {
      runExplorerQuery();
    }, 180);
    return () => window.clearTimeout(t);
  }, [
    currentBusiness?.id,
    dataSource,
    groupBy,
    pivotBy,
    metrics,
    dateRange,
    dateFrom,
    dateTo,
    topN,
    sortBy,
    sortDir,
    filters,
  ]);

  const handleChangeDataSource = (nextKey: string) => {
    const nextMeta = sources.find((s) => s.key === nextKey);
    const firstDim = nextMeta?.dimensions[0]?.key || 'category';
    const defaultMetrics: BiMetricSpec[] = nextMeta
      ? nextMeta.metrics.slice(0, Math.min(2, nextMeta.metrics.length)).map((m) => ({
          key: m.key,
          agg: m.default_agg,
        }))
      : [{ key: 'total', agg: 'sum' }];

    setDataSource(nextKey);
    setGroupBy(firstDim);
    setPivotBy('');
    setMetrics(defaultMetrics);
    setSortBy(defaultMetrics[0]?.key || '');
    setFilters([]);
    setNewFilterField(firstDim);
    if (nextMeta) {
      const dimLbl = nextMeta.dimensions[0]?.label || firstDim;
      setReportTitle(`${nextMeta.label} por ${dimLbl}`);
    }
  };

  const toggleMetricSelection = (metricKey: string, defaultAgg: BiAggType) => {
    const exists = metrics.some((m) => m.key === metricKey);
    if (exists) {
      if (metrics.length <= 1) {
        toast.info('Debes mantener al menos 1 métrica activa');
        return;
      }
      const next = metrics.filter((m) => m.key !== metricKey);
      setMetrics(next);
      if (sortBy === metricKey) setSortBy(next[0].key);
    } else {
      if (metrics.length >= 4) {
        toast.warning('Puedes calcular hasta 4 métricas simultáneas');
        return;
      }
      setMetrics([...metrics, { key: metricKey, agg: defaultAgg }]);
    }
  };

  const updateMetricAgg = (metricKey: string, agg: BiAggType) => {
    setMetrics((prev) => prev.map((m) => (m.key === metricKey ? { ...m, agg } : m)));
  };

  const handleAddFilter = () => {
    if (!newFilterValue.trim()) return;
    setFilters((prev) => [
      ...prev,
      {
        id: `f_${Date.now()}`,
        field: newFilterField,
        operator: newFilterOp,
        value: newFilterValue.trim(),
      },
    ]);
    setNewFilterValue('');
  };

  const handleApplySelection = (selectionId: string) => {
    setSelectedReportId(selectionId);
    if (!selectionId) return;

    // 1. ¿Es plantilla incorporada?
    const tpl = BUILTIN_BI_TEMPLATES.find((t) => t.id === selectionId);
    if (tpl) {
      setReportTitle(tpl.name);
      if (tpl.mode === 'canvas' && tpl.canvas_widgets) {
        setMode('canvas');
        setCanvasWidgets(tpl.canvas_widgets.map((w) => ({ ...w })));
        setWidgetResults({});
        return;
      }
      setMode('explorer');
      setDataSource(tpl.data_source);
      setGroupBy(tpl.group_by);
      setPivotBy(tpl.pivot_by || '');
      setMetrics(tpl.metrics);
      setChartType(tpl.chart_type);
      setPalette(tpl.palette);
      setDateRange(tpl.date_range);
      setDateFrom('');
      setDateTo('');
      setTopN(tpl.top_n);
      setSortBy(tpl.metrics[0]?.key || '');
      setFilters([]);
      return;
    }

    // 2. ¿Es reporte guardado del dueño?
    const saved = savedReports.find((r) => r.id === selectionId);
    if (saved) {
      setReportTitle(saved.name);
      const cfg = saved.config || {};
      if (cfg.mode === 'canvas' && cfg.canvas_widgets?.length) {
        setMode('canvas');
        setCanvasWidgets(cfg.canvas_widgets);
        setWidgetResults({});
        return;
      }
      setMode('explorer');
      setDataSource(saved.data_source);
      setGroupBy(saved.group_by);
      setPivotBy(cfg.pivot_by || '');
      setMetrics(
        cfg.metrics?.length
          ? cfg.metrics
          : [{ key: saved.metric === 'sum_total' ? 'total' : saved.metric, agg: 'sum' }]
      );
      setChartType((saved.chart_type as BiChartType) || 'bar');
      setPalette(cfg.palette || 'corporate_blue');
      setDateRange(saved.date_range || '30d');
      setDateFrom(cfg.date_from || '');
      setDateTo(cfg.date_to || '');
      setTopN(cfg.top_n ?? 10);
      setSortBy(cfg.sort_by || '');
      setSortDir(cfg.sort_dir || 'desc');
      setFilters(cfg.filters || []);
    }
  };

  const handleSaveReport = async (asNew = false) => {
    const cleanName = reportTitle.trim();
    if (cleanName.length < 2) {
      toast.warning('Escribe un título para tu reporte o tablero antes de guardar');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: cleanName,
        data_source: dataSource,
        group_by: groupBy,
        metric: metrics[0]?.key || 'total',
        chart_type: chartType,
        date_range: dateRange,
        config: {
          mode,
          metrics,
          pivot_by: pivotBy || undefined,
          palette,
          top_n: topN,
          sort_by: sortBy,
          sort_dir: sortDir,
          date_from: dateFrom || undefined,
          date_to: dateTo || undefined,
          filters,
          canvas_widgets: mode === 'canvas' ? canvasWidgets : undefined,
        },
      };

      const isSavedUuid = savedReports.some((r) => r.id === selectedReportId);
      if (!asNew && isSavedUuid) {
        const { data } = await apiClient.put(`/reports-bi/${selectedReportId}`, payload);
        setSavedReports((prev) => prev.map((r) => (r.id === data.id ? data : r)));
        toast.success('Reporte BI actualizado correctamente');
      } else {
        const { data } = await apiClient.post('/reports-bi/', payload);
        setSavedReports((prev) => [data, ...prev]);
        setSelectedReportId(data.id);
        toast.success(
          mode === 'canvas'
            ? 'Tablero visual guardado en PostgreSQL'
            : 'Reporte BI guardado en PostgreSQL'
        );
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'No se pudo guardar el reporte');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCurrentSaved = async () => {
    const saved = savedReports.find((r) => r.id === selectedReportId);
    if (!saved) return;
    if (!window.confirm(`¿Eliminar el reporte guardado "${saved.name}"?`)) return;
    try {
      await apiClient.delete(`/reports-bi/${saved.id}`);
      setSavedReports((prev) => prev.filter((r) => r.id !== saved.id));
      setSelectedReportId('');
      toast.success('Reporte eliminado');
    } catch {
      toast.error('No se pudo eliminar');
    }
  };

  const sendCurrentExplorerToCanvas = () => {
    const ts = Date.now();
    const newBlocks: BiCanvasWidget[] = [
      {
        id: `w_kpi_${ts}`,
        type: 'kpi',
        title: `Indicadores · ${reportTitle}`,
        span: 12,
        height: 'sm',
        data_source: dataSource,
        group_by: groupBy,
        pivot_by: pivotBy || undefined,
        metrics: metrics.map((m) => ({ ...m })),
        chart_type: chartType,
        palette,
        date_range: dateRange,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
        top_n: topN,
        sort_by: sortBy,
        sort_dir: sortDir,
        filters,
      },
      {
        id: `w_chart_${ts}`,
        type: 'chart',
        title: reportTitle,
        span: 8,
        height: 'md',
        data_source: dataSource,
        group_by: groupBy,
        pivot_by: pivotBy || undefined,
        metrics: metrics.map((m) => ({ ...m })),
        chart_type: chartType === 'table' ? 'bar' : chartType,
        palette,
        date_range: dateRange,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
        top_n: topN,
        sort_by: sortBy,
        sort_dir: sortDir,
        filters,
      },
      {
        id: `w_tbl_${ts}`,
        type: 'summary_table',
        title: `Resumen por ${currentGroupLabel}`,
        span: 4,
        height: 'md',
        data_source: dataSource,
        group_by: groupBy,
        pivot_by: pivotBy || undefined,
        metrics: metrics.map((m) => ({ ...m })),
        chart_type: 'table',
        palette,
        date_range: dateRange,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
        top_n: topN,
        sort_by: sortBy,
        sort_dir: sortDir,
        filters,
      },
    ];
    setCanvasWidgets((prev) => [...newBlocks, ...prev]);
    if (result) {
      setWidgetResults((prev) => ({
        ...prev,
        [newBlocks[0].id]: result,
        [newBlocks[1].id]: result,
        [newBlocks[2].id]: result,
      }));
    }
    setMode('canvas');
    toast.success('Bloques enviados al Diseñador Visual. Ahora puedes arrastrarlos y redimensionarlos.');
  };

  // Registros de detalle filtrados por cross-filter + buscador
  const filteredDetailRows = useMemo(() => {
    const all = result?.detail_rows || [];
    const byCross = crossFilter
      ? all.filter((r) => String(r._group_key || '') === crossFilter)
      : all;
    const q = detailSearch.trim().toLowerCase();
    if (!q) return byCross;
    return byCross.filter((r) =>
      Object.entries(r).some(
        ([k, v]) => !k.startsWith('_') && String(v ?? '').toLowerCase().includes(q)
      )
    );
  }, [result, crossFilter, detailSearch]);

  const fmtCell = (val: any, fmt?: string) => {
    if (val === null || val === undefined || val === '') return '—';
    const num = Number(val);
    if (fmt === 'money' && !Number.isNaN(num)) return formatMoney(num, opSettings);
    if (fmt === 'percent' && !Number.isNaN(num)) return `${num.toFixed(1)}%`;
    if (fmt === 'number' && !Number.isNaN(num)) return num.toLocaleString('es-CO');
    return String(val);
  };

  const handleExport = (fmt: 'xlsx' | 'pdf' | 'csv' | 'json' | 'xml') => {
    if (mode === 'canvas' && fmt === 'pdf') {
      exportCanvasExecutivePdf({
        title: reportTitle,
        brandName,
        businessName: currentBusiness?.name || brandName,
        userEmail: authUser?.email || '',
        widgets: canvasWidgets,
        widgetResults,
        opSettings,
      });
      toast.success('PDF Ejecutivo del tablero descargado');
      return;
    }

    const activeRes =
      mode === 'canvas'
        ? Object.values(widgetResults)[0] || result
        : result;
    if (!activeRes) {
      toast.warning('Ejecuta una consulta antes de exportar');
      return;
    }

    if (fmt === 'xlsx') {
      exportBiExcel({
        title: reportTitle,
        result: activeRes,
        groupLabel: currentGroupLabel,
        detailRows: mode === 'explorer' ? filteredDetailRows : activeRes.detail_rows,
        opSettings,
      });
      toast.success('Excel multi-hoja (Resumen + Agrupado + Detalle) descargado');
    } else if (fmt === 'pdf') {
      exportBiExecutivePdf({
        title: reportTitle,
        brandName,
        businessName: currentBusiness?.name || brandName,
        userEmail: authUser?.email || '',
        groupLabel: currentGroupLabel,
        result: activeRes,
        opSettings,
      });
      toast.success('PDF Ejecutivo descargado');
    } else if (fmt === 'csv') {
      exportBiCsv(reportTitle, currentGroupLabel, activeRes);
      toast.success('CSV descargado');
    } else if (fmt === 'json') {
      exportBiJson(reportTitle, activeRes);
      toast.success('JSON con huella SHA-256 descargado');
    } else if (fmt === 'xml') {
      exportBiXml(reportTitle, activeRes);
      toast.success('XML con huella SHA-256 descargado');
    }
  };

  const paletteColors = getPaletteColors(palette);
  const isEditingSaved = savedReports.some((r) => r.id === selectedReportId);
  const hasPivot = Boolean(result?.pivot_by && result?.pivot_columns?.length);

  return (
    <div className="space-y-4 pb-10">
      {/* Encabezado Editorial */}
      <div className="space-y-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400">
            ANALÍTICA Y REPORTES BI ENTERPRISE
          </p>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white mt-0.5">
            Constructor Visual de Reportes BI y Tableros
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Construye reportes dinámicos con PostgreSQL en vivo, tablas cruzadas (pivot), filtros avanzados, lienzo visual arrastrable y exportación en Excel, PDF ejecutivo, CSV, JSON y XML con huella SHA-256.
          </p>
        </div>

        {/* Selector de Modo Principal */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('explorer')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
              mode === 'explorer'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                : 'floating-card text-slate-700 dark:text-slate-200 hover:border-blue-500/40'
            }`}
          >
            <BarChart2 size={16} />
            Constructor de Reportes BI
          </button>
          <button
            type="button"
            onClick={() => setMode('canvas')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
              mode === 'canvas'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                : 'floating-card text-slate-700 dark:text-slate-200 hover:border-blue-500/40'
            }`}
          >
            <LayoutDashboard size={16} />
            Diseñador Visual Libre (Arrastrar y Armar)
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-400/20 text-amber-600 dark:text-amber-300 font-extrabold">
              {canvasWidgets.length}
            </span>
          </button>
        </div>
      </div>

      {/* Barra unificada: Plantillas / Guardados + Guardar + Exportar (Excel, PDF, CSV, JSON, XML) */}
      <div className="floating-container p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[260px]">
            <FolderOpen size={16} className="text-sky-500 shrink-0" />
            <select
              value={selectedReportId}
              onChange={(e) => handleApplySelection(e.target.value)}
              className="input-field py-2 text-xs font-medium min-w-[250px] max-w-sm"
            >
              <option value="">
                — Seleccionar plantilla o reporte guardado ({BUILTIN_BI_TEMPLATES.length + savedReports.length}) —
              </option>
              <optgroup label="Plantillas ejecutivas listas">
                {BUILTIN_BI_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.mode === 'canvas' ? '🧩 ' : '📊 '}
                    {t.name}
                  </option>
                ))}
              </optgroup>
              {savedReports.length > 0 && (
                <optgroup label="Mis reportes y tableros guardados">
                  {savedReports.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.config?.mode === 'canvas' ? '🧩 ' : '★ '}
                      {r.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSaveReport(false)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              {isEditingSaved ? 'Guardar cambios' : 'Guardar'}
            </button>

            {isEditingSaved && (
              <button
                type="button"
                onClick={handleDeleteCurrentSaved}
                title="Eliminar reporte guardado"
                className="p-2 rounded-xl border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 size={14} />
              </button>
            )}

            <button
              type="button"
              onClick={() => runExplorerQuery()}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw size={14} className={running ? 'animate-spin' : ''} />
              Actualizar
            </button>
          </div>

          {/* Exportadores multi-formato */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Exportar:
            </span>
            <button
              type="button"
              onClick={() => handleExport('xlsx')}
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <FileSpreadsheet size={14} /> Excel
            </button>
            <button
              type="button"
              onClick={() => handleExport('pdf')}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <FileText size={14} /> PDF
            </button>
            <button
              type="button"
              onClick={() => handleExport('csv')}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <Download size={13} /> CSV
            </button>
            <button
              type="button"
              onClick={() => handleExport('json')}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <FileJson size={13} /> JSON
            </button>
            <button
              type="button"
              onClick={() => handleExport('xml')}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <FileCode2 size={13} /> XML
            </button>
          </div>
        </div>

        {/* Fila de título editable + métricas de ejecución */}
        <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[240px]">
            <Sparkles size={15} className="text-sky-500 shrink-0" />
            <input
              type="text"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              placeholder="Título del reporte o tablero..."
              className="bg-slate-100/70 dark:bg-slate-900/60 border border-transparent focus:border-sky-500 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-900 dark:text-white outline-none w-full max-w-lg"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {mode === 'explorer' && (
              <button
                type="button"
                onClick={sendCurrentExplorerToCanvas}
                className="px-3 py-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Send size={13} /> Enviar al Diseñador Visual
              </button>
            )}
            {result && mode === 'explorer' && (
              <>
                <span className="text-[11px] font-mono-num px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                  {result.total_count} registros
                </span>
                <span className="text-[11px] font-mono-num px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                  {result.elapsed_ms} ms
                </span>
                <span
                  title={`Huella de integridad SHA-256: ${result.sha256_fingerprint}`}
                  className="hidden sm:inline-flex items-center gap-1 text-[10px] font-mono px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                >
                  <ShieldCheck size={11} /> SHA-256: {result.sha256_fingerprint.slice(0, 8)}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* MODO 2: DISEÑADOR VISUAL LIBRE DRAG & DROP                           */}
      {/* ==================================================================== */}
      {mode === 'canvas' ? (
        <BiVisualCanvas
          widgets={canvasWidgets}
          onChangeWidgets={setCanvasWidgets}
          sources={sources}
          opSettings={opSettings}
          widgetResults={widgetResults}
          onUpdateWidgetResult={(wid, res) =>
            setWidgetResults((prev) => ({ ...prev, [wid]: res }))
          }
        />
      ) : (
        /* ================================================================== */
        /* MODO 1: CONSTRUCTOR BI EXPLORADOR (4 PANELES + LIVE RESULTADOS)    */
        /* ================================================================== */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Columna izquierda: 4 tarjetas de configuración (igual al flujo CareSoft) */}
          <div className="xl:col-span-4 space-y-4">
            {/* 1. Fuente de datos */}
            <div className="floating-container p-4 space-y-2.5">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Database size={15} className="text-blue-500" />
                1. Fuente de datos (PostgreSQL en vivo)
              </h3>
              <select
                value={dataSource}
                onChange={(e) => handleChangeDataSource(e.target.value)}
                className="input-field w-full text-xs py-2 font-semibold"
              >
                {sources.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
              {currentSourceMeta && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  {currentSourceMeta.description}
                </p>
              )}
            </div>

            {/* 2. Visualización y paleta */}
            <div className="floating-container p-4 space-y-3">
              <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart3 size={15} className="text-blue-500" />
                2. Visualización y paleta
              </h3>
              <div className="grid grid-cols-4 gap-1.5">
                {VISUAL_TYPES.map((vt) => {
                  const Icon = vt.icon;
                  const active = chartType === vt.key;
                  return (
                    <button
                      key={vt.key}
                      type="button"
                      onClick={() => setChartType(vt.key)}
                      className={`py-2.5 px-1.5 rounded-xl border flex flex-col items-center justify-center gap-1 text-[10.5px] font-semibold transition cursor-pointer ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon size={15} />
                      <span className="truncate">{vt.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">
                    Paleta de color
                  </label>
                  <select
                    value={palette}
                    onChange={(e) => setPalette(e.target.value)}
                    className="input-field w-full text-xs py-1.5"
                  >
                    {BI_PALETTES.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">
                    Top categorías
                  </label>
                  <select
                    value={topN}
                    onChange={(e) => setTopN(Number(e.target.value))}
                    className="input-field w-full text-xs py-1.5"
                  >
                    <option value={5}>Top 5</option>
                    <option value={10}>Top 10</option>
                    <option value={20}>Top 20</option>
                    <option value={0}>Todas</option>
                  </select>
                </div>
              </div>
            </div>

            {/* 3. Ejes, tabla dinámica (Pivot) y métricas */}
            {currentSourceMeta && (
              <div className="floating-container p-4 space-y-3">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers size={15} className="text-blue-500" />
                  3. Ejes, tabla dinámica y métricas
                </h3>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">
                      Agrupar por (Eje X)
                    </label>
                    <select
                      value={groupBy}
                      onChange={(e) => {
                        const nextG = e.target.value;
                        setGroupBy(nextG);
                        if (pivotBy === nextG) setPivotBy('');
                        const dLbl =
                          currentSourceMeta.dimensions.find((d) => d.key === nextG)?.label || nextG;
                        setReportTitle(`${currentSourceMeta.label} por ${dLbl}`);
                      }}
                      className="input-field w-full text-xs py-1.5"
                    >
                      {currentSourceMeta.dimensions.map((d) => (
                        <option key={d.key} value={d.key}>
                          {d.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">
                      Desglose / Pivot (Columnas)
                    </label>
                    <select
                      value={pivotBy}
                      onChange={(e) => setPivotBy(e.target.value)}
                      className="input-field w-full text-xs py-1.5"
                    >
                      <option value="">Sin desglose cruzado</option>
                      {currentSourceMeta.dimensions
                        .filter((d) => d.key !== groupBy)
                        .map((d) => (
                          <option key={d.key} value={d.key}>
                            {d.label}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                {/* Selector de hasta 4 métricas */}
                <div className="space-y-2">
                  <label className="block text-[10.5px] font-semibold text-slate-500">
                    Métricas a calcular (hasta 4)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {currentSourceMeta.metrics.map((m) => {
                      const active = metrics.some((x) => x.key === m.key);
                      return (
                        <button
                          key={m.key}
                          type="button"
                          onClick={() => toggleMetricSelection(m.key, m.default_agg)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition flex items-center gap-1 cursor-pointer ${
                            active
                              ? 'bg-blue-500/15 border-blue-500 text-blue-700 dark:text-blue-300'
                              : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-400'
                          }`}
                        >
                          {active ? <Check size={11} strokeWidth={3} /> : <Plus size={11} />}
                          {m.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Agregación individual por cada métrica activa */}
                  <div className="space-y-1.5 pt-1">
                    {metrics.map((m, idx) => {
                      const meta = currentSourceMeta.metrics.find((x) => x.key === m.key);
                      return (
                        <div
                          key={m.key}
                          className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800"
                        >
                          <span className="flex items-center gap-2 text-xs font-semibold truncate">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: paletteColors[idx % paletteColors.length] }}
                            />
                            {meta?.label || m.key}
                          </span>
                          <select
                            value={m.agg}
                            onChange={(e) => updateMetricAgg(m.key, e.target.value as BiAggType)}
                            className="text-[11px] px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                          >
                            <option value="sum">Suma</option>
                            <option value="avg">Promedio</option>
                            <option value="count">Conteo</option>
                            <option value="max">Máximo</option>
                            <option value="min">Mínimo</option>
                          </select>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Ordenamiento */}
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <div>
                    <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">
                      Ordenar por
                    </label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="input-field w-full text-xs py-1.5"
                    >
                      {metrics.map((m) => {
                        const meta = currentSourceMeta.metrics.find((x) => x.key === m.key);
                        return (
                          <option key={m.key} value={m.key}>
                            {meta?.label || m.key}
                          </option>
                        );
                      })}
                      <option value="count">Registros</option>
                      <option value="label">Nombre (A–Z)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">
                      Dirección
                    </label>
                    <select
                      value={sortDir}
                      onChange={(e) => setSortDir(e.target.value as 'desc' | 'asc')}
                      className="input-field w-full text-xs py-1.5"
                    >
                      <option value="desc">Mayor a menor</option>
                      <option value="asc">Menor a mayor</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Filtros avanzados y rango de fechas */}
            {currentSourceMeta && (
              <div className="floating-container p-4 space-y-3">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Filter size={15} className="text-blue-500" />
                  4. Filtros y rango de fechas
                </h3>

                <div>
                  <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">
                    Período rápido
                  </label>
                  <select
                    value={dateRange}
                    onChange={(e) => {
                      setDateRange(e.target.value);
                      setDateFrom('');
                      setDateTo('');
                    }}
                    className="input-field w-full text-xs py-1.5"
                  >
                    <option value="7d">Últimos 7 días</option>
                    <option value="30d">Últimos 30 días</option>
                    <option value="90d">Últimos 90 días</option>
                    <option value="year">Último año</option>
                    <option value="all">Todo el histórico</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">
                      Desde ({currentSourceMeta.date_label})
                    </label>
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      className="input-field w-full text-xs py-1.5"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">
                      Hasta
                    </label>
                    <input
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                      className="input-field w-full text-xs py-1.5"
                    />
                  </div>
                </div>

                {/* Condiciones dinámicas */}
                <div className="space-y-2 pt-1 border-t border-slate-200/70 dark:border-slate-800">
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      value={newFilterField}
                      onChange={(e) => setNewFilterField(e.target.value)}
                      className="input-field text-xs py-1.5"
                    >
                      {currentSourceMeta.dimensions.map((d) => (
                        <option key={d.key} value={d.key}>
                          {d.label}
                        </option>
                      ))}
                      {currentSourceMeta.metrics
                        .filter((m) => m.key !== 'count')
                        .map((m) => (
                          <option key={m.key} value={m.key}>
                            {m.label}
                          </option>
                        ))}
                    </select>
                    <select
                      value={newFilterOp}
                      onChange={(e) => setNewFilterOp(e.target.value as BiFilterOp)}
                      className="input-field text-xs py-1.5"
                    >
                      <option value="contains">Contiene</option>
                      <option value="equals">Igual a</option>
                      <option value="neq">Diferente de</option>
                      <option value="gt">Mayor que (&gt;)</option>
                      <option value="gte">Mayor o igual (&ge;)</option>
                      <option value="lt">Menor que (&lt;)</option>
                      <option value="lte">Menor o igual (&le;)</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={newFilterValue}
                      onChange={(e) => setNewFilterValue(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddFilter()}
                      placeholder="Valor a filtrar (ej. Frenos, 50000...)"
                      className="input-field text-xs py-1.5 flex-1"
                    />
                    <button
                      type="button"
                      onClick={handleAddFilter}
                      className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  {filters.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {filters.map((f) => (
                        <span
                          key={f.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] bg-sky-500/15 text-sky-700 dark:text-sky-300 font-medium"
                        >
                          <strong>{f.field}</strong> {f.operator} "{f.value}"
                          <button
                            type="button"
                            onClick={() => setFilters((prev) => prev.filter((x) => x.id !== f.id))}
                            className="hover:text-rose-500 cursor-pointer"
                          >
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Columna derecha: KPIs + Switch vista + Gráfico con Cross-Filter + Tabla Resumen + Detalle */}
          <div className="xl:col-span-8 space-y-4 min-w-0">
            {/* Tarjetas KPI */}
            {result && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {result.kpis.slice(0, 4).map((k, idx) => (
                  <div key={k.key} className="floating-container p-4 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                        {k.label}
                      </span>
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: paletteColors[idx % paletteColors.length] }}
                      />
                    </div>
                    <p className="text-lg sm:text-xl font-extrabold font-mono-num text-slate-900 dark:text-white truncate">
                      {fmtCell(k.value, k.format)}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {k.key === 'records_count' ? result.source_label : k.agg_label}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Sub-tabs de visualización + Pill de Cross-Filter */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    ['both', 'Gráfico + Tabla'],
                    ['chart', 'Solo Gráfico'],
                    ['detail', `Detalle (${filteredDetailRows.length})`],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setExplorerView(k)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      explorerView === k
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'floating-card text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              {crossFilter && (
                <button
                  type="button"
                  onClick={() => setCrossFilter(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/40 cursor-pointer"
                >
                  Filtro cruzado: {crossFilter} <X size={13} />
                </button>
              )}
            </div>

            {/* Gráfico interactivo */}
            {explorerView !== 'detail' && (
              <div className="floating-container p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {reportTitle}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Haz clic en cualquier barra o segmento para aplicar filtro cruzado sobre el detalle.
                    </p>
                  </div>
                  {running && <Loader2 size={16} className="animate-spin text-blue-500" />}
                </div>

                {result ? (
                  <BiChartRenderer
                    result={result}
                    chartType={chartType}
                    palette={palette}
                    height={350}
                    opSettings={opSettings}
                    activeCrossFilter={crossFilter}
                    onSelectGroup={(lbl) =>
                      setCrossFilter((prev) => (prev === lbl ? null : lbl))
                    }
                  />
                ) : (
                  <div className="h-[320px] flex items-center justify-center text-xs text-slate-400">
                    <Loader2 size={18} className="animate-spin mr-2 text-blue-500" />
                    Cargando consulta en vivo...
                  </div>
                )}
              </div>
            )}

            {/* Tabla Resumen Agrupada / Pivot con barras % Part. */}
            {explorerView === 'both' && result && (
              <div className="floating-container p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Resumen agrupado por {currentGroupLabel} ({result.rows.length} grupos
                    {result.total_groups > result.rows.length ? ` de ${result.total_groups}` : ''})
                  </h3>
                  {hasPivot && (
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-semibold">
                      Tabla Pivot activa
                    </span>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 text-[11px]">
                      <tr>
                        <th className="text-left py-2.5 pr-3 font-semibold">{currentGroupLabel}</th>
                        <th className="text-right py-2.5 px-2.5 font-semibold">Reg.</th>
                        <th className="text-left py-2.5 px-3 font-semibold w-40">% Part.</th>
                        {hasPivot
                          ? result.pivot_columns.map((pc) => (
                              <th key={pc} className="text-right py-2.5 px-2.5 font-semibold">
                                {pc}
                              </th>
                            ))
                          : result.metrics.map((m) => (
                              <th key={m.key} className="text-right py-2.5 px-2.5 font-semibold">
                                {m.label}
                              </th>
                            ))}
                        {hasPivot && (
                          <th className="text-right py-2.5 pl-2.5 font-bold">Total</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
                      {result.rows.map((r) => {
                        const isPicked = crossFilter === r.label;
                        return (
                          <tr
                            key={r.label}
                            onClick={() =>
                              setCrossFilter((prev) => (prev === r.label ? null : r.label))
                            }
                            className={`cursor-pointer transition ${
                              isPicked
                                ? 'bg-blue-500/15'
                                : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                            }`}
                          >
                            <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">
                              {r.label}
                            </td>
                            <td className="py-2.5 px-2.5 text-right font-mono-num text-slate-500">
                              {r.count}
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-2 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                                  <div
                                    className="h-full rounded-full transition-all"
                                    style={{
                                      width: `${Math.min(100, Math.max(2, Number(r.share_pct || 0)))}%`,
                                      backgroundColor: paletteColors[0],
                                    }}
                                  />
                                </div>
                                <span className="font-mono-num text-[11px] text-slate-500 w-10 text-right">
                                  {r.share_pct}%
                                </span>
                              </div>
                            </td>
                            {hasPivot
                              ? result.pivot_columns.map((pc) => (
                                  <td
                                    key={pc}
                                    className="py-2.5 px-2.5 text-right font-mono-num text-slate-700 dark:text-slate-200"
                                  >
                                    {fmtCell(r.pivot?.[pc] ?? 0, result.metrics[0]?.format)}
                                  </td>
                                ))
                              : result.metrics.map((m) => (
                                  <td
                                    key={m.key}
                                    className="py-2.5 px-2.5 text-right font-mono-num font-semibold text-slate-900 dark:text-white"
                                  >
                                    {fmtCell(r[`m_${m.key}`], m.format)}
                                  </td>
                                ))}
                            {hasPivot && (
                              <td className="py-2.5 pl-2.5 text-right font-mono-num font-bold text-blue-600 dark:text-blue-400">
                                {fmtCell(r.value, result.metrics[0]?.format)}
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tabla de Detalle de Registros (siempre en vista 'both' o 'detail') */}
            {(explorerView === 'both' || explorerView === 'detail') && result && (
              <div className="floating-container p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      Detalle de registros
                      {crossFilter ? ` · ${crossFilter}` : ''}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Mostrando {Math.min(100, filteredDetailRows.length)} de {filteredDetailRows.length} registros.
                    </p>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={detailSearch}
                      onChange={(e) => setDetailSearch(e.target.value)}
                      placeholder="Buscar en detalle..."
                      className="input-field pl-8 py-1.5 text-xs w-full"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto max-h-[420px]">
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 bg-slate-100 dark:bg-slate-900 text-slate-500 text-[10.5px] uppercase">
                      <tr>
                        {result.detail_columns.map((c) => (
                          <th
                            key={c.key}
                            className={`px-3 py-2.5 font-semibold whitespace-nowrap ${
                              c.format === 'money' || c.format === 'number'
                                ? 'text-right'
                                : 'text-left'
                            }`}
                          >
                            {c.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
                      {filteredDetailRows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={result.detail_columns.length}
                            className="py-8 text-center text-slate-400"
                          >
                            No hay registros que coincidan con el filtro actual.
                          </td>
                        </tr>
                      ) : (
                        filteredDetailRows.slice(0, 100).map((dr, idx) => (
                          <tr
                            key={idx}
                            className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                          >
                            {result.detail_columns.map((c) => (
                              <td
                                key={c.key}
                                className={`px-3 py-2 whitespace-nowrap ${
                                  c.format === 'money' || c.format === 'number'
                                    ? 'text-right font-mono-num font-semibold'
                                    : 'text-left'
                                }`}
                              >
                                {fmtCell(dr[c.key], c.format)}
                              </td>
                            ))}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
