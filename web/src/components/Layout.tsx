import { useEffect, useState } from 'react';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { useBusinessStore } from '../store/businessStore';
import { useAuthStore } from '../store/authStore';
import apiClient from '../api/client';
import {
  LogOut,
  ChevronDown,
  ChevronRight,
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
  BarChart3,
  Layers,
  Briefcase,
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

type SectionKey = 'operation' | 'inventory' | 'management' | 'system';

const DEFAULT_SECTIONS: Record<SectionKey, boolean> = {
  operation: true,
  inventory: true,
  management: false,
  system: false,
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
  const [bizSearch, setBizSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>(() => {
    try {
      const saved = localStorage.getItem('erp_sidebar_sections_v2');
      if (saved) return { ...DEFAULT_SECTIONS, ...JSON.parse(saved) };
    } catch {
      // fallback
    }
    return { ...DEFAULT_SECTIONS };
  });

  const toggleSection = (key: SectionKey) => {
    setOpenSections((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem('erp_sidebar_sections_v2', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const getActiveSection = (pathname: string): SectionKey | null => {
    if (pathname.startsWith('/dashboard') || pathname.startsWith('/sales')) return 'operation';
    if (
      pathname.startsWith('/products') ||
      pathname.startsWith('/inventory') ||
      pathname.startsWith('/global-stock') ||
      pathname.startsWith('/categories') ||
      pathname.startsWith('/brands')
    ) {
      return 'inventory';
    }
    if (
      pathname.startsWith('/purchases') ||
      pathname.startsWith('/customers') ||
      pathname.startsWith('/suppliers') ||
      pathname.startsWith('/returns')
    ) {
      return 'management';
    }
    if (
      pathname.startsWith('/superadmin') ||
      pathname.startsWith('/my-plan') ||
      pathname.startsWith('/config')
    ) {
      return 'system';
    }
    return null;
  };

  const activeSection = getActiveSection(location.pathname);

  // Auto-desplegar la sección correspondiente a la ruta activa
  useEffect(() => {
    if (!activeSection) return;
    setOpenSections((prev) => (prev[activeSection] ? prev : { ...prev, [activeSection]: true }));
  }, [activeSection]);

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
    const syncFromDom = () => {
      const isDarkNow = document.documentElement.classList.contains('dark');
      setDarkMode((prev) => (prev === isDarkNow ? prev : isDarkNow));
    };
    window.addEventListener('erp-theme-sync', syncFromDom);
    return () => window.removeEventListener('erp-theme-sync', syncFromDom);
  }, []);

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
    setBizSearch('');
    window.dispatchEvent(new Event('db_updated'));
    toast.info(`Negocio activo: ${business.name}`);
  };

  if (!currentBusiness) return null;

  const pageTitle =
    Object.entries(ROUTE_TITLES).find(([k]) => location.pathname.startsWith(k))?.[1] || 'Operación';

  const filteredBusinesses = businesses.filter((b) =>
    b.name.toLowerCase().includes(bizSearch.trim().toLowerCase())
  );

  const userFullName =
    `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || user?.email || 'Usuario';
  const userInitials = (() => {
    const f = user?.first_name?.trim()?.[0] || '';
    const l = user?.last_name?.trim()?.[0] || '';
    if (f || l) return `${f}${l}`.toUpperCase();
    return (user?.email?.substring(0, 2) || 'US').toUpperCase();
  })();
  const userRoleLabel = user?.is_superadmin
    ? 'SuperAdmin'
    : user?.is_employee || user?.is_staff_only
      ? 'Encargado'
      : 'Propietario';

  const NavItem = ({
    to,
    icon: Icon,
    label,
    expanded,
  }: {
    to: string;
    icon: any;
    label: string;
    expanded: boolean;
  }) => {
    const isActive =
      to === '/products'
        ? location.pathname.startsWith('/products') || location.pathname.startsWith('/inventory')
        : location.pathname.startsWith(to);

    if (!expanded) {
      return (
        <Link
          to={to}
          title={label}
          className={`w-10 h-10 mx-auto rounded-xl flex items-center justify-center transition-all duration-150 ${
            isActive
              ? 'text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
          }`}
          style={
            isActive
              ? {
                  backgroundColor: primaryColor,
                  boxShadow: `0 6px 16px -4px ${primaryColor}80`,
                }
              : undefined
          }
        >
          <Icon size={17} strokeWidth={isActive ? 2.1 : 1.8} />
        </Link>
      );
    }

    return (
      <Link
        to={to}
        className={`group flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] transition-all duration-150 ${
          isActive
            ? 'text-white font-semibold'
            : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.05] font-normal'
        }`}
        style={
          isActive
            ? {
                backgroundColor: primaryColor,
                boxShadow: `0 6px 16px -4px ${primaryColor}85`,
              }
            : undefined
        }
      >
        <Icon
          size={15}
          strokeWidth={isActive ? 2.1 : 1.8}
          className={`shrink-0 transition-colors ${
            isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-200'
          }`}
        />
        <span className="truncate">{label}</span>
      </Link>
    );
  };

  const NavSection = ({
    sectionKey,
    title,
    icon: Icon,
    children,
    visible,
    expanded,
  }: {
    sectionKey: SectionKey;
    title: string;
    icon: any;
    children: React.ReactNode;
    visible: boolean;
    expanded: boolean;
  }) => {
    if (!visible) return null;
    const isOpen = openSections[sectionKey];
    const hasActiveChild = activeSection === sectionKey;

    if (!expanded) {
      return (
        <div className="py-1.5 space-y-1.5 border-b border-white/[0.07] last:border-b-0">
          {children}
        </div>
      );
    }

    return (
      <div className="mb-1">
        <button
          type="button"
          onClick={() => toggleSection(sectionKey)}
          className={`group w-full px-3 py-2.5 rounded-xl flex items-center justify-between transition-all duration-150 cursor-pointer ${
            hasActiveChild && !isOpen
              ? 'bg-white/[0.06] text-white'
              : 'text-slate-200 hover:bg-white/[0.05] hover:text-white'
          }`}
        >
          <span className="flex items-center gap-3 min-w-0">
            <Icon
              size={18}
              strokeWidth={1.8}
              className={`shrink-0 transition-colors ${
                isOpen || hasActiveChild
                  ? 'text-slate-200'
                  : 'text-slate-400 group-hover:text-slate-200'
              }`}
            />
            <span
              className={`text-[13.5px] truncate tracking-[-0.005em] ${
                isOpen || hasActiveChild ? 'font-semibold text-white' : 'font-medium text-slate-200/90'
              }`}
            >
              {title}
            </span>
          </span>
          <span className="flex items-center gap-1.5 shrink-0">
            {hasActiveChild && !isOpen && (
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: primaryColor }}
              />
            )}
            {isOpen ? (
              <ChevronDown
                size={15}
                className="text-slate-400 group-hover:text-slate-200 transition-transform"
              />
            ) : (
              <ChevronRight
                size={15}
                className="text-slate-500 group-hover:text-slate-300 transition-transform"
              />
            )}
          </span>
        </button>

        {isOpen && (
          <div className="ml-[21px] pl-3.5 border-l border-white/[0.11] space-y-1 mt-1 mb-2">
            {children}
          </div>
        )}
      </div>
    );
  };

  const opCount = (hasModule('dashboard') ? 1 : 0) + (hasModule('pos') ? 1 : 0);
  const invCount =
    (hasModule('inventory') ? 1 : 0) +
    (hasModule('availability') ? 1 : 0) +
    (hasModule('categories') ? 1 : 0) +
    (hasModule('brands') ? 1 : 0);
  const mgmtCount =
    (hasModule('purchases_expenses') || hasModule('debts') ? 1 : 0) +
    (hasModule('customers') ? 1 : 0) +
    (hasModule('suppliers') ? 1 : 0) +
    (hasModule('returns') ? 1 : 0);

  const renderNavLinks = (expanded: boolean) => (
    <div className={expanded ? 'px-2.5 space-y-0.5' : 'px-2 space-y-1'}>
      <NavSection
        sectionKey="operation"
        title="Operación"
        icon={BarChart3}
        visible={opCount > 0}
        expanded={expanded}
      >
        {hasModule('dashboard') && (
          <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" expanded={expanded} />
        )}
        {hasModule('pos') && (
          <NavItem to="/sales" icon={ShoppingCart} label="Punto de Venta" expanded={expanded} />
        )}
      </NavSection>

      <NavSection
        sectionKey="inventory"
        title="Inventario"
        icon={Layers}
        visible={invCount > 0}
        expanded={expanded}
      >
        {hasModule('inventory') && (
          <NavItem to="/products" icon={Package} label={itemPlural} expanded={expanded} />
        )}
        {hasModule('availability') && (
          <NavItem to="/global-stock" icon={Search} label="Disponibilidad Global" expanded={expanded} />
        )}
        {hasModule('categories') && (
          <NavItem to="/categories" icon={FolderTree} label="Categorías" expanded={expanded} />
        )}
        {hasModule('brands') && (
          <NavItem to="/brands" icon={Tag} label="Marcas" expanded={expanded} />
        )}
      </NavSection>

      <NavSection
        sectionKey="management"
        title="Administración"
        icon={Briefcase}
        visible={mgmtCount > 0}
        expanded={expanded}
      >
        {(hasModule('purchases_expenses') || hasModule('debts')) && (
          <NavItem to="/purchases" icon={Truck} label="Compras y Gastos" expanded={expanded} />
        )}
        {hasModule('customers') && (
          <NavItem to="/customers" icon={Users} label="Clientes" expanded={expanded} />
        )}
        {hasModule('suppliers') && (
          <NavItem to="/suppliers" icon={Store} label="Proveedores" expanded={expanded} />
        )}
        {hasModule('returns') && (
          <NavItem to="/returns" icon={Undo2} label="Devoluciones" expanded={expanded} />
        )}
      </NavSection>

      <NavSection
        sectionKey="system"
        title="Sistema"
        icon={Settings}
        visible={true}
        expanded={expanded}
      >
        {user?.is_superadmin && (
          <NavItem to="/superadmin" icon={Shield} label="Panel SuperAdmin" expanded={expanded} />
        )}
        <NavItem to="/my-plan" icon={Sliders} label="Mi Plan y Apariencia" expanded={expanded} />
        <NavItem to="/config" icon={Settings} label="Configuración" expanded={expanded} />
      </NavSection>
    </div>
  );

  const renderUserCard = (expanded: boolean) => (
    <div className="p-3 border-t border-white/[0.07] shrink-0">
      <Link
        to="/my-plan"
        title={!expanded ? `${userFullName} (${userRoleLabel})` : undefined}
        className={`flex items-center rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-all duration-150 ${
          expanded ? 'gap-3 p-2.5' : 'justify-center p-1.5'
        }`}
      >
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 border"
          style={{
            backgroundColor: `${primaryColor}38`,
            borderColor: `${primaryColor}70`,
          }}
        >
          {userInitials}
        </div>
        {expanded && (
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold text-white truncate leading-tight">
              {userFullName}
            </div>
            <div className="text-[11px] text-slate-400 truncate leading-tight mt-0.5">
              {userRoleLabel} · {brandName}
            </div>
          </div>
        )}
      </Link>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar Desktop — Estilo acordeón jerárquico con iconos y guía vertical */}
      <aside
        className={`${sidebarOpen ? 'w-[264px]' : 'w-[74px]'} hidden md:flex flex-col h-full shrink-0 border-r border-white/[0.08] transition-all duration-200 select-none`}
        style={{ backgroundColor: 'var(--erp-sidebar)' }}
      >
        <div
          className={`h-[72px] flex items-center border-b border-white/[0.07] shrink-0 ${
            sidebarOpen ? 'px-4 justify-between' : 'justify-center px-2'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl text-white flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden border border-white/15"
              style={{
                backgroundColor: primaryColor,
                boxShadow: `0 6px 18px -4px ${primaryColor}75`,
              }}
            >
              {branding?.logo_url ? (
                <img src={branding.logo_url} alt={brandName} className="w-full h-full object-cover" />
              ) : (
                brandName.substring(0, 3).toUpperCase()
              )}
            </div>
            {sidebarOpen && (
              <div className="min-w-0">
                <div className="font-bold text-[15px] text-white truncate tracking-tight leading-tight">
                  {brandName}
                </div>
                <div className="text-[11.5px] text-slate-400 truncate leading-snug mt-0.5">
                  {brandSub}
                </div>
              </div>
            )}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 sidebar-scroll">
          {renderNavLinks(sidebarOpen)}
        </nav>

        {renderUserCard(sidebarOpen)}
      </aside>

      {/* Drawer Móvil */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="w-[276px] h-full flex flex-col border-r border-white/[0.08] shadow-2xl select-none"
            style={{ backgroundColor: 'var(--erp-sidebar)' }}
          >
            <div className="h-[72px] px-4 flex items-center justify-between border-b border-white/[0.07] shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-xl text-white flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden border border-white/15"
                  style={{
                    backgroundColor: primaryColor,
                    boxShadow: `0 6px 18px -4px ${primaryColor}75`,
                  }}
                >
                  {branding?.logo_url ? (
                    <img src={branding.logo_url} alt={brandName} className="w-full h-full object-cover" />
                  ) : (
                    brandName.substring(0, 3).toUpperCase()
                  )}
                </div>
                <div className="min-w-0">
                  <div className="font-bold text-[15px] text-white truncate tracking-tight leading-tight">
                    {brandName}
                  </div>
                  <div className="text-[11.5px] text-slate-400 truncate leading-snug mt-0.5">
                    {brandSub}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/[0.06] transition"
              >
                <X size={19} />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 sidebar-scroll">
              {renderNavLinks(true)}
            </nav>
            {renderUserCard(true)}
          </div>
          <div className="flex-1 bg-black/55 backdrop-blur-xs" onClick={() => setMobileMenuOpen(false)} />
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

            {/* Selector de Negocio con búsqueda integrada */}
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
                  <div className="px-3 py-2 border-b border-slate-200/70 dark:border-slate-800 space-y-2">
                    <div className="text-[10px] font-mono-num uppercase tracking-widest text-slate-400">
                      Cambiar {bizPlural.toLowerCase()}
                    </div>
                    <div className="relative">
                      <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={bizSearch}
                        onChange={(e) => setBizSearch(e.target.value)}
                        placeholder={`Buscar ${bizPlural.toLowerCase()}...`}
                        className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 outline-none focus:border-[var(--brand-primary)]"
                        autoFocus
                      />
                    </div>
                  </div>
                  <div className="py-1 px-1.5 max-h-64 overflow-y-auto">
                    {filteredBusinesses.length === 0 ? (
                      <div className="px-3 py-4 text-center text-xs text-slate-400">Sin coincidencias</div>
                    ) : (
                      filteredBusinesses.map((b) => (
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
                      ))
                    )}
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
