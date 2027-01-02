import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Building2,
  ClipboardList,
  Compass,
  CreditCard,
  FileText,
  Globe,
  Home,
  KeyRound,
  Layers,
  MapPin,
  Moon,
  Package,
  Search,
  Settings,
  Shield,
  ShoppingCart,
  Sliders,
  Store,
  Sun,
  Truck,
  Undo2,
  Users,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useBusinessStore } from '../store/businessStore';
import { useI18nStore } from '../i18n/translations';
import { businessPath } from '../utils/routes';
import { startScreenButtonGuide } from './InteractivePageGuide';

interface CommandItem {
  id: string;
  label: string;
  category: string;
  keywords: string;
  icon: any;
  shortcut?: string;
  onRun: () => void;
}

export function openCommandPalette() {
  window.dispatchEvent(new CustomEvent('erp-open-command-palette'));
}

/**
 * Trigger compacta estilo Agentix (`Q Search [Ctrl+K]`) para la barra superior (Web y Escritorio).
 */
export function CommandPaletteTrigger() {
  const lang = useI18nStore((s) => s.lang);
  const isEn = lang === 'en';
  return (
    <button
      type="button"
      data-guide-ignore="true"
      onClick={() => openCommandPalette()}
      title={isEn ? 'Quick search & commands (Ctrl+K)' : 'Búsqueda rápida y comandos (Ctrl+K)'}
      className="hidden md:flex items-center gap-2 px-3 py-1.5 liquid-glass-pill text-xs text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
    >
      <Search size={13} className="text-sky-500 shrink-0" />
      <span className="text-[11.5px] font-medium">{isEn ? 'Search...' : 'Buscar...'}</span>
      <kbd className="ml-1 px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-white/10 text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-300">
        Ctrl+K
      </kbd>
    </button>
  );
}

/**
 * Paleta de Comandos Global (`Ctrl+K` / `⌘K`) inspirada en Agentix / Linear / VS Code.
 * Funciona en toda la app Web y Escritorio Windows.
 */
export default function CommandPalette() {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const hasModule = useAuthStore((s) => s.hasModule);
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);
  const lang = useI18nStore((s) => s.lang);
  const toggleLang = useI18nStore((s) => s.toggleLang);
  const isEn = lang === 'en';

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        if (!isAuthenticated) return;
        e.preventDefault();
        setOpen((v) => !v);
        setQuery('');
        setSelectedIdx(0);
      }
    };
    const onOpenEvt = () => {
      setOpen(true);
      setQuery('');
      setSelectedIdx(0);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('erp-open-command-palette', onOpenEvt);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('erp-open-command-palette', onOpenEvt);
    };
  }, [isAuthenticated]);

  const commands = useMemo<CommandItem[]>(() => {
    const list: CommandItem[] = [];
    const bid = currentBusiness?.id;
    const go = (slug: string) => {
      if (bid) navigate(businessPath(bid, slug));
      else navigate('/businesses');
    };

    if (bid) {
      if (hasModule('dashboard')) {
        list.push(
          {
            id: 'nav-home',
            label: isEn ? 'Home Hub' : 'Inicio (Principal)',
            category: isEn ? 'Navigation' : 'Navegación',
            keywords: 'inicio home principal resumen',
            icon: Home,
            onRun: () => go('principal'),
          },
          {
            id: 'nav-analytics',
            label: isEn ? 'BI Analytics & Finance' : 'Analítica BI y Finanzas',
            category: isEn ? 'Navigation' : 'Navegación',
            keywords: 'analitica dashboard finanzas graficas kpi heatmap',
            icon: BarChart3,
            onRun: () => go('analitica'),
          }
        );
      }
      if (hasModule('bi_builder')) {
        list.push({
          id: 'nav-bi',
          label: isEn ? 'Visual BI Report Builder' : 'Constructor Visual de Reportes BI',
          category: isEn ? 'Navigation' : 'Navegación',
          keywords: 'bi reportes constructor graficos pivot tablero arrastrar',
          icon: Layers,
          onRun: () => go('reportes-bi'),
        });
      }
      if (hasModule('pos')) {
        list.push({
          id: 'nav-pos',
          label: isEn ? 'Point of Sale (POS)' : 'Punto de Venta (POS)',
          category: isEn ? 'Navigation' : 'Navegación',
          keywords: 'pos ventas vender cobrar factura caja ticket',
          icon: ShoppingCart,
          shortcut: 'POS',
          onRun: () => go('punto-de-venta'),
        });
      }
      if (hasModule('inventory')) {
        list.push({
          id: 'nav-inv',
          label: isEn ? 'Inventory & Products' : 'Inventario y Productos',
          category: isEn ? 'Navigation' : 'Navegación',
          keywords: 'inventario productos stock lotes sku catalogo',
          icon: Package,
          onRun: () => go('inventario'),
        });
      }
      if (hasModule('purchases_expenses')) {
        list.push({
          id: 'nav-purchases',
          label: isEn ? 'Purchases, Cash & Expenses' : 'Compras, Caja y Gastos',
          category: isEn ? 'Navigation' : 'Navegación',
          keywords: 'compras gastos caja egresos',
          icon: Truck,
          onRun: () => go('compras'),
        });
      }
      if (hasModule('customers')) {
        list.push({
          id: 'nav-customers',
          label: isEn ? 'Customers & Credit' : 'Clientes y Cartera',
          category: isEn ? 'Navigation' : 'Navegación',
          keywords: 'clientes cartera creditos puntos',
          icon: Users,
          onRun: () => go('clientes'),
        });
      }
      if (hasModule('commercial_docs')) {
        list.push({
          id: 'nav-quotes',
          label: isEn ? 'Quotes, Orders & Warranties' : 'Cotizaciones, Órdenes y Garantías',
          category: isEn ? 'Navigation' : 'Navegación',
          keywords: 'cotizaciones ordenes remisiones garantias kanban',
          icon: ClipboardList,
          onRun: () => go('cotizaciones'),
        });
      }
      if (hasModule('returns')) {
        list.push({
          id: 'nav-returns',
          label: isEn ? 'Returns' : 'Devoluciones',
          category: isEn ? 'Navigation' : 'Navegación',
          keywords: 'devoluciones revertir venta',
          icon: Undo2,
          onRun: () => go('devoluciones'),
        });
      }
      if (hasModule('online_payments')) {
        list.push({
          id: 'nav-payments',
          label: isEn ? 'Online Payments & QR Links' : 'Pagos Online y Links QR',
          category: isEn ? 'Navigation' : 'Navegación',
          keywords: 'pagos online qr wompi links',
          icon: CreditCard,
          onRun: () => go('pagos-online'),
        });
      }
      if (hasModule('electronic_invoicing')) {
        list.push({
          id: 'nav-dian',
          label: isEn ? 'Electronic Invoicing (DIAN)' : 'Facturación Electrónica DIAN / Factus',
          category: isEn ? 'Navigation' : 'Navegación',
          keywords: 'dian factus factura electronica cufe xml',
          icon: FileText,
          onRun: () => go('facturacion-dian'),
        });
      }
      if (hasModule('geo_maps')) {
        list.push({
          id: 'nav-map',
          label: isEn ? 'Branch Map' : 'Mapa de Sedes',
          category: isEn ? 'Navigation' : 'Navegación',
          keywords: 'mapa sedes gps ubicacion',
          icon: MapPin,
          onRun: () => go('mapa-sedes'),
        });
      }
      if (!user?.is_employee || user?.is_superadmin) {
        list.push({
          id: 'nav-roles',
          label: isEn ? 'Roles & Permissions' : 'Roles y Permisos del Equipo',
          category: isEn ? 'Administration' : 'Administración',
          keywords: 'roles permisos empleados cajero bodeguero',
          icon: KeyRound,
          onRun: () => go('roles-permisos'),
        });
      }
      list.push(
        {
          id: 'nav-plan',
          label: isEn ? 'My Plan & Appearance' : 'Mi Plan, Marca y Apariencia',
          category: isEn ? 'Administration' : 'Administración',
          keywords: 'plan logo colores tema apariencia marca',
          icon: Sliders,
          onRun: () => go('mi-plan'),
        },
        {
          id: 'nav-config',
          label: isEn ? 'Settings Center' : 'Centro de Configuración',
          category: isEn ? 'Administration' : 'Administración',
          keywords: 'configuracion ajustes iva ticket backup smtp',
          icon: Settings,
          onRun: () => go('configuracion'),
        }
      );
    }

    list.push({
      id: 'act-branches',
      label: isEn ? 'Switch Branch / All Businesses' : 'Cambiar de Sede / Ver Mis Negocios',
      category: isEn ? 'Quick Actions' : 'Acciones Rápidas',
      keywords: 'sedes negocios sucursales cambiar',
      icon: Store,
      onRun: () => navigate('/businesses'),
    });

    if (user?.is_superadmin) {
      list.push({
        id: 'act-superadmin',
        label: isEn ? 'SuperAdmin Console' : 'Panel SuperAdmin Global',
        category: isEn ? 'Administration' : 'Administración',
        keywords: 'superadmin plataforma duenos planes auditoria',
        icon: Shield,
        onRun: () => navigate('/superadmin'),
      });
    }

    list.push(
      {
        id: 'act-theme',
        label: isEn ? 'Toggle Dark / Light Mode' : 'Alternar Tema Oscuro / Claro',
        category: isEn ? 'Quick Actions' : 'Acciones Rápidas',
        keywords: 'tema oscuro claro dark light',
        icon: document.documentElement.classList.contains('dark') ? Sun : Moon,
        onRun: () => {
          const root = document.documentElement;
          const nextDark = !root.classList.contains('dark');
          root.classList.toggle('dark', nextDark);
          localStorage.setItem('theme', nextDark ? 'dark' : 'light');
        },
      },
      {
        id: 'act-lang',
        label: isEn ? 'Switch Language to Español (ES)' : 'Cambiar Idioma a English (EN)',
        category: isEn ? 'Quick Actions' : 'Acciones Rápidas',
        keywords: 'idioma language ingles espanol es en',
        icon: Globe,
        onRun: () => toggleLang(),
      },
      {
        id: 'act-guide',
        label: isEn ? 'Start Step-by-Step Screen Guide' : 'Iniciar Guía Paso a Paso de esta Pantalla',
        category: isEn ? 'Quick Actions' : 'Acciones Rápidas',
        keywords: 'guia ayuda botones tutorial guide help',
        icon: Compass,
        onRun: () => window.setTimeout(() => startScreenButtonGuide(), 120),
      },
      {
        id: 'act-new-branch',
        label: isEn ? 'Create New Branch / Store' : 'Crear Nueva Sede / Sucursal',
        category: isEn ? 'Quick Actions' : 'Acciones Rápidas',
        keywords: 'crear sede sucursal nueva tienda',
        icon: Building2,
        onRun: () => navigate('/businesses/new'),
      }
    );

    return list;
  }, [currentBusiness?.id, hasModule, isEn, navigate, toggleLang, user]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.keywords.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    if (!open) return;
    const onNav = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[selectedIdx]) {
        e.preventDefault();
        const item = filtered[selectedIdx];
        setOpen(false);
        item.onRun();
      }
    };
    window.addEventListener('keydown', onNav);
    return () => window.removeEventListener('keydown', onNav);
  }, [open, filtered, selectedIdx]);

  if (!open || !isAuthenticated) return null;

  return (
    <div
      data-page-guide-overlay="true"
      className="fixed inset-0 z-[96] flex items-start justify-center pt-[12vh] px-4 bg-slate-950/65 backdrop-blur-sm animate-fade-in"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-slate-200/80 dark:border-white/15 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl shadow-2xl overflow-hidden animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200/70 dark:border-slate-800">
          <Search size={17} className="text-sky-500 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIdx(0);
            }}
            placeholder={
              isEn
                ? 'Jump to any module, report, or action...'
                : 'Ir a cualquier módulo, reporte o acción rápida...'
            }
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white outline-none placeholder:text-slate-400"
          />
          <kbd className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-500">
            ESC
          </kbd>
        </div>

        <div className="max-h-[56vh] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              {isEn ? `No commands found for "${query}"` : `Sin resultados para "${query}"`}
            </div>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const active = idx === selectedIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIdx(idx)}
                  onClick={() => {
                    setOpen(false);
                    item.onRun();
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 transition cursor-pointer ${
                    active
                      ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-sky-500 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <Icon size={15} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-[13px] font-semibold truncate">{item.label}</p>
                      <p className="text-[10px] text-slate-400">{item.category}</p>
                    </div>
                  </div>
                  {item.shortcut && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                      {item.shortcut}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-slate-200/70 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex items-center justify-between text-[10.5px] text-slate-400">
          <span>↑↓ {isEn ? 'navigate' : 'navegar'} · ↵ {isEn ? 'open' : 'abrir'}</span>
          <span>360PARTES Command Palette</span>
        </div>
      </div>
    </div>
  );
}
