import {
  BarChart3,
  Building2,
  CheckCircle2,
  CreditCard,
  FileText,
  Home,
  Layers,
  MapPin,
  Package,
  Plus,
  QrCode,
  Receipt,
  Search,
  Settings,
  ShoppingCart,
  TrendingUp,
  Users,
} from 'lucide-react';

export type DemoViewId =
  | 'inventario'
  | 'pos'
  | 'dashboard'
  | 'mapa'
  | 'tickets'
  | 'panel';

interface DemoScreenProps {
  view: DemoViewId;
  compact?: boolean;
}

const SIDEBAR_ITEMS: { id: DemoViewId | 'other'; label: string; icon: typeof Home }[] = [
  { id: 'panel', label: 'Principal', icon: Home },
  { id: 'dashboard', label: 'Analítica BI', icon: BarChart3 },
  { id: 'pos', label: 'Punto de Venta', icon: ShoppingCart },
  { id: 'inventario', label: 'Artículos', icon: Package },
  { id: 'mapa', label: 'Sedes y Mapa', icon: MapPin },
  { id: 'tickets', label: 'Facturas y Tickets', icon: Receipt },
  { id: 'other', label: 'Clientes', icon: Users },
  { id: 'other', label: 'Configuración', icon: Settings },
];

const DEMO_BRANCHES = [
  { code: 'SC', name: 'Sede Centro', color: 'bg-blue-500', active: true },
  { code: 'SN', name: 'Sede Norte', color: 'bg-sky-500', active: false },
  { code: 'BS', name: 'Bodega Sur', color: 'bg-indigo-500', active: false },
  { code: 'PE', name: 'Punto Express', color: 'bg-cyan-500', active: false },
];

const DEMO_PRODUCTS = [
  { sku: 'REP-104', name: 'Kit de Arrastre Reforzado 428H', brand: 'Andina Pro', category: 'Transmisión', price: '$89.000', stock: 34, pct: 85, tone: 'bg-emerald-400' },
  { sku: 'FRE-208', name: 'Pastillas de Freno Cerámicas', brand: 'BremMax', category: 'Frenos', price: '$46.000', stock: 22, pct: 68, tone: 'bg-emerald-400' },
  { sku: 'LUB-015', name: 'Aceite Sintético 10W-40 · 1L', brand: 'LubriPlus', category: 'Lubricantes', price: '$38.500', stock: 48, pct: 94, tone: 'bg-emerald-400' },
  { sku: 'ELE-312', name: 'Batería Gel 12V 7Ah Sellada', brand: 'VoltPower', category: 'Eléctricos', price: '$132.000', stock: 5, pct: 22, tone: 'bg-amber-400' },
  { sku: 'HER-409', name: 'Taladro Percutor 750W Pro', brand: 'ForjaMax', category: 'Herramientas', price: '$215.000', stock: 14, pct: 55, tone: 'bg-emerald-400' },
  { sku: 'FIL-119', name: 'Filtro de Aire Alto Flujo', brand: 'AeroFlow', category: 'Filtros', price: '$29.000', stock: 3, pct: 14, tone: 'bg-amber-400' },
  { sku: 'ILU-502', name: 'Juego de Bombillos LED H4', brand: 'LumenX', category: 'Iluminación', price: '$64.000', stock: 19, pct: 62, tone: 'bg-emerald-400' },
];

const POS_ITEMS = [
  { sku: 'REP-104', name: 'Kit Arrastre 428H', price: '$89.000', stock: '34 UN', accent: 'border-l-emerald-400', badge: 'text-emerald-300 bg-emerald-500/15' },
  { sku: 'FRE-208', name: 'Pastillas Cerámicas', price: '$46.000', stock: '22 UN', accent: 'border-l-blue-400', badge: 'text-sky-300 bg-sky-500/15' },
  { sku: 'LUB-015', name: 'Aceite 10W-40 1L', price: '$38.500', stock: '48 UN', accent: 'border-l-emerald-400', badge: 'text-emerald-300 bg-emerald-500/15' },
  { sku: 'ELE-312', name: 'Batería Gel 12V', price: '$132.000', stock: '5 UN', accent: 'border-l-amber-400', badge: 'text-amber-300 bg-amber-500/15' },
  { sku: 'HER-409', name: 'Taladro 750W Pro', price: '$215.000', stock: '14 UN', accent: 'border-l-blue-400', badge: 'text-sky-300 bg-sky-500/15' },
  { sku: 'ILU-502', name: 'Bombillos LED H4', price: '$64.000', stock: '19 UN', accent: 'border-l-emerald-400', badge: 'text-emerald-300 bg-emerald-500/15' },
];

const VIEW_TITLES: Record<DemoViewId, string> = {
  inventario: 'Inventario y Catálogo',
  pos: 'Punto de Venta y Facturación',
  dashboard: 'Analítica BI y Rentabilidad',
  mapa: 'Mapa de Sedes y Cobertura',
  tickets: 'Facturación DIAN y Tickets',
  panel: 'Panel Principal del Negocio',
};

function InventoryBody({ compact }: { compact?: boolean }) {
  const rows = compact ? DEMO_PRODUCTS.slice(0, 5) : DEMO_PRODUCTS;
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="text-[12px] sm:text-[13px] font-bold text-white">Inventario de Productos</div>
          <div className="text-[9.5px] text-blue-200/65">248 referencias activas · Datos demostrativos</div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full bg-emerald-600/90 text-[9.5px] font-semibold text-white">
            Exportar Excel
          </span>
          <span className="px-2.5 py-1 rounded-full bg-blue-600 text-[9.5px] font-semibold text-white inline-flex items-center gap-1">
            <Plus size={10} /> Nuevo Producto
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-white/[0.04] border border-blue-400/15 p-1.5">
        <div className="flex items-center gap-1.5 flex-1 min-w-[140px] px-2 py-1 rounded-lg bg-[#081224] border border-blue-400/15 text-[9.5px] text-blue-200/60">
          <Search size={10} /> Buscar por nombre, código o marca...
        </div>
        <span className="px-2 py-1 rounded-full bg-blue-600/25 border border-blue-400/35 text-[9px] font-semibold text-blue-200">
          Todos (248)
        </span>
        <span className="px-2 py-1 rounded-full bg-white/[0.04] text-[9px] text-blue-200/70">
          En stock (216)
        </span>
        <span className="px-2 py-1 rounded-full bg-amber-500/15 text-[9px] text-amber-300">
          Stock bajo (24)
        </span>
      </div>

      <div className="rounded-xl border border-blue-400/15 bg-[#091529]/90 overflow-hidden">
        <div className="grid grid-cols-12 gap-2 px-3 py-1.5 bg-blue-950/60 border-b border-blue-400/15 text-[8.5px] font-semibold uppercase tracking-wider text-blue-200/65">
          <div className="col-span-2">Código</div>
          <div className="col-span-4">Producto</div>
          <div className="col-span-2 hidden sm:block">Categoría</div>
          <div className="col-span-2 text-right">Precio</div>
          <div className="col-span-2 text-right">Stock</div>
        </div>
        <div className="divide-y divide-blue-400/10">
          {rows.map((p) => (
            <div key={p.sku} className="grid grid-cols-12 gap-2 items-center px-3 py-1.5 text-[10px]">
              <div className="col-span-2 font-semibold text-sky-300 tabular-nums">{p.sku}</div>
              <div className="col-span-4 font-medium text-white truncate">{p.name}</div>
              <div className="col-span-2 hidden sm:block">
                <span className="px-1.5 py-0.5 rounded-md bg-blue-500/15 text-[8.5px] text-blue-200">
                  {p.category}
                </span>
              </div>
              <div className="col-span-2 text-right font-semibold text-white tabular-nums">{p.price}</div>
              <div className="col-span-2 flex items-center justify-end gap-1.5">
                <div className="w-10 h-1.5 rounded-full bg-white/10 overflow-hidden hidden sm:block">
                  <div className={`h-full rounded-full ${p.tone}`} style={{ width: `${p.pct}%` }} />
                </div>
                <span className="text-[9.5px] font-bold text-blue-100 tabular-nums">{p.stock}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PosBody() {
  return (
    <div className="grid grid-cols-12 gap-2.5 h-full">
      <div className="col-span-12 sm:col-span-8 space-y-2">
        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#081224] border border-blue-400/15 text-[9.5px] text-blue-200/60">
          <Search size={11} /> Escanear código de barras o buscar producto...
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {POS_ITEMS.map((item) => (
            <div
              key={item.sku}
              className={`rounded-xl bg-[#0C1B33] border border-blue-400/15 border-l-2 ${item.accent} p-2.5 flex flex-col justify-between gap-2`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[8.5px] font-semibold text-blue-200/60 tabular-nums">{item.sku}</span>
                <span className={`px-1.5 py-0.5 rounded-full text-[8px] font-bold ${item.badge}`}>
                  {item.stock}
                </span>
              </div>
              <div className="text-[10px] font-semibold text-white leading-snug">{item.name}</div>
              <div className="flex items-center justify-between pt-1 border-t border-white/[0.06]">
                <span className="text-[8px] uppercase text-blue-200/50">Precio</span>
                <span className="text-[10.5px] font-bold text-white tabular-nums">{item.price}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="col-span-12 sm:col-span-4 rounded-xl bg-[#091529] border border-blue-400/20 p-2.5 flex flex-col justify-between gap-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between border-b border-blue-400/15 pb-1.5">
            <span className="text-[10.5px] font-bold text-white flex items-center gap-1">
              <ShoppingCart size={11} className="text-sky-400" /> Resumen de Venta
            </span>
            <span className="px-1.5 py-0.5 rounded-full bg-blue-600/30 text-[8.5px] font-bold text-sky-200">
              3 ítems
            </span>
          </div>

          <div className="space-y-1.5 text-[9.5px]">
            {[
              { n: 'Kit Arrastre 428H × 1', v: '$89.000' },
              { n: 'Aceite 10W-40 × 2', v: '$77.000' },
              { n: 'Pastillas Cerámicas × 1', v: '$46.000' },
            ].map((line) => (
              <div key={line.n} className="flex items-center justify-between text-blue-100/90">
                <span className="truncate pr-1">{line.n}</span>
                <span className="font-semibold text-white tabular-nums">{line.v}</span>
              </div>
            ))}
          </div>

          <div className="rounded-lg bg-white/[0.04] border border-blue-400/15 px-2 py-1.5 text-[9px] text-blue-200/80">
            Cliente: <span className="font-semibold text-white">Taller El Roble S.A.S.</span>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-blue-400/15">
          <div className="grid grid-cols-3 gap-1 text-[8.5px] font-semibold">
            <span className="py-1 rounded-lg bg-blue-600 text-white text-center">Efectivo</span>
            <span className="py-1 rounded-lg bg-white/[0.06] text-blue-200 text-center">Wompi</span>
            <span className="py-1 rounded-lg bg-white/[0.06] text-blue-200 text-center">Tarjeta</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-blue-200">Total a pagar</span>
            <span className="text-[14px] font-bold text-white tabular-nums">$212.000</span>
          </div>
          <div className="w-full py-1.5 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 text-center text-[10px] font-bold text-white shadow-lg shadow-blue-600/30">
            Cobrar y emitir factura DIAN
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardBody() {
  const bars = [42, 56, 51, 68, 63, 78, 74, 86, 82, 92, 88, 98];
  const months = ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { label: 'Ventas del mes', value: '$42.850.000', delta: '+18,4%', tone: 'text-emerald-300' },
          { label: 'Utilidad bruta', value: '$13.420.000', delta: '31,3% margen', tone: 'text-sky-300' },
          { label: 'Valor inventario', value: '$96.300.000', delta: '4 sedes activas', tone: 'text-blue-200' },
          { label: 'Facturas DIAN', value: '148 / 148', delta: '100% aceptadas', tone: 'text-emerald-300' },
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-xl bg-[#0C1B33] border border-blue-400/15 p-2.5">
            <div className="text-[8.5px] text-blue-200/65">{kpi.label}</div>
            <div className="text-[12.5px] sm:text-[14px] font-bold text-white mt-0.5 tabular-nums">
              {kpi.value}
            </div>
            <div className={`text-[8.5px] font-semibold mt-0.5 ${kpi.tone}`}>{kpi.delta}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-2.5">
        <div className="col-span-12 sm:col-span-8 rounded-xl bg-[#091529] border border-blue-400/15 p-3">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="text-[10.5px] font-bold text-white">Ingresos mensuales consolidados</div>
              <div className="text-[8.5px] text-blue-200/60">Comparativo anual · Comercializadora Andina</div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-[8.5px] font-semibold text-emerald-300 inline-flex items-center gap-1">
              <TrendingUp size={9} /> Tendencia positiva
            </span>
          </div>
          <div className="h-[115px] flex items-end justify-between gap-1.5 pt-2">
            {bars.map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <div
                  className="w-full rounded-t-md bg-gradient-to-t from-blue-700 via-blue-500 to-sky-400"
                  style={{ height: `${h}%` }}
                />
                <span className="text-[8px] text-blue-200/55">{months[i]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="col-span-12 sm:col-span-4 rounded-xl bg-[#091529] border border-blue-400/15 p-3 space-y-2">
          <div className="text-[10.5px] font-bold text-white">Ventas por sede</div>
          {[
            { name: 'Sede Centro · Bogotá', pct: 84, val: '$18.4M' },
            { name: 'Sede Norte · Medellín', pct: 68, val: '$12.1M' },
            { name: 'Bodega Sur · Cali', pct: 52, val: '$7.8M' },
            { name: 'Punto Express · B/quilla', pct: 34, val: '$4.5M' },
          ].map((b) => (
            <div key={b.name} className="space-y-1">
              <div className="flex items-center justify-between text-[9px]">
                <span className="text-blue-100 truncate pr-1">{b.name}</span>
                <span className="font-bold text-white tabular-nums">{b.val}</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-400"
                  style={{ width: `${b.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MapBody() {
  const pins = [
    { city: 'Barranquilla', branch: 'Punto Express', x: '44%', y: '18%', sales: '$4.5M' },
    { city: 'Medellín', branch: 'Sede Norte', x: '37%', y: '44%', sales: '$12.1M' },
    { city: 'Bogotá', branch: 'Sede Centro', x: '50%', y: '54%', sales: '$18.4M' },
    { city: 'Cali', branch: 'Bodega Sur', x: '31%', y: '68%', sales: '$7.8M' },
  ];

  return (
    <div className="grid grid-cols-12 gap-2.5">
      <div className="col-span-12 sm:col-span-8 relative rounded-xl bg-[#0A1A32] border border-blue-400/20 overflow-hidden min-h-[195px]">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(96,165,250,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(96,165,250,0.22) 1px, transparent 1px)',
            backgroundSize: '26px 26px',
          }}
        />
        <svg viewBox="0 0 400 220" className="absolute inset-0 w-full h-full opacity-45">
          <path
            d="M150 28 L210 24 L245 65 L268 122 L232 185 L178 198 L136 168 L112 126 L124 72 Z"
            fill="rgba(37,99,235,0.28)"
            stroke="rgba(125,211,252,0.55)"
            strokeWidth="1.5"
          />
          <path
            d="M176 40 L148 96 L200 118 L124 148"
            fill="none"
            stroke="rgba(56,189,248,0.65)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
        </svg>

        {pins.map((p) => (
          <div
            key={p.city}
            style={{ left: p.x, top: p.y }}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#0E2448]/95 border border-sky-400/50 shadow-lg shadow-blue-950/60"
          >
            <span className="w-2 h-2 rounded-full bg-sky-400 ring-4 ring-sky-400/25" />
            <div className="leading-none">
              <div className="text-[9px] font-bold text-white">{p.city}</div>
              <div className="text-[7.5px] text-sky-300 tabular-nums">{p.sales}</div>
            </div>
          </div>
        ))}

        <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-[#081427]/90 border border-blue-400/20 text-[8.5px] text-blue-100">
          4 sedes georreferenciadas · OpenStreetMap / Coordenadas GPS
        </div>
      </div>

      <div className="col-span-12 sm:col-span-4 space-y-1.5">
        {pins.map((p) => (
          <div
            key={p.branch}
            className="rounded-xl bg-[#0C1B33] border border-blue-400/15 px-2.5 py-2 flex items-center justify-between"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-lg bg-blue-600/25 border border-blue-400/30 flex items-center justify-center text-sky-300 shrink-0">
                <MapPin size={11} />
              </div>
              <div className="min-w-0">
                <div className="text-[9.5px] font-bold text-white truncate">{p.branch}</div>
                <div className="text-[8px] text-blue-200/65">{p.city}, Colombia</div>
              </div>
            </div>
            <span className="text-[9.5px] font-bold text-emerald-300 tabular-nums">{p.sales}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TicketsBody() {
  return (
    <div className="grid grid-cols-12 gap-3 items-stretch">
      <div className="col-span-12 sm:col-span-7 space-y-2">
        <div className="rounded-xl bg-[#0C1B33] border border-blue-400/15 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-bold text-white">Configuración de Comprobante y DIAN</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-[8.5px] font-semibold text-emerald-300">
              DIAN + Factus activo
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[9px]">
            {[
              { k: 'Razón Social', v: 'Comercializadora Andina S.A.S.' },
              { k: 'NIT Ejemplo', v: '901.482.310-4' },
              { k: 'Prefijo Factura', v: 'FEV · 1001 a 50000' },
              { k: 'Formato Impresión', v: 'Térmica 80mm + PDF A4' },
            ].map((f) => (
              <div key={f.k} className="rounded-lg bg-[#081224] border border-blue-400/15 p-2">
                <div className="text-[8px] text-blue-200/55">{f.k}</div>
                <div className="font-semibold text-white mt-0.5 truncate">{f.v}</div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 text-[9px] text-blue-100/85 pt-1">
            <CheckCircle2 size={12} className="text-emerald-400 shrink-0" />
            Envío automático por correo y WhatsApp con código QR validado ante la DIAN.
          </div>
        </div>
      </div>

      <div className="col-span-12 sm:col-span-5 flex justify-center">
        <div className="w-full max-w-[210px] rounded-xl bg-white text-[#0B1F3A] p-3 shadow-xl text-[9px] space-y-1.5">
          <div className="text-center border-b border-dashed border-slate-300 pb-1.5">
            <div className="font-bold text-[10.5px]">COMERCIALIZADORA ANDINA</div>
            <div className="text-[8px] text-slate-500">NIT 901.482.310-4 · Sede Centro</div>
            <div className="text-[8px] font-semibold text-blue-700 mt-0.5">Factura Electrónica FEV-2048</div>
          </div>
          <div className="space-y-1 border-b border-dashed border-slate-300 pb-1.5">
            <div className="flex justify-between">
              <span>1× Kit Arrastre 428H</span>
              <span className="font-semibold tabular-nums">$89.000</span>
            </div>
            <div className="flex justify-between">
              <span>2× Aceite 10W-40 1L</span>
              <span className="font-semibold tabular-nums">$77.000</span>
            </div>
          </div>
          <div className="flex justify-between font-bold text-[10.5px]">
            <span>TOTAL PAGADO</span>
            <span className="tabular-nums">$166.000</span>
          </div>
          <div className="pt-1 flex items-center justify-between gap-2 border-t border-dashed border-slate-300">
            <div className="text-[7.5px] text-slate-500 leading-tight">
              Validada DIAN
              <br />
              Pago: Wompi QR
            </div>
            <div className="w-9 h-9 rounded-md bg-slate-100 border border-slate-300 flex items-center justify-center text-[#0B1F3A]">
              <QrCode size={22} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PanelBody() {
  return (
    <div className="space-y-2.5">
      <div className="rounded-xl bg-gradient-to-r from-blue-600/30 via-blue-700/20 to-sky-600/20 border border-blue-400/25 p-3 flex items-center justify-between gap-3">
        <div>
          <div className="text-[12px] font-bold text-white">Hola, Carlos Méndez</div>
          <div className="text-[9px] text-blue-100/75">
            Resumen general de tus 4 sedes · Todo sincronizado en tiempo real
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-blue-600 text-[9px] font-bold text-white">
          Abrir Punto de Venta
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { icon: ShoppingCart, title: 'Punto de Venta', sub: '38 ventas hoy', val: '$3.480.000' },
          { icon: Package, title: 'Inventario', sub: '248 referencias', val: '24 alertas' },
          { icon: CreditCard, title: 'Links de Pago', sub: 'Wompi · PSE · Bre-B', val: '12 aprobados' },
          { icon: FileText, title: 'Facturas DIAN', sub: 'Envío automático', val: '100% al día' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="rounded-xl bg-[#0C1B33] border border-blue-400/15 p-2.5 space-y-1">
              <div className="w-6 h-6 rounded-lg bg-blue-600/25 flex items-center justify-center text-sky-300">
                <Icon size={12} />
              </div>
              <div className="text-[10px] font-bold text-white">{card.title}</div>
              <div className="text-[8.5px] text-blue-200/65">{card.sub}</div>
              <div className="text-[10px] font-bold text-sky-300 tabular-nums">{card.val}</div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl bg-[#091529] border border-blue-400/15 p-2.5 flex flex-wrap items-center justify-between gap-2 text-[9.5px]">
        <span className="text-blue-100 flex items-center gap-1.5">
          <Building2 size={12} className="text-sky-400" />
          Última operación: <strong>Factura FEV-2048</strong> en Sede Centro · $166.000 (Wompi QR)
        </span>
        <span className="text-emerald-300 font-semibold">Hace 2 minutos</span>
      </div>
    </div>
  );
}

export function DemoScreen({ view, compact = false }: DemoScreenProps) {
  return (
    <div className="w-full h-full bg-[#071121] text-white flex overflow-hidden select-none text-left">
      {/* Sidebar demostrativo */}
      <aside className="hidden md:flex w-[158px] shrink-0 flex-col justify-between bg-[#09152A] border-r border-blue-400/15 p-2.5">
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <img src="/logo.png" alt="360PARTES" className="w-6 h-6 object-contain" />
            <div className="leading-none">
              <div className="text-[10.5px] font-bold tracking-tight text-white">360PARTES</div>
              <div className="text-[7.5px] text-blue-300/70 mt-0.5">Cuenta Demo</div>
            </div>
          </div>

          <div className="space-y-0.5">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = item.id === view;
              return (
                <div
                  key={item.label}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-[9.5px] font-medium ${
                    active
                      ? 'bg-blue-600/25 text-white border border-blue-400/35'
                      : 'text-blue-200/65'
                  }`}
                >
                  <Icon size={11} className={active ? 'text-sky-300' : 'text-blue-300/60'} />
                  <span className="truncate">{item.label}</span>
                </div>
              );
            })}
          </div>

          {!compact && (
            <div className="pt-2 border-t border-blue-400/15 space-y-1">
              <div className="px-2 text-[8px] font-bold uppercase tracking-wider text-blue-300/50">
                Sedes Demo
              </div>
              {DEMO_BRANCHES.map((b) => (
                <div key={b.name} className="flex items-center gap-2 px-2 py-1 text-[9px] text-blue-100/80">
                  <span className={`w-4 h-4 rounded-full ${b.color} text-[7.5px] font-bold flex items-center justify-center text-white`}>
                    {b.code}
                  </span>
                  <span className="truncate">{b.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-2 py-1.5 rounded-lg bg-blue-500/10 border border-blue-400/20 text-[8px] text-blue-200/80">
          Vista demostrativa · Datos de ejemplo
        </div>
      </aside>

      {/* Área principal */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="h-9 px-3 border-b border-blue-400/15 bg-[#0A172D] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <Layers size={12} className="text-sky-400 shrink-0" />
            <span className="text-[10.5px] font-bold text-white truncate">{VIEW_TITLES[view]}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-500/15 border border-blue-400/25 text-[8.5px] font-semibold text-sky-200">
              Comercializadora Andina · Sede Centro
            </span>
            <span className="w-6 h-6 rounded-full bg-blue-600 text-[8.5px] font-bold flex items-center justify-center text-white">
              CM
            </span>
          </div>
        </div>

        <div className="p-3 flex-1 overflow-hidden">
          {view === 'inventario' && <InventoryBody compact={compact} />}
          {view === 'pos' && <PosBody />}
          {view === 'dashboard' && <DashboardBody />}
          {view === 'mapa' && <MapBody />}
          {view === 'tickets' && <TicketsBody />}
          {view === 'panel' && <PanelBody />}
        </div>
      </div>
    </div>
  );
}

export function MobileDemoScreen() {
  return (
    <div className="w-full h-full bg-[#091529] text-white p-3 flex flex-col justify-between select-none text-left">
      <div className="space-y-2.5">
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1.5">
            <img src="/logo.png" alt="360PARTES" className="w-5 h-5 object-contain" />
            <div className="leading-none">
              <div className="text-[9.5px] font-bold">360PARTES</div>
              <div className="text-[7px] text-sky-300">Sede Centro</div>
            </div>
          </div>
          <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-[7px] font-bold text-emerald-300">
            En línea
          </span>
        </div>

        <div className="rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 p-2.5 shadow-md">
          <div className="text-[7.5px] text-blue-100/80">Ventas de hoy</div>
          <div className="text-[15px] font-extrabold tracking-tight tabular-nums mt-0.5">
            $3.480.000
          </div>
          <div className="flex items-center justify-between mt-1.5 text-[7.5px] text-blue-100/90">
            <span>38 facturas</span>
            <span className="font-semibold text-emerald-200">+22% vs ayer</span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-[8px] font-bold text-blue-200/70 uppercase tracking-wider">
            Movimientos recientes
          </div>
          {[
            { title: 'Kit Arrastre 428H', sub: 'Wompi QR · DIAN', amount: '+$89.000' },
            { title: 'Aceite 10W-40 × 2', sub: 'Efectivo · Caja 1', amount: '+$77.000' },
            { title: 'Pastillas Cerámicas', sub: 'Transferencia', amount: '+$46.000' },
          ].map((m) => (
            <div
              key={m.title}
              className="rounded-lg bg-white/[0.05] border border-blue-400/15 px-2 py-1.5 flex items-center justify-between gap-1"
            >
              <div className="min-w-0">
                <div className="text-[8.5px] font-semibold text-white truncate">{m.title}</div>
                <div className="text-[7px] text-blue-200/60">{m.sub}</div>
              </div>
              <span className="text-[8.5px] font-bold text-emerald-300 tabular-nums shrink-0">
                {m.amount}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-blue-400/15">
        <div className="py-1.5 rounded-lg bg-blue-600 text-center text-[8px] font-bold text-white">
          + Nueva venta
        </div>
        <div className="py-1.5 rounded-lg bg-white/10 text-center text-[8px] font-semibold text-blue-100">
          Inventario
        </div>
      </div>
    </div>
  );
}
