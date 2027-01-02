import { useMemo, useState } from 'react';
import { useI18nStore } from '../i18n/translations';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

/* ============================================================================
 * 1. AGENTIX SPARKLINE KPI CARD (Mini Line / Mini Bars / Hero Accent Dot Grid)
 * ============================================================================ */
export interface SparklineKpiProps {
  title: string;
  value: string;
  subtitle?: string;
  delta?: string;
  positive?: boolean;
  data: number[];
  variant?: 'line' | 'bars' | 'hero';
  accentColor?: string;
  icon?: React.ReactNode;
}

export function SparklineKpiCard({
  title,
  value,
  subtitle,
  delta,
  positive = true,
  data,
  variant = 'line',
  accentColor = '#10B981',
  icon,
}: SparklineKpiProps) {
  const chartData = useMemo(() => {
    const safe = data.length >= 2 ? data : [12, 18, 15, 24, 21, 30, 28, 36];
    return safe.map((v, i) => ({ i, v: Math.max(0, Number(v) || 0) }));
  }, [data]);

  const isHero = variant === 'hero';
  const gradId = useMemo(() => `spark_${Math.random().toString(36).slice(2, 8)}`, []);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-4 transition-all duration-200 ${
        isHero
          ? 'border-emerald-400/50 bg-gradient-to-br from-emerald-500 via-emerald-500 to-teal-600 text-slate-950 shadow-lg shadow-emerald-500/20'
          : 'floating-card hover:border-sky-500/40'
      }`}
    >
      {/* Dot-matrix decorativo estilo Agentix en la tarjeta Hero */}
      {isHero && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-3 grid grid-cols-4 gap-1 opacity-35"
        >
          {Array.from({ length: 16 }).map((_, idx) => (
            <span
              key={idx}
              className="w-1.5 h-1.5 rounded-[2px] bg-slate-950"
              style={{ opacity: idx % 3 === 0 ? 0.9 : 0.45 }}
            />
          ))}
        </div>
      )}

      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p
            className={`text-[11px] font-semibold uppercase tracking-wider truncate ${
              isHero ? 'text-slate-950/75' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {title}
          </p>
          <p
            className={`mt-1 text-xl sm:text-2xl font-extrabold font-mono-num tracking-tight truncate ${
              isHero ? 'text-slate-950' : 'text-slate-900 dark:text-white'
            }`}
          >
            {value}
          </p>
        </div>
        {icon && !isHero && (
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${accentColor}1C`, color: accentColor }}
          >
            {icon}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0 space-y-1">
          {delta && (
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-bold font-mono-num ${
                isHero
                  ? 'bg-slate-950/15 text-slate-950'
                  : positive
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
              }`}
            >
              {delta}
            </span>
          )}
          {subtitle && (
            <p
              className={`text-[11px] truncate ${
                isHero ? 'text-slate-950/75 font-medium' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>

        {/* Mini Sparkline embebido */}
        {!isHero && (
          <div className="w-24 h-10 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              {variant === 'bars' ? (
                <BarChart data={chartData} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
                  <Bar dataKey="v" radius={[3, 3, 0, 0]} maxBarSize={7}>
                    {chartData.map((_, i) => (
                      <Cell
                        key={i}
                        fill={accentColor}
                        fillOpacity={i === chartData.length - 1 ? 1 : 0.35 + (i / chartData.length) * 0.45}
                      />
                    ))}
                  </Bar>
                </BarChart>
              ) : (
                <AreaChart data={chartData} margin={{ top: 2, right: 1, bottom: 0, left: 1 }}>
                  <defs>
                    <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={accentColor} stopOpacity={0.38} />
                      <stop offset="100%" stopColor={accentColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="v"
                    stroke={accentColor}
                    strokeWidth={2}
                    fill={`url(#${gradId})`}
                    dot={false}
                    isAnimationActive={false}
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. AGENTIX SEGMENTED RADIAL GAUGE (Anillo segmentado 36 ticks estilo "59% Used")
 * ============================================================================ */
export function SegmentedRadialGauge({
  title,
  subtitle,
  percentage,
  centerLabel,
  accentColor = '#10B981',
  rows,
}: {
  title: string;
  subtitle?: string;
  percentage: number;
  centerLabel: string;
  accentColor?: string;
  rows: Array<{ label: string; value: string; dotColor?: string }>;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const totalTicks = 36;
  const activeTicks = Math.round((clamped / 100) * totalTicks);

  return (
    <div className="floating-container p-5 flex flex-col justify-between gap-4">
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
        {subtitle && <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
            {Array.from({ length: totalTicks }).map((_, i) => {
              const angle = (i / totalTicks) * 360;
              const isLit = i < activeTicks;
              return (
                <line
                  key={i}
                  x1="60"
                  y1="10"
                  x2="60"
                  y2="21"
                  stroke={isLit ? accentColor : 'currentColor'}
                  strokeWidth="3"
                  strokeLinecap="round"
                  className={isLit ? '' : 'text-slate-200 dark:text-slate-800'}
                  transform={`rotate(${angle} 60 60)`}
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-2xl font-extrabold font-mono-num text-slate-900 dark:text-white leading-none">
              {clamped}%
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-1">
              {centerLabel}
            </span>
          </div>
        </div>

        <div className="flex-1 w-full space-y-2.5">
          {rows.map((r) => (
            <div
              key={r.label}
              className="flex items-center justify-between gap-3 text-xs border-b border-slate-200/60 dark:border-slate-800 pb-2 last:border-0 last:pb-0"
            >
              <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400 truncate">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: r.dotColor || accentColor }}
                />
                {r.label}
              </span>
              <span className="font-mono-num font-bold text-slate-900 dark:text-white whitespace-nowrap">
                {r.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. CHART UI #3: DONUT CON MÉTRICA CENTRAL Y DESGLOSE LATERAL
 * ============================================================================ */
export function CenteredDonutCard({
  title,
  subtitle,
  centerValue,
  centerSublabel,
  items,
  formatValue,
}: {
  title: string;
  subtitle?: string;
  centerValue: string;
  centerSublabel: string;
  items: Array<{ name: string; value: number; color: string }>;
  formatValue?: (v: number) => string;
}) {
  const safeItems = items.filter((i) => i.value > 0);
  const total = safeItems.reduce((acc, i) => acc + i.value, 0);
  const isEn = useI18nStore((s) => s.lang) === 'en';

  return (
    <div className="floating-container p-5 flex flex-col justify-between gap-4">
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
        {subtitle && <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
      </div>

      {safeItems.length === 0 ? (
        <div className="h-36 flex items-center justify-center text-xs text-slate-400">
          {isEn ? 'Not enough data for this period' : 'Sin datos suficientes en este período'}
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-36 h-36 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={safeItems}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={44}
                  outerRadius={62}
                  paddingAngle={3}
                  stroke="none"
                >
                  {safeItems.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: any) => (formatValue ? formatValue(Number(v)) : Number(v).toLocaleString('es-CO'))}
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid rgba(148,163,184,0.2)',
                    backgroundColor: 'rgba(15,23,42,0.94)',
                    color: '#F8FAFC',
                    fontSize: 11,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-2">
              <span className="text-base font-extrabold font-mono-num text-slate-900 dark:text-white leading-tight truncate max-w-[88px]">
                {centerValue}
              </span>
              <span className="text-[9.5px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {centerSublabel}
              </span>
            </div>
          </div>

          <div className="flex-1 w-full space-y-2">
            {safeItems.slice(0, 5).map((item) => {
              const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
              return (
                <div key={item.name} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="font-mono-num font-bold text-slate-900 dark:text-white shrink-0">
                      {formatValue ? formatValue(item.value) : item.value.toLocaleString('es-CO')}{' '}
                      <span className="text-[10px] text-slate-400 font-normal">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${Math.max(4, pct)}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 4. AGENTIX CAPABILITY / HEALTH RADAR CARD
 * ============================================================================ */
export function BusinessRadarCard({
  title,
  subtitle,
  metrics,
  accentColor = '#10B981',
}: {
  title: string;
  subtitle?: string;
  metrics: Array<{ label: string; score: number }>; // score 0..100
  accentColor?: string;
}) {
  const isEn = useI18nStore((s) => s.lang) === 'en';
  return (
    <div className="floating-container p-5 flex flex-col justify-between gap-4">
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
        {subtitle && <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        <div className="sm:col-span-6 h-44">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={metrics} outerRadius="72%">
              <PolarGrid stroke="rgba(148,163,184,0.22)" />
              <PolarAngleAxis
                dataKey="label"
                tick={{ fontSize: 9.5, fill: '#94A3B8' }}
              />
              <Radar
                dataKey="score"
                stroke={accentColor}
                strokeWidth={2}
                fill={accentColor}
                fillOpacity={0.28}
              />
              <Tooltip
                formatter={(v: any) => [`${v}%`, isEn ? 'Index' : 'Índice']}
                contentStyle={{
                  borderRadius: 10,
                  border: '1px solid rgba(148,163,184,0.2)',
                  backgroundColor: 'rgba(15,23,42,0.95)',
                  color: '#F8FAFC',
                  fontSize: 11,
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="sm:col-span-6 space-y-2.5">
          {metrics.map((m) => (
            <div key={m.label} className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-600 dark:text-slate-300 font-medium">{m.label}</span>
                <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                  {Math.round(m.score)}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${Math.max(5, Math.min(100, m.score))}%`,
                    backgroundColor: accentColor,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. CHART UI #6 & AGENTIX: PEAK HOURS ACTIVITY HEATMAP (7 días × 12 franjas)
 * ============================================================================ */
const DAY_LABELS_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const DAY_LABELS_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOUR_SLOTS = ['00', '02', '04', '06', '08', '10', '12', '14', '16', '18', '20', '22'];

export function ActivityHeatmapCard({
  title,
  subtitle,
  events,
  accentRgb = '56, 189, 248',
  valueFormatter,
}: {
  title: string;
  subtitle?: string;
  events: Array<{ timestamp?: string | null; amount?: number }>;
  accentRgb?: string;
  valueFormatter?: (v: number) => string;
}) {
  const isEn = useI18nStore((s) => s.lang) === 'en';
  const dayLabels = isEn ? DAY_LABELS_EN : DAY_LABELS_ES;
  const [hovered, setHovered] = useState<{ day: string; hour: string; count: number; total: number } | null>(null);

  const { grid, maxCount } = useMemo(() => {
    const matrix: Array<Array<{ count: number; total: number }>> = Array.from({ length: 7 }, () =>
      Array.from({ length: 12 }, () => ({ count: 0, total: 0 }))
    );

    for (const ev of events || []) {
      if (!ev.timestamp) continue;
      const dt = new Date(ev.timestamp);
      if (Number.isNaN(dt.getTime())) continue;
      // JS getDay(): 0=Dom..6=Sab -> convertir a 0=Lun..6=Dom
      const dayIdx = (dt.getDay() + 6) % 7;
      const slotIdx = Math.min(11, Math.floor(dt.getHours() / 2));
      matrix[dayIdx][slotIdx].count += 1;
      matrix[dayIdx][slotIdx].total += Number(ev.amount || 0);
    }

    let maxC = 0;
    for (let d = 0; d < 7; d++) {
      for (let h = 0; h < 12; h++) {
        if (matrix[d][h].count > maxC) maxC = matrix[d][h].count;
      }
    }
    return { grid: matrix, maxCount: Math.max(1, maxC) };
  }, [events]);

  return (
    <div className="floating-container p-5 space-y-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
          {subtitle && <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
        </div>
        {hovered ? (
          <div className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-mono-num shadow-md">
            {hovered.day} {hovered.hour}:00 · <strong>{hovered.count}</strong> mov.
            {hovered.total > 0 && valueFormatter ? ` · ${valueFormatter(hovered.total)}` : ''}
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
            <span>{isEn ? 'Less' : 'Menos'}</span>
            {[0.1, 0.3, 0.55, 0.8, 1].map((op, i) => (
              <span
                key={i}
                className="w-3 h-3 rounded-[3px]"
                style={{ backgroundColor: `rgba(${accentRgb}, ${op})` }}
              />
            ))}
            <span>{isEn ? 'More' : 'Más'}</span>
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[420px] space-y-1.5">
          {dayLabels.map((day, dIdx) => (
            <div key={day} className="grid grid-cols-[34px_repeat(12,minmax(0,1fr))] gap-1.5 items-center">
              <span className="text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">{day}</span>
              {HOUR_SLOTS.map((hr, hIdx) => {
                const cell = grid[dIdx][hIdx];
                const intensity = cell.count === 0 ? 0 : 0.22 + (cell.count / maxCount) * 0.78;
                return (
                  <button
                    key={hr}
                    type="button"
                    onMouseEnter={() => setHovered({ day, hour: hr, count: cell.count, total: cell.total })}
                    onMouseLeave={() => setHovered(null)}
                    className="h-6 rounded-[5px] border border-slate-200/50 dark:border-white/[0.06] transition-transform hover:scale-110 cursor-pointer"
                    style={{
                      backgroundColor:
                        intensity === 0
                          ? 'rgba(148, 163, 184, 0.08)'
                          : `rgba(${accentRgb}, ${intensity.toFixed(2)})`,
                    }}
                    aria-label={`${day} ${hr}:00 - ${cell.count} eventos`}
                  />
                );
              })}
            </div>
          ))}
          <div className="grid grid-cols-[34px_repeat(12,minmax(0,1fr))] gap-1.5 pt-1 text-[9.5px] font-mono-num text-slate-400 text-center">
            <span />
            {HOUR_SLOTS.map((hr) => (
              <span key={hr}>{hr}h</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
