import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  ClipboardList,
  Home,
  LayoutGrid,
  Package,
  Plus,
  RefreshCw,
  ShoppingCart,
  Truck,
  X,
} from 'lucide-react';
import { useI18nStore } from '../i18n/translations';

/* ============================================================================
 * 1. SKELETON LOADER (Pattern #6 — Shimmer elegante en vez de spinner plano)
 * ============================================================================ */
export function SkeletonBox({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-slate-200/80 dark:bg-slate-800/80 ${className}`}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-wrap justify-between gap-3">
        <SkeletonBox className="h-9 w-64" />
        <SkeletonBox className="h-9 w-48" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <SkeletonBox key={n} className="h-32 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <SkeletonBox className="lg:col-span-8 h-80 rounded-2xl" />
        <SkeletonBox className="lg:col-span-4 h-80 rounded-2xl" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <SkeletonBox className="h-56 rounded-2xl" />
        <SkeletonBox className="h-56 rounded-2xl" />
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. BOTTOM SHEET (Pattern #2 — Hoja inferior deslizable para móvil)
 * ============================================================================ */
export function MobileBottomSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[80] md:hidden flex items-end bg-slate-950/60 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-h-[82vh] rounded-t-3xl border-t border-slate-200 dark:border-white/15 bg-white dark:bg-slate-950 shadow-2xl flex flex-col overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag pill */}
        <div className="pt-2.5 pb-1 flex justify-center">
          <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>
        <div className="px-5 py-2.5 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 pb-8">{children}</div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. SWIPE ACTIONS ROW (Pattern #3 — Deslizar a la izquierda revela acciones)
 * ============================================================================ */
export function SwipeableRow({
  children,
  actions,
}: {
  children: React.ReactNode;
  actions: Array<{ label: string; colorClass: string; onClick: () => void }>;
}) {
  const [offset, setOffset] = useState(0);
  const startXRef = useRef<number | null>(null);
  const maxReveal = Math.min(180, actions.length * 76);

  return (
    <div className="relative overflow-hidden rounded-xl">
      <div className="absolute inset-y-0 right-0 flex items-stretch">
        {actions.map((act) => (
          <button
            key={act.label}
            type="button"
            onClick={() => {
              setOffset(0);
              act.onClick();
            }}
            className={`px-3 text-[11px] font-bold text-white flex items-center justify-center ${act.colorClass}`}
          >
            {act.label}
          </button>
        ))}
      </div>
      <div
        onTouchStart={(e) => {
          startXRef.current = e.touches[0].clientX;
        }}
        onTouchMove={(e) => {
          if (startXRef.current === null) return;
          const dx = e.touches[0].clientX - startXRef.current;
          if (dx < 0) setOffset(Math.max(-maxReveal, dx));
          else if (offset < 0) setOffset(Math.min(0, offset + dx));
        }}
        onTouchEnd={() => {
          startXRef.current = null;
          setOffset((prev) => (prev < -maxReveal * 0.45 ? -maxReveal : 0));
        }}
        style={{ transform: `translateX(${offset}px)` }}
        className="relative transition-transform duration-150 bg-white dark:bg-slate-900"
      >
        {children}
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. SNAP CAROUSEL WITH DOTS (Pattern #5 — Carrusel deslizable con indicadores)
 * ============================================================================ */
export function SnapCarousel({ items }: { items: React.ReactNode[] }) {
  const [active, setActive] = useState(0);
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el || !el.clientWidth) return;
    const idx = Math.round(el.scrollLeft / (el.clientWidth * 0.85));
    setActive(Math.max(0, Math.min(items.length - 1, idx)));
  };

  return (
    <div className="space-y-2.5">
      <div
        ref={scrollerRef}
        onScroll={onScroll}
        className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-1 scrollbar-none"
      >
        {items.map((node, i) => (
          <div key={i} className="snap-center shrink-0 w-[86%] sm:w-[48%] lg:w-auto lg:flex-1">
            {node}
          </div>
        ))}
      </div>
      {items.length > 1 && (
        <div className="flex justify-center gap-1.5 lg:hidden">
          {items.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === active ? 'w-5 bg-sky-500' : 'w-1.5 bg-slate-300 dark:bg-slate-700'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 5. PULL TO REFRESH WRAPPER (Pattern #4 — Arrastrar hacia abajo en móvil)
 * ============================================================================ */
export function PullToRefreshContainer({
  onRefresh,
  children,
}: {
  onRefresh: () => void;
  children: React.ReactNode;
}) {
  const [pullDist, setPullDist] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  return (
    <div
      ref={containerRef}
      onTouchStart={(e) => {
        if ((containerRef.current?.scrollTop || 0) <= 0) {
          startY.current = e.touches[0].clientY;
        }
      }}
      onTouchMove={(e) => {
        if (startY.current === null || refreshing) return;
        const dy = e.touches[0].clientY - startY.current;
        if (dy > 8 && (containerRef.current?.scrollTop || 0) <= 0) {
          setPullDist(Math.min(72, dy * 0.45));
        }
      }}
      onTouchEnd={() => {
        startY.current = null;
        if (pullDist >= 48) {
          setRefreshing(true);
          onRefresh();
          window.setTimeout(() => {
            setRefreshing(false);
            setPullDist(0);
          }, 700);
        } else {
          setPullDist(0);
        }
      }}
      className="flex-1 h-full overflow-y-auto relative"
    >
      {(pullDist > 10 || refreshing) && (
        <div
          style={{ height: refreshing ? 42 : pullDist }}
          className="md:hidden flex items-center justify-center text-sky-500 transition-all overflow-hidden"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
        </div>
      )}
      {children}
    </div>
  );
}

/* ============================================================================
 * 6. MOBILE TAB BAR (Pattern #1 — Barra inferior fija para navegación táctil)
 * ============================================================================ */
export function MobileBottomTabBar({
  currentSlug,
  navTo,
  hasModule,
  onOpenMore,
}: {
  currentSlug: string | null;
  navTo: (slug: any) => string;
  hasModule: (mod: string) => boolean;
  onOpenMore: () => void;
}) {
  const lang = useI18nStore((s) => s.lang);
  const isEn = lang === 'en';

  const tabs = [
    hasModule('dashboard') && {
      slug: 'principal',
      label: isEn ? 'Home' : 'Inicio',
      icon: Home,
    },
    hasModule('pos') && {
      slug: 'punto-de-venta',
      label: 'POS',
      icon: ShoppingCart,
    },
    hasModule('inventory') && {
      slug: 'inventario',
      label: isEn ? 'Stock' : 'Stock',
      icon: Package,
    },
    hasModule('dashboard') && {
      slug: 'analitica',
      label: isEn ? 'BI' : 'BI',
      icon: BarChart3,
    },
  ].filter(Boolean) as Array<{ slug: string; label: string; icon: any }>;

  return (
    <nav
      data-guide-ignore="true"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 px-2 border-t border-slate-200/80 dark:border-white/10 bg-white/92 dark:bg-slate-950/92 backdrop-blur-xl flex items-center justify-around shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.25)]"
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = currentSlug === tab.slug;
        return (
          <Link
            key={tab.slug}
            to={navTo(tab.slug)}
            className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-2xl transition ${
              active
                ? 'text-sky-600 dark:text-sky-400 bg-sky-500/10 font-bold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Icon size={19} />
            <span className="text-[10px] leading-none">{tab.label}</span>
          </Link>
        );
      })}

      <button
        type="button"
        onClick={onOpenMore}
        className="flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-2xl text-slate-500 dark:text-slate-400 cursor-pointer"
      >
        <LayoutGrid size={19} />
        <span className="text-[10px] leading-none">{isEn ? 'More' : 'Más'}</span>
      </button>
    </nav>
  );
}

/* ============================================================================
 * 7. MOBILE SPEED DIAL FAB (Pattern #9 — Botón '+' expandible en acciones)
 * ============================================================================ */
export function MobileSpeedDial({
  navTo,
  hasModule,
}: {
  navTo: (slug: any) => string;
  hasModule: (mod: string) => boolean;
}) {
  const [open, setOpen] = useState(false);
  const lang = useI18nStore((s) => s.lang);
  const isEn = lang === 'en';

  const items = [
    hasModule('pos') && {
      label: isEn ? 'New Sale (POS)' : 'Nueva Venta (POS)',
      to: navTo('punto-de-venta'),
      icon: ShoppingCart,
      color: 'bg-sky-600',
    },
    hasModule('inventory') && {
      label: isEn ? 'Inventory' : 'Productos / Stock',
      to: navTo('inventario'),
      icon: Package,
      color: 'bg-emerald-600',
    },
    hasModule('purchases_expenses') && {
      label: isEn ? 'Purchases & Expenses' : 'Compras y Gastos',
      to: navTo('compras'),
      icon: Truck,
      color: 'bg-amber-600',
    },
    hasModule('commercial_docs') && {
      label: isEn ? 'Quotes / Orders' : 'Cotizaciones',
      to: navTo('cotizaciones'),
      icon: ClipboardList,
      color: 'bg-violet-600',
    },
  ].filter(Boolean) as Array<{ label: string; to: string; icon: any; color: string }>;

  if (items.length === 0) return null;

  return (
    <div data-guide-ignore="true" className="md:hidden fixed right-4 bottom-20 z-40 flex flex-col items-end gap-2">
      {open && (
        <div className="flex flex-col items-end gap-2 mb-1 animate-modal-in">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 pl-3 pr-2.5 py-2 rounded-full bg-slate-900/95 text-white text-xs font-semibold shadow-xl border border-white/10"
              >
                <span>{item.label}</span>
                <span className={`w-7 h-7 rounded-full ${item.color} flex items-center justify-center`}>
                  <Icon size={14} />
                </span>
              </Link>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={isEn ? 'Quick actions' : 'Acciones rápidas'}
        className={`w-12 h-12 rounded-full bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-xl shadow-blue-600/35 flex items-center justify-center transition-transform duration-200 cursor-pointer ${
          open ? 'rotate-45' : ''
        }`}
      >
        <Plus size={22} />
      </button>
    </div>
  );
}
