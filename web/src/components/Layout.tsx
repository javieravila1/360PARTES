import { useEffect, useRef, useState } from 'react';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { useBusinessStore } from '../store/businessStore';
import { useAuthStore } from '../store/authStore';
import apiClient from '../api/client';
import ThemeCustomizerPopover from './ThemeCustomizerPopover';
import NotificationBell from './NotificationBell';
import UserProfileMenu from './UserProfileMenu';
import {
  SidebarBrandHeader,
  SidebarBusinessAvatar,
  SidebarPillItem,
  SidebarTreeGroup,
} from './SidebarNavPrimitives';
import {
  ChevronDown,
  ChevronUp,
  Store,
  Package,
  ShoppingCart,
  Users,
  Tag,
  FolderTree,
  Truck,
  Home,
  Settings,
  Undo2,
  Search,
  Shield,
  Sliders,
  Menu,
  Layers,
  Briefcase,
  MoreHorizontal,
  CreditCard,
  FileText,
  MapPin,
  BarChart3,
} from 'lucide-react';
import { toast } from 'react-toastify';

interface Business {
  id: string;
  name: string;
  currency: string;
}

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Inicio',
  '/analytics': 'Analítica BI y Finanzas',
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
  '/payment-links': 'Pagos Online y Links QR',
  '/electronic-invoicing': 'Facturación Electrónica (DIAN / Factus)',
  '/geo-map': 'Mapa de Sedes y Stock Cercano',
  '/my-plan': 'Mi Plan, Permisos y Apariencia',
  '/config': 'Configuración y Sistema',
};

type SectionKey = 'inventory' | 'management' | 'businesses' | 'system';

const DEFAULT_SECTIONS: Record<SectionKey, boolean> = {
  inventory: true,
  management: true,
  businesses: true,
  system: true,
};

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const currentBusiness = useBusinessStore((state) => state.currentBusiness);
  const setCurrentBusiness = useBusinessStore((state) => state.setCurrentBusiness);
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
  const bizDropdownRef = useRef<HTMLDivElement | null>(null);
  const [bizSearch, setBizSearch] = useState('');
  const [showAllSidebarBiz, setShowAllSidebarBiz] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>(() => {
    try {
      const saved = localStorage.getItem('erp_sidebar_sections_v3');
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
        localStorage.setItem('erp_sidebar_sections_v3', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const getActiveSection = (pathname: string): SectionKey | null => {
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
      pathname.startsWith('/returns') ||
      pathname.startsWith('/payment-links') ||
      pathname.startsWith('/electronic-invoicing') ||
      pathname.startsWith('/geo-map')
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

  useEffect(() => {
    if (!dropdownOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (bizDropdownRef.current && !bizDropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [dropdownOpen]);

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

  const isRouteActive = (to: string) =>
    to === '/products'
      ? location.pathname.startsWith('/products') || location.pathname.startsWith('/inventory')
      : location.pathname.startsWith(to);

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

  const visibleSidebarBusinesses = showAllSidebarBiz ? businesses : businesses.slice(0, 5);

  const renderNavLinks = (expanded: boolean) => (
    <div className={expanded ? 'px-2.5 space-y-0.5' : 'px-2 space-y-1'}>
      {/* Accesos principales directos (estilo Principal / Shorts de YouTube) */}
      {hasModule('dashboard') && (
        <SidebarPillItem
          to="/dashboard"
          icon={Home}
          label="Principal"
          active={isRouteActive('/dashboard')}
          expanded={expanded}
          primaryColor={primaryColor}
        />
      )}
      {hasModule('dashboard') && (
        <SidebarPillItem
          to="/analytics"
          icon={BarChart3}
          label="Analítica BI"
          active={isRouteActive('/analytics')}
          expanded={expanded}
          primaryColor={primaryColor}
        />
      )}
      {hasModule('pos') && (
        <SidebarPillItem
          to="/sales"
          icon={ShoppingCart}
          label="Punto de Venta"
          active={isRouteActive('/sales')}
          expanded={expanded}
          primaryColor={primaryColor}
        />
      )}

      {/* Inventario con guía vertical curva */}
      {invCount > 0 && (
        <SidebarTreeGroup
          title="Inventario"
          icon={Layers}
          isOpen={openSections.inventory}
          onToggle={() => toggleSection('inventory')}
          hasActiveChild={activeSection === 'inventory'}
          expanded={expanded}
          primaryColor={primaryColor}
        >
          {hasModule('inventory') && (
            <SidebarPillItem
              to="/products"
              icon={Package}
              label={itemPlural}
              active={isRouteActive('/products')}
              expanded={expanded}
              primaryColor={primaryColor}
              compact
            />
          )}
          {hasModule('availability') && (
            <SidebarPillItem
              to="/global-stock"
              icon={Search}
              label="Disponibilidad Global"
              active={isRouteActive('/global-stock')}
              expanded={expanded}
              primaryColor={primaryColor}
              compact
            />
          )}
          {hasModule('categories') && (
            <SidebarPillItem
              to="/categories"
              icon={FolderTree}
              label="Categorías"
              active={isRouteActive('/categories')}
              expanded={expanded}
              primaryColor={primaryColor}
              compact
            />
          )}
          {hasModule('brands') && (
            <SidebarPillItem
              to="/brands"
              icon={Tag}
              label="Marcas"
              active={isRouteActive('/brands')}
              expanded={expanded}
              primaryColor={primaryColor}
              compact
            />
          )}
        </SidebarTreeGroup>
      )}

      {/* Administración con guía vertical curva */}
      {mgmtCount > 0 && (
        <SidebarTreeGroup
          title="Administración"
          icon={Briefcase}
          isOpen={openSections.management}
          onToggle={() => toggleSection('management')}
          hasActiveChild={activeSection === 'management'}
          expanded={expanded}
          primaryColor={primaryColor}
        >
          {(hasModule('purchases_expenses') || hasModule('debts')) && (
            <SidebarPillItem
              to="/purchases"
              icon={Truck}
              label="Compras y Gastos"
              active={isRouteActive('/purchases')}
              expanded={expanded}
              primaryColor={primaryColor}
              compact
            />
          )}
          {hasModule('customers') && (
            <SidebarPillItem
              to="/customers"
              icon={Users}
              label="Clientes"
              active={isRouteActive('/customers')}
              expanded={expanded}
              primaryColor={primaryColor}
              compact
            />
          )}
          {hasModule('suppliers') && (
            <SidebarPillItem
              to="/suppliers"
              icon={Store}
              label="Proveedores"
              active={isRouteActive('/suppliers')}
              expanded={expanded}
              primaryColor={primaryColor}
              compact
            />
          )}
          {hasModule('returns') && (
            <SidebarPillItem
              to="/returns"
              icon={Undo2}
              label="Devoluciones"
              active={isRouteActive('/returns')}
              expanded={expanded}
              primaryColor={primaryColor}
              compact
            />
          )}
          {hasModule('online_payments') && (
            <SidebarPillItem
              to="/payment-links"
              icon={CreditCard}
              label="Pagos Online y QR"
              active={isRouteActive('/payment-links')}
              expanded={expanded}
              primaryColor={primaryColor}
              compact
            />
          )}
          {hasModule('electronic_invoicing') && (
            <SidebarPillItem
              to="/electronic-invoicing"
              icon={FileText}
              label="Facturación DIAN/Factus"
              active={isRouteActive('/electronic-invoicing')}
              expanded={expanded}
              primaryColor={primaryColor}
              compact
            />
          )}
          {hasModule('geo_maps') && (
            <SidebarPillItem
              to="/geo-map"
              icon={MapPin}
              label="Mapa de Sedes"
              active={isRouteActive('/geo-map')}
              expanded={expanded}
              primaryColor={primaryColor}
              compact
            />
          )}
        </SidebarTreeGroup>
      )}

      {/* Bodegas / Negocios (estilo Suscripciones con avatar circular, punto activo y Mostrar más) */}
      {expanded && businesses.length > 0 && (
        <SidebarTreeGroup
          title={bizPlural}
          icon={Store}
          isOpen={openSections.businesses}
          onToggle={() => toggleSection('businesses')}
          hasActiveChild={false}
          expanded={expanded}
          primaryColor={primaryColor}
        >
          {visibleSidebarBusinesses.map((b, idx) => {
            const isActiveBiz = b.id === currentBusiness.id;
            return (
              <SidebarPillItem
                key={b.id}
                onClick={() => handleBusinessSwitch(b)}
                avatar={
                  <SidebarBusinessAvatar
                    name={b.name}
                    active={isActiveBiz}
                    primaryColor={primaryColor}
                    index={idx}
                  />
                }
                label={b.name}
                active={isActiveBiz}
                expanded={expanded}
                primaryColor={primaryColor}
                dotColor={isActiveBiz ? '#38BDF8' : undefined}
                compact
              />
            );
          })}

          {businesses.length > 5 && (
            <SidebarPillItem
              onClick={() => setShowAllSidebarBiz((v) => !v)}
              icon={showAllSidebarBiz ? ChevronUp : ChevronDown}
              label={
                showAllSidebarBiz
                  ? 'Mostrar menos'
                  : `Mostrar más (${businesses.length - 5})`
              }
              expanded={expanded}
              primaryColor={primaryColor}
              compact
            />
          )}
        </SidebarTreeGroup>
      )}

      {/* Más / Sistema (estilo ⋯ Más ^ de YouTube) */}
      <SidebarTreeGroup
        title="Más"
        icon={MoreHorizontal}
        isOpen={openSections.system}
        onToggle={() => toggleSection('system')}
        hasActiveChild={activeSection === 'system'}
        expanded={expanded}
        primaryColor={primaryColor}
      >
        {user?.is_superadmin && (
          <SidebarPillItem
            to="/superadmin"
            icon={Shield}
            label="Panel SuperAdmin"
            active={isRouteActive('/superadmin')}
            expanded={expanded}
            primaryColor={primaryColor}
            compact
          />
        )}
        <SidebarPillItem
          to="/my-plan"
          icon={Sliders}
          label="Mi Plan y Apariencia"
          active={isRouteActive('/my-plan')}
          expanded={expanded}
          primaryColor={primaryColor}
          compact
        />
        <SidebarPillItem
          to="/config"
          icon={Settings}
          label="Configuración"
          active={isRouteActive('/config')}
          expanded={expanded}
          primaryColor={primaryColor}
          compact
        />
      </SidebarTreeGroup>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar Desktop — Liquid Glass sobrio y anclado */}
      <aside
        className={`${sidebarOpen ? 'w-[256px]' : 'w-[72px]'} hidden md:flex flex-col h-full shrink-0 liquid-glass-sidebar transition-all duration-200 select-none`}
      >
        <SidebarBrandHeader
          expanded={sidebarOpen}
          brandName={brandName}
          brandSubtitle={brandSub}
          logoUrl={branding?.logo_url}
          primaryColor={primaryColor}
          onToggle={() => setSidebarOpen((v) => !v)}
        />

        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-1.5 sidebar-scroll">
          {renderNavLinks(sidebarOpen)}
        </nav>
      </aside>

      {/* Drawer Móvil */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="w-[268px] h-full flex flex-col liquid-glass-sidebar shadow-2xl select-none">
            <SidebarBrandHeader
              expanded
              isMobile
              brandName={brandName}
              brandSubtitle={brandSub}
              logoUrl={branding?.logo_url}
              primaryColor={primaryColor}
              onToggle={() => setMobileMenuOpen(false)}
            />
            <nav className="flex-1 overflow-y-auto overflow-x-hidden py-1.5 sidebar-scroll">
              {renderNavLinks(true)}
            </nav>
          </div>
          <div className="flex-1 bg-slate-950/45 backdrop-blur-md" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Área Principal con scroll continuo detrás del navbar translúcido */}
      <div className="flex-1 h-full overflow-y-auto relative">
        {/* Topbar Liquid Glass limpio (el contenido pasa y se difumina detrás al hacer scroll) */}
        <header className="sticky top-0 z-30 h-14 flex items-center justify-between px-4 sm:px-6 liquid-glass-bar">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-1.5 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden cursor-pointer"
              title="Menú"
            >
              <Menu size={19} />
            </button>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-semibold tracking-tight truncate">{pageTitle}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <NotificationBell />
            <ThemeCustomizerPopover />

            {/* Selector de Negocio con búsqueda integrada */}
            <div ref={bizDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 px-3 py-1.5 liquid-glass-pill text-xs sm:text-[13px] cursor-pointer"
              >
                <Store size={14} style={{ color: primaryColor }} className="shrink-0" />
                <span className="font-medium max-w-[110px] sm:max-w-[175px] truncate">
                  {currentBusiness.name}
                </span>
                <ChevronDown size={13} className="text-slate-400 shrink-0" />
              </button>

              {dropdownOpen && (
                <div className="absolute top-full right-0 mt-2.5 w-72 liquid-glass-popover py-1.5 z-50">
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

            <UserProfileMenu />
          </div>
        </header>

        {/* Contenido con animación suave al cambiar de vista */}
        <main className="p-4 sm:p-6 pt-5">
          <div key={location.pathname} className="animate-page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
