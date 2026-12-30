import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Copy,
  FileText,
  GripVertical,
  Hash,
  LayoutGrid,
  Loader2,
  RefreshCw,
  Search,
  Settings2,
  Table2,
  Trash2,
} from 'lucide-react';
import apiClient from '../api/client';
import { formatMoney, type OperationalSettings } from '../utils/formatting';
import BiChartRenderer from './BiChartRenderer';
import { SideDrawer } from './SideDrawer';
import {
  BI_PALETTES,
  getPaletteColors,
  type BiAggType,
  type BiCanvasWidget,
  type BiChartType,
  type BiQueryResult,
  type BiSourceMeta,
  type CanvasWidgetHeight,
  type CanvasWidgetSpan,
  type CanvasWidgetType,
} from '../utils/biTypes';

const SPAN_CLASS: Record<CanvasWidgetSpan, string> = {
  4: 'lg:col-span-4',
  6: 'lg:col-span-6',
  8: 'lg:col-span-8',
  12: 'lg:col-span-12',
};

const HEIGHT_PX: Record<CanvasWidgetHeight, number> = {
  sm: 230,
  md: 320,
  lg: 430,
};

const CHART_TYPE_OPTIONS: Array<{ key: BiChartType; label: string }> = [
  { key: 'bar', label: 'Barras' },
  { key: 'horizontal_bar', label: 'Horizontal' },
  { key: 'stacked_bar', label: 'Apiladas' },
  { key: 'line', label: 'Líneas' },
  { key: 'area', label: 'Área' },
  { key: 'composed', label: 'Combinado' },
  { key: 'donut', label: 'Dona' },
  { key: 'table', label: 'Tabla' },
];

interface Props {
  widgets: BiCanvasWidget[];
  onChangeWidgets: (next: BiCanvasWidget[]) => void;
  sources: BiSourceMeta[];
  opSettings?: OperationalSettings | null;
  widgetResults: Record<string, BiQueryResult>;
  onUpdateWidgetResult: (widgetId: string, result: BiQueryResult) => void;
}

export default function BiVisualCanvas({
  widgets,
  onChangeWidgets,
  sources,
  opSettings,
  widgetResults,
  onUpdateWidgetResult,
}: Props) {
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [editingWidgetId, setEditingWidgetId] = useState<string | null>(null);
  const [detailSearchMap, setDetailSearchMap] = useState<Record<string, string>>({});

  const runWidgetQuery = async (w: BiCanvasWidget) => {
    if (w.type === 'note') return;
    setLoadingMap((prev) => ({ ...prev, [w.id]: true }));
    try {
      const { data } = await apiClient.post('/reports-bi/run', {
        data_source: w.data_source,
        group_by: w.group_by,
        pivot_by: w.pivot_by || null,
        metrics: w.metrics.map((m) => ({ key: m.key, agg: m.agg })),
        chart_type: w.chart_type,
        date_range: w.date_range,
        date_from: w.date_from || null,
        date_to: w.date_to || null,
        top_n: w.top_n || 10,
        sort_by: w.sort_by || null,
        sort_dir: w.sort_dir || 'desc',
        filters: (w.filters || []).map((f) => ({
          field: f.field,
          operator: f.operator,
          value: f.value,
        })),
      });
      onUpdateWidgetResult(w.id, data);
    } catch {
      // silencioso por widget
    } finally {
      setLoadingMap((prev) => ({ ...prev, [w.id]: false }));
    }
  };

  // Cargar datos para cualquier widget que aún no tenga resultado
  useEffect(() => {
    for (const w of widgets) {
      if (w.type !== 'note' && !widgetResults[w.id] && !loadingMap[w.id]) {
        runWidgetQuery(w);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [widgets]);

  const refreshAllWidgets = () => {
    for (const w of widgets) {
      if (w.type !== 'note') runWidgetQuery(w);
    }
  };

  const addWidget = (type: CanvasWidgetType) => {
    const defaultSource = sources[0] || {
      key: 'sales',
      dimensions: [{ key: 'category', label: 'Categoría' }],
      metrics: [{ key: 'total', label: 'Total', default_agg: 'sum' as BiAggType, format: 'money' as const }],
    };
    const id = `w_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const titles: Record<CanvasWidgetType, string> = {
      kpi: 'Indicadores Clave (KPI)',
      chart: 'Nuevo Gráfico BI',
      summary_table: 'Tabla Resumen Agrupada',
      detail_table: 'Registros Detallados',
      note: 'Conclusiones y Notas Ejecutivas',
    };
    const newW: BiCanvasWidget = {
      id,
      type,
      title: titles[type],
      span: type === 'kpi' || type === 'detail_table' || type === 'note' ? 12 : 6,
      height: type === 'kpi' || type === 'note' ? 'sm' : 'md',
      data_source: defaultSource.key,
      group_by: defaultSource.dimensions[0]?.key || 'category',
      metrics: [
        {
          key: defaultSource.metrics[0]?.key || 'total',
          agg: defaultSource.metrics[0]?.default_agg || 'sum',
        },
      ],
      chart_type: type === 'chart' ? 'bar' : 'table',
      palette: 'corporate_blue',
      date_range: '30d',
      top_n: 8,
      note_text:
        type === 'note'
          ? 'Escribe aquí tus observaciones clave, hallazgos o recomendaciones ejecutivas para este reporte.'
          : undefined,
    };
    onChangeWidgets([...widgets, newW]);
    if (type !== 'note') {
      window.setTimeout(() => runWidgetQuery(newW), 60);
    }
    setEditingWidgetId(id);
  };

  const updateWidget = (id: string, patch: Partial<BiCanvasWidget>, rerun = false) => {
    const next = widgets.map((w) => (w.id === id ? { ...w, ...patch } : w));
    onChangeWidgets(next);
    if (rerun) {
      const updated = next.find((w) => w.id === id);
      if (updated) runWidgetQuery(updated);
    }
  };

  const duplicateWidget = (w: BiCanvasWidget) => {
    const copy: BiCanvasWidget = {
      ...w,
      id: `w_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: `${w.title} (Copia)`,
      metrics: w.metrics.map((m) => ({ ...m })),
    };
    const idx = widgets.findIndex((x) => x.id === w.id);
    const next = [...widgets];
    next.splice(idx + 1, 0, copy);
    onChangeWidgets(next);
    if (copy.type !== 'note') {
      window.setTimeout(() => runWidgetQuery(copy), 60);
    }
  };

  const deleteWidget = (id: string) => {
    if (editingWidgetId === id) setEditingWidgetId(null);
    onChangeWidgets(widgets.filter((w) => w.id !== id));
  };

  const moveWidgetByOffset = (id: string, delta: -1 | 1) => {
    const idx = widgets.findIndex((w) => w.id === id);
    const target = idx + delta;
    if (idx < 0 || target < 0 || target >= widgets.length) return;
    const next = [...widgets];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    onChangeWidgets(next);
  };

  const handleDropOnWidget = (targetId: string) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }
    const fromIdx = widgets.findIndex((w) => w.id === draggedId);
    const toIdx = widgets.findIndex((w) => w.id === targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const next = [...widgets];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    onChangeWidgets(next);
    setDraggedId(null);
    setDragOverId(null);
  };

  const fmtCell = (val: any, fmt?: string) => {
    if (val === null || val === undefined || val === '') return '—';
    const num = Number(val);
    if (fmt === 'money' && !Number.isNaN(num)) return formatMoney(num, opSettings);
    if (fmt === 'percent' && !Number.isNaN(num)) return `${num.toFixed(1)}%`;
    if (fmt === 'number' && !Number.isNaN(num)) return num.toLocaleString('es-CO');
    return String(val);
  };

  const editingWidget = widgets.find((w) => w.id === editingWidgetId) || null;
  const editingSourceMeta =
    sources.find((s) => s.key === editingWidget?.data_source) || sources[0] || null;

  return (
    <div className="space-y-4">
      {/* Barra de herramientas del Lienzo Visual (Agregar bloques + Refrescar) */}
      <div className="floating-card p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1 flex items-center gap-1.5">
            <LayoutGrid size={14} className="text-sky-500" />
            Agregar bloque:
          </span>
          <button
            type="button"
            onClick={() => addWidget('kpi')}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-300 hover:bg-sky-500/20 flex items-center gap-1.5 cursor-pointer transition"
          >
            <Hash size={13} /> + Tarjetas KPI
          </button>
          <button
            type="button"
            onClick={() => addWidget('chart')}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-indigo-500/35 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20 flex items-center gap-1.5 cursor-pointer transition"
          >
            <BarChart3 size={13} /> + Gráfico
          </button>
          <button
            type="button"
            onClick={() => addWidget('summary_table')}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 flex items-center gap-1.5 cursor-pointer transition"
          >
            <Table2 size={13} /> + Tabla Resumen
          </button>
          <button
            type="button"
            onClick={() => addWidget('detail_table')}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 flex items-center gap-1.5 cursor-pointer transition"
          >
            <Table2 size={13} /> + Tabla Detalle
          </button>
          <button
            type="button"
            onClick={() => addWidget('note')}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer transition"
          >
            <FileText size={13} /> + Nota Ejecutiva
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400 hidden xl:inline">
            Arrastra desde ⠿ para mover bloques · Cambia ancho (1/3, 1/2, 2/3, Full) en cada tarjeta
          </span>
          <button
            type="button"
            onClick={refreshAllWidgets}
            className="btn-secondary text-xs py-1.5 px-3"
          >
            <RefreshCw size={13} /> Actualizar todo
          </button>
        </div>
      </div>

      {/* Lienzo 12 columnas Drag & Drop */}
      {widgets.length === 0 ? (
        <div className="floating-container p-12 text-center space-y-3 border-2 border-dashed border-slate-300 dark:border-slate-700">
          <LayoutGrid size={32} className="mx-auto text-sky-500" />
          <h3 className="text-base font-bold">Tu lienzo visual está vacío</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Agrega bloques de KPI, Gráficos, Tablas o Notas arriba y arrástralos libremente para armar el reporte exacto que quieres ver y exportar.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {widgets.map((w, idx) => {
            const res = widgetResults[w.id];
            const isLoading = Boolean(loadingMap[w.id]);
            const isDragging = draggedId === w.id;
            const isDragOver = dragOverId === w.id && draggedId !== w.id;
            const colors = getPaletteColors(w.palette);

            return (
              <div
                key={w.id}
                draggable
                onDragStart={(e) => {
                  setDraggedId(w.id);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverId !== w.id) setDragOverId(w.id);
                }}
                onDragLeave={() => {
                  if (dragOverId === w.id) setDragOverId(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  handleDropOnWidget(w.id);
                }}
                onDragEnd={() => {
                  setDraggedId(null);
                  setDragOverId(null);
                }}
                className={`col-span-1 ${SPAN_CLASS[w.span]} floating-container overflow-hidden flex flex-col transition-all ${
                  isDragging ? 'opacity-45 scale-[0.98]' : ''
                } ${
                  isDragOver
                    ? 'ring-2 ring-sky-500 border-sky-500 shadow-lg shadow-sky-500/15'
                    : ''
                }`}
              >
                {/* Barra superior del bloque (Drag handle + Título + Ancho + Acciones) */}
                <div className="px-3.5 py-2.5 border-b border-slate-200/70 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 flex-1 cursor-grab active:cursor-grabbing">
                    <GripVertical size={15} className="text-slate-400 shrink-0" />
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-[13px] font-bold text-slate-900 dark:text-white truncate">
                        {w.title}
                      </h4>
                      {w.type !== 'note' && res && (
                        <p className="text-[10px] text-slate-500 truncate">
                          {res.source_label} · {res.total_count} reg. · {res.elapsed_ms} ms
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Controles rápidos de tamaño y orden */}
                  <div className="flex items-center gap-1 shrink-0">
                    <div className="hidden sm:flex items-center rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-[10px] font-semibold">
                      {(
                        [
                          [4, '1/3'],
                          [6, '1/2'],
                          [8, '2/3'],
                          [12, 'Full'],
                        ] as const
                      ).map(([sp, lbl]) => (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => updateWidget(w.id, { span: sp })}
                          title={`Ancho ${lbl}`}
                          className={`px-1.5 py-1 transition cursor-pointer ${
                            w.span === sp
                              ? 'bg-sky-600 text-white'
                              : 'text-slate-500 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveWidgetByOffset(w.id, -1)}
                      title="Mover atrás"
                      className="p-1 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800 text-slate-500 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowLeft size={13} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === widgets.length - 1}
                      onClick={() => moveWidgetByOffset(w.id, 1)}
                      title="Mover adelante"
                      className="p-1 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800 text-slate-500 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowRight size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingWidgetId(w.id)}
                      title="Configurar este bloque"
                      className="p-1.5 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 hover:bg-sky-500/20 cursor-pointer"
                    >
                      <Settings2 size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateWidget(w)}
                      title="Duplicar bloque"
                      className="p-1.5 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                    >
                      <Copy size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteWidget(w.id)}
                      title="Quitar bloque"
                      className="p-1.5 rounded-lg hover:bg-rose-500/15 text-rose-500 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Cuerpo del bloque */}
                <div className="p-4 flex-1">
                  {w.type === 'note' ? (
                    <textarea
                      value={w.note_text || ''}
                      onChange={(e) => updateWidget(w.id, { note_text: e.target.value })}
                      rows={3}
                      placeholder="Escribe conclusiones, comentarios o contexto ejecutivo..."
                      className="w-full text-xs sm:text-sm bg-transparent border border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-3 outline-none focus:border-sky-500 resize-y text-slate-700 dark:text-slate-200"
                    />
                  ) : isLoading && !res ? (
                    <div
                      style={{ height: HEIGHT_PX[w.height] }}
                      className="flex items-center justify-center gap-2 text-xs text-slate-400"
                    >
                      <Loader2 size={16} className="animate-spin text-sky-500" />
                      Consultando PostgreSQL en vivo...
                    </div>
                  ) : !res ? (
                    <div className="py-10 text-center text-xs text-slate-400">
                      Sin datos cargados todavía.
                    </div>
                  ) : w.type === 'kpi' ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {res.kpis.slice(0, 4).map((k, ki) => (
                        <div
                          key={k.key}
                          className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                              {k.label}
                            </span>
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: colors[ki % colors.length] }}
                            />
                          </div>
                          <p className="text-lg sm:text-xl font-bold font-mono-num text-slate-900 dark:text-white truncate">
                            {fmtCell(k.value, k.format)}
                          </p>
                          <p className="text-[10.5px] text-slate-400">
                            {k.key === 'records_count' ? res.source_label : k.agg_label}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : w.type === 'chart' ? (
                    <BiChartRenderer
                      result={res}
                      chartType={w.chart_type}
                      palette={w.palette}
                      height={HEIGHT_PX[w.height]}
                      opSettings={opSettings}
                    />
                  ) : w.type === 'summary_table' ? (
                    <BiChartRenderer
                      result={res}
                      chartType="table"
                      palette={w.palette}
                      height={HEIGHT_PX[w.height]}
                      opSettings={opSettings}
                    />
                  ) : (
                    // detail_table
                    <div className="space-y-2.5">
                      <div className="relative max-w-xs">
                        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={detailSearchMap[w.id] || ''}
                          onChange={(e) =>
                            setDetailSearchMap((prev) => ({ ...prev, [w.id]: e.target.value }))
                          }
                          placeholder="Buscar en detalle..."
                          className="input-field pl-8 py-1.5 text-xs w-full"
                        />
                      </div>
                      <div style={{ maxHeight: HEIGHT_PX[w.height] }} className="overflow-auto">
                        <table className="w-full text-xs">
                          <thead className="sticky top-0 bg-slate-100 dark:bg-slate-900 text-slate-500 text-[10.5px] uppercase">
                            <tr>
                              {res.detail_columns.map((c) => (
                                <th
                                  key={c.key}
                                  className={`px-2.5 py-2 font-semibold ${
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
                            {res.detail_rows
                              .filter((dr) => {
                                const q = (detailSearchMap[w.id] || '').trim().toLowerCase();
                                if (!q) return true;
                                return Object.values(dr).some((v) =>
                                  String(v ?? '').toLowerCase().includes(q)
                                );
                              })
                              .slice(0, 80)
                              .map((dr, ri) => (
                                <tr key={ri} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                                  {res.detail_columns.map((c) => (
                                    <td
                                      key={c.key}
                                      className={`px-2.5 py-1.5 whitespace-nowrap ${
                                        c.format === 'money' || c.format === 'number'
                                          ? 'text-right font-mono-num font-medium'
                                          : 'text-left'
                                      }`}
                                    >
                                      {fmtCell(dr[c.key], c.format)}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Drawer de edición de bloque seleccionado */}
      <SideDrawer
        open={Boolean(editingWidget)}
        onClose={() => setEditingWidgetId(null)}
        title="Configurar Bloque Visual"
        subtitle="Personaliza la fuente de datos, gráfico, paleta, métricas y tamaño de este bloque."
        size="md"
      >
        {editingWidget && (
          <div className="space-y-4 text-xs">
            <div>
              <label className="label-field">Título del bloque</label>
              <input
                type="text"
                value={editingWidget.title}
                onChange={(e) => updateWidget(editingWidget.id, { title: e.target.value })}
                className="input-field w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-field">Ancho en el tablero</label>
                <select
                  value={editingWidget.span}
                  onChange={(e) =>
                    updateWidget(editingWidget.id, {
                      span: Number(e.target.value) as CanvasWidgetSpan,
                    })
                  }
                  className="input-field w-full"
                >
                  <option value={4}>1/3 de ancho</option>
                  <option value={6}>Mitad (1/2)</option>
                  <option value={8}>Dos tercios (2/3)</option>
                  <option value={12}>Ancho completo</option>
                </select>
              </div>
              <div>
                <label className="label-field">Alto del bloque</label>
                <select
                  value={editingWidget.height}
                  onChange={(e) =>
                    updateWidget(editingWidget.id, {
                      height: e.target.value as CanvasWidgetHeight,
                    })
                  }
                  className="input-field w-full"
                >
                  <option value="sm">Compacto (S)</option>
                  <option value="md">Estándar (M)</option>
                  <option value="lg">Amplio (L)</option>
                </select>
              </div>
            </div>

            {editingWidget.type === 'note' ? (
              <div>
                <label className="label-field">Contenido de la nota ejecutiva</label>
                <textarea
                  rows={5}
                  value={editingWidget.note_text || ''}
                  onChange={(e) => updateWidget(editingWidget.id, { note_text: e.target.value })}
                  className="input-field w-full"
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="label-field">Fuente de datos (PostgreSQL)</label>
                  <select
                    value={editingWidget.data_source}
                    onChange={(e) => {
                      const nextSrc = sources.find((s) => s.key === e.target.value);
                      updateWidget(
                        editingWidget.id,
                        {
                          data_source: e.target.value,
                          group_by: nextSrc?.dimensions[0]?.key || 'category',
                          pivot_by: '',
                          metrics: nextSrc?.metrics[0]
                            ? [{ key: nextSrc.metrics[0].key, agg: nextSrc.metrics[0].default_agg }]
                            : [{ key: 'total', agg: 'sum' }],
                        },
                        true
                      );
                    }}
                    className="input-field w-full"
                  >
                    {sources.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                {editingWidget.type === 'chart' && (
                  <div>
                    <label className="label-field">Tipo de gráfico</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {CHART_TYPE_OPTIONS.map((ct) => (
                        <button
                          key={ct.key}
                          type="button"
                          onClick={() => updateWidget(editingWidget.id, { chart_type: ct.key })}
                          className={`py-2 px-2 rounded-xl border text-[11px] font-semibold transition cursor-pointer ${
                            editingWidget.chart_type === ct.key
                              ? 'bg-sky-600 text-white border-sky-600'
                              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          {ct.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-field">Paleta de color</label>
                    <select
                      value={editingWidget.palette}
                      onChange={(e) => updateWidget(editingWidget.id, { palette: e.target.value })}
                      className="input-field w-full"
                    >
                      {BI_PALETTES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label-field">Período de tiempo</label>
                    <select
                      value={editingWidget.date_range}
                      onChange={(e) =>
                        updateWidget(editingWidget.id, { date_range: e.target.value }, true)
                      }
                      className="input-field w-full"
                    >
                      <option value="7d">Últimos 7 días</option>
                      <option value="30d">Últimos 30 días</option>
                      <option value="90d">Últimos 90 días</option>
                      <option value="year">Último año</option>
                      <option value="all">Todo el histórico</option>
                    </select>
                  </div>
                </div>

                {editingSourceMeta && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="label-field">Agrupar por (Eje X)</label>
                        <select
                          value={editingWidget.group_by}
                          onChange={(e) =>
                            updateWidget(editingWidget.id, { group_by: e.target.value }, true)
                          }
                          className="input-field w-full"
                        >
                          {editingSourceMeta.dimensions.map((d) => (
                            <option key={d.key} value={d.key}>
                              {d.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="label-field">Desglose / Pivot</label>
                        <select
                          value={editingWidget.pivot_by || ''}
                          onChange={(e) =>
                            updateWidget(editingWidget.id, { pivot_by: e.target.value }, true)
                          }
                          className="input-field w-full"
                        >
                          <option value="">Sin desglose cruzado</option>
                          {editingSourceMeta.dimensions
                            .filter((d) => d.key !== editingWidget.group_by)
                            .map((d) => (
                              <option key={d.key} value={d.key}>
                                {d.label}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="label-field">Métricas a calcular (hasta 4)</label>
                      <div className="flex flex-wrap gap-1.5">
                        {editingSourceMeta.metrics.map((m) => {
                          const exists = editingWidget.metrics.some((x) => x.key === m.key);
                          return (
                            <button
                              key={m.key}
                              type="button"
                              onClick={() => {
                                let nextMetrics = [...editingWidget.metrics];
                                if (exists) {
                                  if (nextMetrics.length <= 1) return;
                                  nextMetrics = nextMetrics.filter((x) => x.key !== m.key);
                                } else {
                                  if (nextMetrics.length >= 4) return;
                                  nextMetrics.push({ key: m.key, agg: m.default_agg });
                                }
                                updateWidget(editingWidget.id, { metrics: nextMetrics }, true);
                              }}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition cursor-pointer ${
                                exists
                                  ? 'bg-sky-500/15 border-sky-500 text-sky-700 dark:text-sky-300'
                                  : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:border-slate-400'
                              }`}
                            >
                              {exists ? '✓ ' : '+ '}
                              {m.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="label-field">Top categorías</label>
                      <select
                        value={editingWidget.top_n}
                        onChange={(e) =>
                          updateWidget(editingWidget.id, { top_n: Number(e.target.value) }, true)
                        }
                        className="input-field w-full"
                      >
                        <option value={5}>Top 5</option>
                        <option value={8}>Top 8</option>
                        <option value={10}>Top 10</option>
                        <option value={20}>Top 20</option>
                        <option value={0}>Todas</option>
                      </select>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        )}
      </SideDrawer>
    </div>
  );
}
