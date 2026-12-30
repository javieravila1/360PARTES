import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatMoney, type OperationalSettings } from '../utils/formatting';
import { getPaletteColors, type BiChartType, type BiQueryResult } from '../utils/biTypes';

function formatCompactAxis(val: number, isMoney: boolean): string {
  const abs = Math.abs(val);
  const prefix = isMoney ? '$' : '';
  if (abs >= 1_000_000_000) return `${prefix}${(val / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}B`;
  if (abs >= 1_000_000) return `${prefix}${(val / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (abs >= 1_000) return `${prefix}${(val / 1_000).toFixed(0)}K`;
  return `${prefix}${val}`;
}

function truncateLabel(raw: string, maxLen = 18): string {
  const s = String(raw || '');
  return s.length > maxLen ? `${s.slice(0, maxLen - 1)}…` : s;
}

interface Props {
  result: BiQueryResult;
  chartType: BiChartType;
  palette: string;
  height?: number;
  opSettings?: OperationalSettings | null;
  activeCrossFilter?: string | null;
  onSelectGroup?: (groupLabel: string) => void;
}

export default function BiChartRenderer({
  result,
  chartType,
  palette,
  height = 330,
  opSettings,
  activeCrossFilter,
  onSelectGroup,
}: Props) {
  const colors = getPaletteColors(palette);
  const rows = result.rows || [];
  const metrics = result.metrics || [];
  const hasPivot = Boolean(result.pivot_by && result.pivot_columns?.length);
  const primaryMetric = metrics[0];
  const primaryIsMoney = (primaryMetric?.format || 'money') === 'money';

  const fmtVal = (val: number, fmt?: string) =>
    fmt === 'money'
      ? formatMoney(val, opSettings)
      : fmt === 'percent'
      ? `${val.toFixed(1)}%`
      : Number(val || 0).toLocaleString('es-CO');

  if (!rows.length) {
    return (
      <div
        style={{ height }}
        className="flex flex-col items-center justify-center text-center text-xs text-slate-400 px-4"
      >
        <p className="font-semibold text-slate-500 dark:text-slate-300">
          Sin registros para estos filtros
        </p>
        <p className="mt-1">Prueba ampliar el rango de fechas o cambiar la dimensión.</p>
      </div>
    );
  }

  // Series a graficar: o las columnas Pivot, o las métricas seleccionadas (hasta 4)
  const series = hasPivot
    ? result.pivot_columns.map((pc, idx) => ({
        dataKey: `p_${pc}`,
        name: pc,
        color: colors[idx % colors.length],
        format: primaryMetric?.format || 'money',
      }))
    : metrics.map((m, idx) => ({
        dataKey: `m_${m.key}`,
        name: m.label,
        color: colors[idx % colors.length],
        format: m.format,
      }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    const item = payload[0]?.payload;
    return (
      <div className="rounded-xl border border-slate-200/80 dark:border-white/15 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md shadow-2xl px-3.5 py-2.5 min-w-[200px] text-xs space-y-1.5">
        <div className="font-bold text-slate-900 dark:text-white border-b border-slate-200/60 dark:border-white/10 pb-1">
          {label || item?.label}
        </div>
        {payload.map((entry: any, i: number) => {
          const sDef = series.find((s) => s.dataKey === entry.dataKey);
          return (
            <div key={i} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate max-w-[140px]">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color || sDef?.color || colors[i % colors.length] }}
                />
                {entry.name}
              </span>
              <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                {fmtVal(Number(entry.value || 0), sDef?.format || primaryMetric?.format)}
              </span>
            </div>
          );
        })}
        {item?.count !== undefined && (
          <div className="pt-1 border-t border-slate-200/60 dark:border-white/10 flex items-center justify-between text-[11px] text-slate-500 font-mono-num">
            <span>{item.count} reg.</span>
            {item.share_pct !== undefined && (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                {item.share_pct}% part.
              </span>
            )}
          </div>
        )}
      </div>
    );
  };

  const handleBarClick = (data: any) => {
    const lbl = data?.label || data?.payload?.label;
    if (lbl && onSelectGroup) onSelectGroup(String(lbl));
  };

  if (chartType === 'table') {
    return (
      <div style={{ maxHeight: height }} className="overflow-auto">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-slate-100 dark:bg-slate-900 text-slate-500 uppercase text-[10.5px]">
            <tr>
              <th className="text-left px-3 py-2 font-semibold">Grupo</th>
              <th className="text-right px-3 py-2 font-semibold">Reg.</th>
              <th className="text-left px-3 py-2 font-semibold w-36">% Part.</th>
              {series.map((s) => (
                <th key={s.dataKey} className="text-right px-3 py-2 font-semibold">
                  {s.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800">
            {rows.map((r) => {
              const isPicked = activeCrossFilter === r.label;
              return (
                <tr
                  key={r.label}
                  onClick={() => onSelectGroup?.(String(r.label))}
                  className={`cursor-pointer transition ${
                    isPicked
                      ? 'bg-sky-500/15'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <td className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
                    {r.label}
                  </td>
                  <td className="px-3 py-2 text-right font-mono-num text-slate-500">{r.count}</td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, Math.max(2, Number(r.share_pct || 0)))}%`,
                            backgroundColor: colors[0],
                          }}
                        />
                      </div>
                      <span className="font-mono-num text-[11px] text-slate-500 w-10 text-right">
                        {r.share_pct}%
                      </span>
                    </div>
                  </td>
                  {series.map((s) => (
                    <td key={s.dataKey} className="px-3 py-2 text-right font-mono-num font-semibold">
                      {fmtVal(Number(r[s.dataKey] || 0), s.format)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  if (chartType === 'donut') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <PieChart>
          <Pie
            data={rows}
            dataKey={series[0]?.dataKey || 'value'}
            nameKey="label"
            cx="50%"
            cy="50%"
            innerRadius={Math.min(72, height * 0.22)}
            outerRadius={Math.min(118, height * 0.36)}
            paddingAngle={2.5}
            onClick={handleBarClick}
            className="cursor-pointer"
          >
            {rows.map((r, idx) => (
              <Cell
                key={idx}
                fill={colors[idx % colors.length]}
                opacity={!activeCrossFilter || activeCrossFilter === r.label ? 1 : 0.35}
                stroke="rgba(15,23,42,0.18)"
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  if (chartType === 'horizontal_bar') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <BarChart
          data={rows}
          layout="vertical"
          margin={{ top: 8, right: 20, left: 10, bottom: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: '#94A3B8' }}
            tickFormatter={(v) => formatCompactAxis(Number(v), primaryIsMoney)}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={130}
            tick={{ fontSize: 11, fill: '#94A3B8' }}
            tickFormatter={(v) => truncateLabel(String(v), 18)}
          />
          <Tooltip content={<CustomTooltip />} />
          {series.length > 1 && <Legend wrapperStyle={{ fontSize: '11px' }} />}
          {series.map((s) => (
            <Bar
              key={s.dataKey}
              dataKey={s.dataKey}
              name={s.name}
              fill={s.color}
              radius={[0, 6, 6, 0]}
              barSize={series.length > 1 ? 12 : 20}
              onClick={handleBarClick}
              className="cursor-pointer"
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    );
  }

  if (chartType === 'line') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={rows} margin={{ top: 12, right: 16, left: 4, bottom: 24 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#94A3B8' }}
            tickFormatter={(v) => truncateLabel(String(v), 15)}
            angle={rows.length > 6 ? -20 : 0}
            textAnchor={rows.length > 6 ? 'end' : 'middle'}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#94A3B8' }}
            tickFormatter={(v) => formatCompactAxis(Number(v), primaryIsMoney)}
          />
          <Tooltip content={<CustomTooltip />} />
          {series.length > 1 && <Legend wrapperStyle={{ fontSize: '11px' }} />}
          {series.map((s) => (
            <Line
              key={s.dataKey}
              type="monotone"
              dataKey={s.dataKey}
              name={s.name}
              stroke={s.color}
              strokeWidth={2.6}
              dot={{ r: 3.5, fill: s.color }}
              activeDot={{ r: 6, onClick: (_e: any, p: any) => handleBarClick(p) }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (chartType === 'area') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={rows} margin={{ top: 12, right: 16, left: 4, bottom: 24 }}>
          <defs>
            {series.map((s, idx) => (
              <linearGradient key={s.dataKey} id={`biArea_${idx}_${palette}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={s.color} stopOpacity={0.45} />
                <stop offset="95%" stopColor={s.color} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#94A3B8' }}
            tickFormatter={(v) => truncateLabel(String(v), 15)}
            angle={rows.length > 6 ? -20 : 0}
            textAnchor={rows.length > 6 ? 'end' : 'middle'}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#94A3B8' }}
            tickFormatter={(v) => formatCompactAxis(Number(v), primaryIsMoney)}
          />
          <Tooltip content={<CustomTooltip />} />
          {series.length > 1 && <Legend wrapperStyle={{ fontSize: '11px' }} />}
          {series.map((s, idx) => (
            <Area
              key={s.dataKey}
              type="monotone"
              dataKey={s.dataKey}
              name={s.name}
              stroke={s.color}
              strokeWidth={2.4}
              fill={`url(#biArea_${idx}_${palette})`}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  if (chartType === 'composed') {
    return (
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={rows} margin={{ top: 12, right: 16, left: 4, bottom: 24 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#94A3B8' }}
            tickFormatter={(v) => truncateLabel(String(v), 15)}
            angle={rows.length > 6 ? -20 : 0}
            textAnchor={rows.length > 6 ? 'end' : 'middle'}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#94A3B8' }}
            tickFormatter={(v) => formatCompactAxis(Number(v), primaryIsMoney)}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '11px' }} />
          {series.map((s, idx) =>
            idx === 0 ? (
              <Bar
                key={s.dataKey}
                dataKey={s.dataKey}
                name={s.name}
                fill={s.color}
                radius={[6, 6, 0, 0]}
                maxBarSize={42}
                onClick={handleBarClick}
                className="cursor-pointer"
              />
            ) : (
              <Line
                key={s.dataKey}
                type="monotone"
                dataKey={s.dataKey}
                name={s.name}
                stroke={s.color}
                strokeWidth={2.6}
                dot={{ r: 3.5 }}
              />
            )
          )}
        </ComposedChart>
      </ResponsiveContainer>
    );
  }

  // Default: 'bar' or 'stacked_bar'
  const isStacked = chartType === 'stacked_bar';
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={rows} margin={{ top: 12, right: 16, left: 4, bottom: 24 }} barGap={4}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: '#94A3B8' }}
          tickFormatter={(v) => truncateLabel(String(v), 15)}
          angle={rows.length > 5 ? -20 : 0}
          textAnchor={rows.length > 5 ? 'end' : 'middle'}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#94A3B8' }}
          tickFormatter={(v) => formatCompactAxis(Number(v), primaryIsMoney)}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(56,189,248,0.08)' }} />
        {series.length > 1 && <Legend wrapperStyle={{ fontSize: '11px' }} />}
        {series.map((s) => (
          <Bar
            key={s.dataKey}
            dataKey={s.dataKey}
            name={s.name}
            stackId={isStacked ? 'stackA' : undefined}
            fill={s.color}
            radius={isStacked ? [0, 0, 0, 0] : [6, 6, 0, 0]}
            maxBarSize={44}
            onClick={handleBarClick}
            className="cursor-pointer"
          >
            {series.length === 1 &&
              rows.map((r, idx) => (
                <Cell
                  key={idx}
                  fill={colors[0]}
                  opacity={!activeCrossFilter || activeCrossFilter === r.label ? 1 : 0.35}
                />
              ))}
          </Bar>
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
