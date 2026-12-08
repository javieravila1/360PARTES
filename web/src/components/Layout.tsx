import { useEffect, useState } from 'react';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { useBusinessStore } from '../store/businessStore';
import { useAuthStore } from '../store/authStore';
import apiClient from '../api/client';
import {
  LogOut,
  ChevronDown,
  Store,
  Package,
  ShoppingCart,
  Users,
  Tag,
  FolderTree,
  Truck,
  LayoutDashboard,
  Settings,
  Sun,
  Moon,
  Undo2,
  Search,
  Shield,
  Sliders,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from 'lucide-react';
import { toast } from 'react-toastify';

interface Business {
  id: string;
  name: string;
  currency: string;
}

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Panel de Control',
  '/sales': 'Punto de Venta y Facturación',
  '/products': 'Inventario y Catálogo',
  '/inventory': 'Inventario y Catálogo',
  '/global-stock': 'Disponibilidad Global Multi-Sede',
  '/categories': 'Categorías',
  '/brands': 'Marcas',
  '/purchases': 'Compras, Caja y Gastos',
  '/customers': 'Directorio de Clientes',
  '/suppliers': 'Directorio de Proveedores',
  '/returns': 'Devoluciones',
  '/my-plan': 'Mi Plan, Permisos y Apariencia',
  '/config': 'Configuración y Sistema',
};

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const currentBusiness = useBusinessStore((state) => state.currentBusiness);
  const setCurrentBusiness = useBusinessStore((state) => state.setCurrentBusiness);
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const hasModule = useAuthStore((state) => state.hasModule);
  const fetchMe = useAuthStore((state) => state.fetchMe);

  const branding = user?.tenant_config?.branding;
  const brandName = branding?.brand_name || '360PARTES';
  const brandSub = branding?.brand_subtitle || 'Gestión comercial';
  const primaryColor = branding?.primary_color || '#0F4C81';
  const itemPlural = branding?.item_label_plural || 'Productos';
  const bizPlural = branding?.business_label_plural || 'Negocios';

  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark') || localStorage.getItem('theme') === 'dark';
    }
    return false;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!currentBusiness) {
      navigate('/businesses');
      return;
    }

    const fetchBusinesses = async () => {
      try {
        const response = await apiClient.get('/businesses/');
        setBusinesses(response.data.map((b: any) => b.business));
      } catch (error) {
        console.error('Error loading businesses', error);
      }
    };
    fetchBusinesses();

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl =
      apiClient.defaults.baseURL?.replace('http', 'ws') + '/ws' ||
      `${protocol}//${window.location.hostname}:8000/api/v1/ws`;

    const ws = new WebSocket(wsUrl);
    ws.onmessage = (event) => {
      if (event.data === 'all') {
        fetchMe();
      }
      if (event.data === currentBusiness.id || event.data === 'all') {
        window.dispatchEvent(new Event('db_updated'));
      }
    };

    return () => ws.close();
  }, [currentBusiness, navigate, fetchMe]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleBusinessSwitch = (business: Business) => {
    setCurrentBusiness(business);
    setDropdownOpen(false);
    window.dispatchEvent(new Event('db_updated'));
    toast.info(`Negocio activo: ${business.name}`);
  };

  if (!currentBusiness) return null;

  const pageTitle =
    Object.entries(ROUTE_TITLES).find(([k]) => location.pathname.startsWith(k))?.[1] || 'Operación';

  const NavItem = ({ to, icon: Icon, label }: { to: string; icon: any; label: string }) => {
    const isActive = location.pathname.startsWith(to);
    return (
      <Link
        to={to}
        title={!sidebarOpen ? label : ''}
        className={`relative flex items-center mx-2.5 my-0.5 rounded-md transition-colors text-[13.5px] font-medium ${
          sidebarOpen ? 'px-3 py-2.5 gap-3' : 'justify-center py-2.5 px-0'
        } ${
          isActive
            ? 'bg-white/12 text-white'
            : 'text-slate-300/80 hover:bg-white/6 hover:text-white'
        }`}
      >
        {isActive && (
          <span
            className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r"
            style={{ backgroundColor: primaryColor }}
          />
        )}
        <Icon size={17} className={isActive ? 'text-white shrink-0' : 'text-slate-400 shrink-0'} />
        {sidebarOpen && <span className="truncate">{label}</span>}
      </Link>
    );
  };

  const renderNavLinks = () => (
    <>
      {user?.is_superadmin && (
        <div className="mb-3 pb-3 border-b border-white/10">
          <NavItem to="/superadmin" icon={Shield} label="Panel SuperAdmin" />
        </div>
      )}

      {(hasModule('dashboard') || hasModule('pos')) && (
        <div className="mb-4">
          {sidebarOpen && (
            <div className="px-5 mb-1.5 text-[10px] font-mono-num uppercase tracking-[0.14em] text-slate-400/75">
              Operación
            </div>
          )}
          {hasModule('dashboard') && <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" />}
          {hasModule('pos') && <NavItem to="/sales" icon={ShoppingCart} label="Punto de Venta" />}
        </div>
      )}

      {(hasModule('inventory') || hasModule('availability') || hasModule('categories') || hasModule('brands')) && (
        <div className="mb-4">
          {sidebarOpen && (
            <div className="px-5 mb-1.5 text-[10px] font-mono-num uppercase tracking-[0.14em] text-slate-400/75">
              Inventario
            </div>
          )}
          {hasModule('inventory') && <NavItem to="/products" icon={Package} label={itemPlural} />}
          {hasModule('availability') && <NavItem to="/global-stock" icon={Search} label="Disponibilidad Global" />}
          {hasModule('categories') && <NavItem to="/categories" icon={FolderTree} label="Categorías" />}
          {hasModule('brands') && <NavItem to="/brands" icon={Tag} label="Marcas" />}
        </div>
      )}

      {(hasModule('purchases_expenses') || hasModule('debts') || hasModule('customers') || hasModule('suppliers') || hasModule('returns')) && (
        <div className="mb-4">
          {sidebarOpen && (
            <div className="px-5 mb-1.5 text-[10px] font-mono-num uppercase tracking-[0.14em] text-slate-400/75">
              Administración
            </div>
          )}
          {(hasModule('purchases_expenses') || hasModule('debts')) && (
            <NavItem to="/purchases" icon={Truck} label="Compras y Gastos" />
          )}
          {hasModule('customers') && <NavItem to="/customers" icon={Users} label="Clientes" />}
          {hasModule('suppliers') && <NavItem to="/suppliers" icon={Store} label="Proveedores" />}
          {hasModule('returns') && <NavItem to="/returns" icon={Undo2} label="Devoluciones" />}
        </div>
      )}
    </>
  );

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar Desktop — Riel arquitectónico sólido */}
      <aside
        className={`${sidebarOpen ? 'w-64' : 'w-[72px]'} hidden md:flex flex-col h-full shrink-0 border-r border-white/10 transition-all duration-200`}
        style={{ backgroundColor: 'var(--erp-sidebar)' }}
      >
        <div
          className={`h-16 flex items-center border-b border-white/10 shrink-0 ${
            sidebarOpen ? 'px-4 justify-between' : 'justify-center'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-9 h-9 rounded-md text-white flex items-center justify-center font-mono-num font-semibold text-xs shrink-0 overflow-hidden border border-white/15"
              style={{ backgroundColor: primaryColor }}
            >
              {branding?.logo_url ? (
                <img src={branding.logo_url} alt={brandName} className="w-full h-full object-cover" />
              ) : (
                brandName.substring(0, 3).toUpperCase()
              )}
            </div>
            {sidebarOpen && (
              <div className="min-w-0">
                <div className="font-semibold text-sm text-white truncate tracking-tight leading-tight">
                  {brandName}
                </div>
                <div className="text-[11px] text-slate-400 truncate leading-tight">{brandSub}</div>
              </div>
            )}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 overflow-x-hidden">{renderNavLinks()}</nav>

        <div className="p-2.5 border-t border-white/10 space-y-1 shrink-0">
          <NavItem to="/my-plan" icon={Sliders} label="Mi Plan y Apariencia" />
          <NavItem to="/config" icon={Settings} label="Configuración" />
        </div>
      </aside>

      {/* Drawer Móvil */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="w-72 h-full flex flex-col border-r border-white/10 shadow-2xl"
            style={{ backgroundColor: 'var(--erp-sidebar)' }}
          >
            <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
              <span className="font-semibold text-white text-sm truncate">{brandName}</span>
              <button onClick={() => setMobileMenuOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X size={20} />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto py-4">{renderNavLinks()}</nav>
            <div className="p-2.5 border-t border-white/10 space-y-1">
              <NavItem to="/my-plan" icon={Sliders} label="Mi Plan y Apariencia" />
              <NavItem to="/config" icon={Settings} label="Configuración" />
            </div>
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Área Principal */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Topbar de Precisión */}
        <header
          className="h-14 flex items-center justify-between px-4 sm:px-6 border-b shrink-0 z-20"
          style={{
            backgroundColor: darkMode ? 'var(--erp-surface-dark)' : 'var(--erp-surface)',
            borderColor: darkMode ? 'var(--erp-border-dark)' : 'var(--erp-border-light)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden"
              title="Menú"
            >
              <Menu size={19} />
            </button>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-1.5 rounded-md text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition hidden md:block"
              title={sidebarOpen ? 'Contraer barra lateral' : 'Expandir barra lateral'}
            >
              {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
            </button>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-semibold tracking-tight truncate">{pageTitle}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition"
              title="Cambiar modo claro/oscuro"
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {/* Selector de Negocio */}
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 hover:border-slate-400 transition text-sm"
              >
                <Store size={15} style={{ color: primaryColor }} />
                <span className="font-medium max-w-[130px] sm:max-w-[200px] truncate">
                  {currentBusiness.name}
                </span>
                <ChevronDown size={14} className="text-slate-400" />
              </button>

              {dropdownOpen && (
                <div className="absolute top-full right-0 mt-2 w-72 floating-container py-1.5 z-50">
                  <div className="px-3.5 py-2 border-b border-slate-200/70 dark:border-slate-800">
                    <div className="text-[10px] font-mono-num uppercase tracking-widest text-slate-400">
                      Cambiar {bizPlural.toLowerCase()}
                    </div>
                  </div>
                  <div className="py-1 px-1.5 max-h-64 overflow-y-auto">
                    {businesses.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => handleBusinessSwitch(b)}
                        className={`w-full text-left flex items-center justify-between px-3 py-2 rounded-md text-sm transition ${
                          b.id === currentBusiness.id
                            ? 'font-semibold text-white'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                        style={b.id === currentBusiness.id ? { backgroundColor: primaryColor } : undefined}
                      >
                        <span className="truncate flex items-center gap-2">
                          <Store size={14} /> {b.name}
                        </span>
                        <span className="font-mono-num text-[10px] opacity-75">{b.currency}</span>
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-slate-200/70 dark:border-slate-800 pt-1.5 px-1.5">
                    <Link
                      to="/businesses"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-3 py-2 rounded-md text-xs font-semibold text-center hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      style={{ color: primaryColor }}
                    >
                      Ver todos los {bizPlural.toLowerCase()}
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={handleLogout}
              className="p-2 rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 hover:border-rose-300 transition"
              title="Cerrar sesión"
            >
              <LogOut size={16} />
            </button>
          </div>
        </header>

        {/* Contenido */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
