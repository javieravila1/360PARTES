export type BiChartType =
  | 'bar'
  | 'horizontal_bar'
  | 'stacked_bar'
  | 'line'
  | 'area'
  | 'composed'
  | 'donut'
  | 'table';

export type BiAggType = 'sum' | 'avg' | 'count' | 'min' | 'max';

export type BiFilterOp = 'contains' | 'equals' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte';

export interface BiMetricSpec {
  key: string;
  agg: BiAggType;
  label?: string;
  format?: 'money' | 'number' | 'percent';
}

export interface BiFilterCondition {
  id: string;
  field: string;
  operator: BiFilterOp;
  value: string;
}

export interface BiSourceMeta {
  key: string;
  label: string;
  description: string;
  date_label: string;
  dimensions: Array<{ key: string; label: string }>;
  metrics: Array<{
    key: string;
    label: string;
    default_agg: BiAggType;
    format: 'money' | 'number' | 'percent';
  }>;
  detail_columns: Array<{
    key: string;
    label: string;
    format: 'text' | 'money' | 'number';
  }>;
}

export interface BiKpiItem {
  key: string;
  label: string;
  agg_label: string;
  value: number;
  format: 'money' | 'number' | 'percent';
}

export interface BiQueryResult {
  data_source: string;
  source_label: string;
  group_by: string;
  metric: string;
  chart_type: string;
  date_range: string;
  elapsed_ms: number;
  total_groups: number;
  total_value: number;
  total_count: number;
  kpis: BiKpiItem[];
  metrics: Array<{
    key: string;
    label: string;
    agg: BiAggType;
    format: 'money' | 'number' | 'percent';
  }>;
  pivot_by?: string | null;
  pivot_columns: string[];
  rows: Array<Record<string, any>>;
  detail_columns: Array<{ key: string; label: string; format: 'text' | 'money' | 'number' }>;
  detail_rows: Array<Record<string, any>>;
  sha256_fingerprint: string;
}

export interface BiPaletteDef {
  id: string;
  label: string;
  colors: string[];
}

export const BI_PALETTES: BiPaletteDef[] = [
  {
    id: 'corporate_blue',
    label: 'Corporativo Azul',
    colors: ['#2563EB', '#06B6D4', '#4F46E5', '#0EA5E9', '#6366F1', '#14B8A6', '#3B82F6', '#8B5CF6'],
  },
  {
    id: 'fintech_emerald',
    label: 'Esmeralda Fintech',
    colors: ['#059669', '#0EA5E9', '#10B981', '#14B8A6', '#2563EB', '#34D399', '#0284C7', '#6EE7B7'],
  },
  {
    id: 'obsidian_amber',
    label: 'Ejecutivo Ámbar',
    colors: ['#D97706', '#2563EB', '#F59E0B', '#0F766E', '#EA580C', '#6366F1', '#10B981', '#EC4899'],
  },
  {
    id: 'royal_violet',
    label: 'Violeta Analítico',
    colors: ['#7C3AED', '#EC4899', '#3B82F6', '#A855F7', '#06B6D4', '#F43F5E', '#6366F1', '#14B8A6'],
  },
  {
    id: 'coral_sunset',
    label: 'Atardecer Coral',
    colors: ['#E11D48', '#F97316', '#8B5CF6', '#F59E0B', '#06B6D4', '#EC4899', '#10B981', '#3B82F6'],
  },
];

export function getPaletteColors(paletteId: string): string[] {
  return (BI_PALETTES.find((p) => p.id === paletteId) || BI_PALETTES[0]).colors;
}

export type CanvasWidgetType = 'kpi' | 'chart' | 'summary_table' | 'detail_table' | 'note';
export type CanvasWidgetSpan = 4 | 6 | 8 | 12;
export type CanvasWidgetHeight = 'sm' | 'md' | 'lg';

export interface BiCanvasWidget {
  id: string;
  type: CanvasWidgetType;
  title: string;
  span: CanvasWidgetSpan;
  height: CanvasWidgetHeight;
  // Query configuration (for kpi, chart, summary_table, detail_table)
  data_source: string;
  group_by: string;
  pivot_by?: string;
  metrics: BiMetricSpec[];
  chart_type: BiChartType;
  palette: string;
  date_range: string;
  date_from?: string;
  date_to?: string;
  top_n: number;
  sort_by?: string;
  sort_dir?: 'desc' | 'asc';
  filters?: BiFilterCondition[];
  // For note block
  note_text?: string;
  note_accent?: string;
}

export interface SavedBiReportRecord {
  id: string;
  name: string;
  description?: string | null;
  data_source: string;
  group_by: string;
  metric: string;
  chart_type: string;
  date_range: string;
  config?: {
    mode?: 'explorer' | 'canvas';
    metrics?: BiMetricSpec[];
    pivot_by?: string;
    palette?: string;
    top_n?: number;
    sort_by?: string;
    sort_dir?: 'desc' | 'asc';
    date_from?: string;
    date_to?: string;
    filters?: BiFilterCondition[];
    canvas_widgets?: BiCanvasWidget[];
  };
  created_at?: string | null;
}

export interface BuiltInBiTemplate {
  id: string;
  name: string;
  mode: 'explorer' | 'canvas';
  data_source: string;
  group_by: string;
  pivot_by?: string;
  metrics: BiMetricSpec[];
  chart_type: BiChartType;
  palette: string;
  date_range: string;
  top_n: number;
  canvas_widgets?: BiCanvasWidget[];
}

export const BUILTIN_BI_TEMPLATES: BuiltInBiTemplate[] = [
  {
    id: 'tpl_sales_category_profit',
    name: 'Ventas vs. Utilidad por Categoría',
    mode: 'explorer',
    data_source: 'sales',
    group_by: 'category',
    metrics: [
      { key: 'total', agg: 'sum' },
      { key: 'profit', agg: 'sum' },
    ],
    chart_type: 'bar',
    palette: 'corporate_blue',
    date_range: '30d',
    top_n: 10,
  },
  {
    id: 'tpl_sales_monthly_trend',
    name: 'Evolución Mensual de Ventas y Descuentos',
    mode: 'explorer',
    data_source: 'sales',
    group_by: 'month',
    metrics: [
      { key: 'total', agg: 'sum' },
      { key: 'discount', agg: 'sum' },
    ],
    chart_type: 'composed',
    palette: 'fintech_emerald',
    date_range: 'year',
    top_n: 12,
  },
  {
    id: 'tpl_inventory_brand_value',
    name: 'Valoración de Inventario por Marca (Venta vs. Costo)',
    mode: 'explorer',
    data_source: 'products',
    group_by: 'brand',
    metrics: [
      { key: 'stock_value', agg: 'sum' },
      { key: 'cost_value', agg: 'sum' },
    ],
    chart_type: 'horizontal_bar',
    palette: 'obsidian_amber',
    date_range: 'all',
    top_n: 10,
  },
  {
    id: 'tpl_debts_portfolio',
    name: 'Cartera y Créditos (Saldo Pendiente vs. Abonado)',
    mode: 'explorer',
    data_source: 'debts',
    group_by: 'debt_type',
    metrics: [
      { key: 'balance', agg: 'sum' },
      { key: 'paid_amount', agg: 'sum' },
    ],
    chart_type: 'stacked_bar',
    palette: 'royal_violet',
    date_range: 'all',
    top_n: 10,
  },
  {
    id: 'tpl_executive_board',
    name: 'Tablero Ejecutivo Completo (Lienzo Multi-Gráfico)',
    mode: 'canvas',
    data_source: 'sales',
    group_by: 'category',
    metrics: [{ key: 'total', agg: 'sum' }],
    chart_type: 'bar',
    palette: 'corporate_blue',
    date_range: '30d',
    top_n: 10,
    canvas_widgets: [
      {
        id: 'w_kpi_sales',
        type: 'kpi',
        title: 'Indicadores Clave de Ventas (30 días)',
        span: 12,
        height: 'sm',
        data_source: 'sales',
        group_by: 'category',
        metrics: [
          { key: 'total', agg: 'sum' },
          { key: 'profit', agg: 'sum' },
          { key: 'discount', agg: 'sum' },
        ],
        chart_type: 'bar',
        palette: 'corporate_blue',
        date_range: '30d',
        top_n: 10,
      },
      {
        id: 'w_bar_cat',
        type: 'chart',
        title: 'Ventas vs. Utilidad por Categoría',
        span: 8,
        height: 'md',
        data_source: 'sales',
        group_by: 'category',
        metrics: [
          { key: 'total', agg: 'sum' },
          { key: 'profit', agg: 'sum' },
        ],
        chart_type: 'bar',
        palette: 'corporate_blue',
        date_range: '30d',
        top_n: 8,
      },
      {
        id: 'w_donut_pay',
        type: 'chart',
        title: 'Mix por Método de Pago',
        span: 4,
        height: 'md',
        data_source: 'sales',
        group_by: 'payment_method',
        metrics: [{ key: 'total', agg: 'sum' }],
        chart_type: 'donut',
        palette: 'fintech_emerald',
        date_range: '30d',
        top_n: 6,
      },
      {
        id: 'w_area_expenses',
        type: 'chart',
        title: 'Gastos Operativos por Categoría',
        span: 6,
        height: 'md',
        data_source: 'expenses',
        group_by: 'category',
        metrics: [{ key: 'amount', agg: 'sum' }],
        chart_type: 'horizontal_bar',
        palette: 'coral_sunset',
        date_range: '30d',
        top_n: 8,
      },
      {
        id: 'w_table_inv',
        type: 'summary_table',
        title: 'Top Categorías en Inventario',
        span: 6,
        height: 'md',
        data_source: 'products',
        group_by: 'category',
        metrics: [
          { key: 'stock_value', agg: 'sum' },
          { key: 'current_stock', agg: 'sum' },
        ],
        chart_type: 'table',
        palette: 'obsidian_amber',
        date_range: 'all',
        top_n: 8,
      },
    ],
  },
];
