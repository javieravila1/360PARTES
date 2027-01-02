import { useEffect, useRef, useState } from 'react';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { useBusinessStore } from '../store/businessStore';
import { useAuthStore } from '../store/authStore';
import { localizeVocabulary, useI18nStore } from '../i18n/translations';
import apiClient from '../api/client';
import ThemeCustomizerPopover from './ThemeCustomizerPopover';
import NotificationBell from './NotificationBell';
import UserProfileMenu from './UserProfileMenu';
import DesktopAppButton from './DesktopAppButton';
import TopbarHelpMenu from './TopbarHelpMenu';
import { CommandPaletteTrigger } from './CommandPalette';
import {
  MobileBottomSheet,
  MobileBottomTabBar,
  MobileSpeedDial,
  PullToRefreshContainer,
} from './MobileUiPatterns';
import {
  ResizableSidebarAside,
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
  Layers,
  Briefcase,
  MoreHorizontal,
  CreditCard,
  FileText,
  MapPin,
  BarChart3,
  MonitorSmartphone,
  KeyRound,
} from 'lucide-react';
import { toast } from 'react-toastify';
import {
  businessPath,
  extractModuleSlugFromPath,
  type BusinessModuleSlug,
} from '../utils/routes';

interface Business {
  id: string;
  name: string;
  currency: string;
}

const ROUTE_TITLES: Record<BusinessModuleSlug, string> = {
  principal: 'Inicio',
  analitica: 'Analítica BI y Finanzas',
  'reportes-bi': 'Constructor Visual de Reportes BI',
  'punto-de-venta': 'Punto de Venta y Facturación',
  inventario: 'Inventario y Catálogo',
  disponibilidad: 'Disponibilidad Global Multi-Sede',
  categorias: 'Categorías',
  marcas: 'Marcas',
  compras: 'Compras, Caja y Gastos',
  clientes: 'Directorio de Clientes',
  cotizaciones: 'Cotizaciones, Órdenes y Remisiones',
  proveedores: 'Directorio de Proveedores',
  devoluciones: 'Devoluciones',
  'pagos-online': 'Pagos Online y Links QR',
  'facturacion-dian': 'Facturación Electrónica (DIAN / Factus)',
  'mapa-sedes': 'Mapa de Sedes y Stock Cercano',
  contabilidad: 'Puente Contable y Exportación',
  'mi-plan': 'Mi Plan, Permisos y Apariencia',
  'roles-permisos': 'Roles y Permisos del Equipo',
  sesiones: 'Sesiones y Dispositivos',
  configuracion: 'Configuración y Sistema',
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
  const lang = useI18nStore((s) => s.lang);
  const toggleLang = useI18nStore((s) => s.toggleLang);
  const t = useI18nStore((s) => s.t);

  const branding = user?.tenant_config?.branding;
  const wsCustom = user?.tenant_config?.settings?.workspace_customization;
  const navLabels = wsCustom?.nav_labels || {};
  const hiddenNavSet = new Set(wsCustom?.hidden_nav_keys || []);
  const navLabel = (key: string, fallback: string) =>
    (navLabels[key] && navLabels[key].trim()) || fallback;
  const isNavShown = (key: string) => !hiddenNavSet.has(key);
  const brandName = branding?.brand_name || '360PARTES';
  const brandSub = localizeVocabulary(branding?.brand_subtitle || 'Gestión comercial', lang);
  const primaryColor = branding?.primary_color || '#0F4C81';
  const itemPlural = localizeVocabulary(branding?.item_label_plural || 'Productos', lang);
  const bizPlural = localizeVocabulary(branding?.business_label_plural || 'Negocios', lang);

  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const bizDropdownRef = useRef<HTMLDivElement | null>(null);
  const [bizSearch, setBizSearch] = useState('');
  const [showAllSidebarBiz, setShowAllSidebarBiz] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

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

  const currentSlug = extractModuleSlugFromPath(location.pathname);

  const getActiveSection = (slug: BusinessModuleSlug | null, pathname: string): SectionKey | null => {
    if (slug === 'inventario' || slug === 'disponibilidad' || slug === 'categorias' || slug === 'marcas') {
      return 'inventory';
    }
    if (
      slug === 'compras' ||
      slug === 'clientes' ||
      slug === 'cotizaciones' ||
      slug === 'proveedores' ||
      slug === 'devoluciones' ||
      slug === 'pagos-online' ||
      slug === 'facturacion-dian' ||
      slug === 'mapa-sedes' ||
      slug === 'contabilidad'
    ) {
      return 'management';
    }
    if (pathname.startsWith('/superadmin') || slug === 'mi-plan' || slug === 'roles-permisos' || slug === 'configuracion') {
      return 'system';
    }
    return null;
  };

  const activeSection = getActiveSection(currentSlug, location.pathname);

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
    setMobileMoreOpen(false);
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
    navigate(businessPath(business.id, currentSlug || 'principal'));
    window.dispatchEvent(new Event('db_updated'));
    toast.info(t('Negocio activo: {{v0}}', { v0: business.name }));
  };

  if (!currentBusiness) return null;

  const rawPageTitle = (currentSlug && ROUTE_TITLES[currentSlug]) || 'Operación';
  const pageTitle = t(rawPageTitle);

  const filteredBusinesses = businesses.filter((b) =>
    b.name.toLowerCase().includes(bizSearch.trim().toLowerCase())
  );

  const navTo = (slug: BusinessModuleSlug) => businessPath(currentBusiness.id, slug);
  const isRouteActive = (slug: BusinessModuleSlug | '/superadmin') =>
    slug === '/superadmin'
      ? location.pathname.startsWith('/superadmin')
      : currentSlug === slug;

  const invCount =
    (hasModule('inventory') ? 1 : 0) +
    (hasModule('availability') ? 1 : 0) +
    (hasModule('categories') ? 1 : 0) +
    (hasModule('brands') ? 1 : 0);
  const mgmtCount =
    (hasModule('purchases_expenses') || hasModule('debts') ? 1 : 0) +
    (hasModule('customers') ? 1 : 0) +
    (hasModule('commercial_docs') ? 1 : 0) +
    (hasModule('suppliers') ? 1 : 0) +
    (hasModule('returns') ? 1 : 0) +
    (hasModule('online_payments') ? 1 : 0) +
    (hasModule('electronic_invoicing') ? 1 : 0) +
    (hasModule('geo_maps') ? 1 : 0) +
    (hasModule('accounting_bridge') ? 1 : 0);

  const visibleSidebarBusinesses = showAllSidebarBiz ? businesses : businesses.slice(0, 5);

  const renderNavLinks = (expanded: boolean) => (
    <div className={expanded ? 'px-2.5 space-y-0.5' : 'px-2 space-y-1'}>
      {/* Accesos principales directos (estilo Principal / Shorts de YouTube) */}
      {hasModule('dashboard') && isNavShown('principal') && (
        <SidebarPillItem to={navTo('principal')} icon={Home} iconColor="#38BDF8" stickerKey="home" label={navLabel('principal', t('nav.home', 'Principal'))} active={isRouteActive('principal')} expanded={expanded} primaryColor={primaryColor} />
      )}
      {hasModule('dashboard') && isNavShown('analitica') && (
        <SidebarPillItem to={navTo('analitica')} icon={BarChart3} iconColor="#34D399" stickerKey="analytics" label={navLabel('analitica', t('nav.analytics', 'Analítica BI'))} active={isRouteActive('analitica')} expanded={expanded} primaryColor={primaryColor} />
      )}
      {hasModule('bi_builder') && isNavShown('reportes-bi') && (
        <SidebarPillItem to={navTo('reportes-bi')} icon={Layers} iconColor="#A78BFA" stickerKey="bi_builder" label={navLabel('reportes-bi', t('nav.bi_builder', 'Constructor BI'))} active={isRouteActive('reportes-bi')} expanded={expanded} primaryColor={primaryColor} />
      )}
      {hasModule('pos') && isNavShown('punto-de-venta') && (
        <SidebarPillItem to={navTo('punto-de-venta')} icon={ShoppingCart} iconColor="#FB923C" stickerKey="pos" label={navLabel('punto-de-venta', t('nav.pos', 'Punto de Venta'))} active={isRouteActive('punto-de-venta')} expanded={expanded} primaryColor={primaryColor} />
      )}

      {/* Inventario con guía vertical curva */}
      {invCount > 0 && (
        <SidebarTreeGroup title={navLabel('group_inventory', t('nav.inventory_group', 'Inventario'))} icon={Layers} iconColor="#60A5FA" stickerKey="inventory" isOpen={openSections.inventory} onToggle={() => toggleSection('inventory')} hasActiveChild={activeSection === 'inventory'} expanded={expanded} primaryColor={primaryColor}>
          {hasModule('inventory') && isNavShown('inventario') && (
            <SidebarPillItem to={navTo('inventario')} icon={Package} iconColor="#38BDF8" stickerKey="products" label={navLabel('inventario', itemPlural)} active={isRouteActive('inventario')} expanded={expanded} primaryColor={primaryColor} compact />
          )}
          {hasModule('availability') && isNavShown('disponibilidad') && (
            <SidebarPillItem to={navTo('disponibilidad')} icon={Search} iconColor="#22D3EE" stickerKey="search" label={navLabel('disponibilidad', t('nav.availability', 'Disponibilidad Global'))} active={isRouteActive('disponibilidad')} expanded={expanded} primaryColor={primaryColor} compact />
          )}
          {hasModule('categories') && isNavShown('categorias') && (
            <SidebarPillItem to={navTo('categorias')} icon={FolderTree} iconColor="#FBBF24" stickerKey="categories" label={navLabel('categorias', t('nav.categories', 'Categorías'))} active={isRouteActive('categorias')} expanded={expanded} primaryColor={primaryColor} compact />
          )}
          {hasModule('brands') && isNavShown('marcas') && (
            <SidebarPillItem to={navTo('marcas')} icon={Tag} iconColor="#F472B6" stickerKey="brands" label={navLabel('marcas', t('nav.brands', 'Marcas'))} active={isRouteActive('marcas')} expanded={expanded} primaryColor={primaryColor} compact />
          )}
        </SidebarTreeGroup>
      )}

      {/* Administración con guía vertical curva */}
      {mgmtCount > 0 && (
        <SidebarTreeGroup title={navLabel('group_management', t('nav.management_group', 'Administración'))} icon={Briefcase} iconColor="#F59E0B" stickerKey="management" isOpen={openSections.management} onToggle={() => toggleSection('management')} hasActiveChild={activeSection === 'management'} expanded={expanded} primaryColor={primaryColor}>
          {(hasModule('purchases_expenses') || hasModule('debts')) && isNavShown('compras') && (
            <SidebarPillItem to={navTo('compras')} icon={Truck} iconColor="#FB7185" stickerKey="purchases" label={navLabel('compras', t('nav.purchases', 'Compras y Gastos'))} active={isRouteActive('compras')} expanded={expanded} primaryColor={primaryColor} compact />
          )}
          {hasModule('customers') && isNavShown('clientes') && (
            <SidebarPillItem to={navTo('clientes')} icon={Users} iconColor="#34D399" stickerKey="customers" label={navLabel('clientes', t('nav.customers', 'Clientes'))} active={isRouteActive('clientes')} expanded={expanded} primaryColor={primaryColor} compact />
          )}
          {hasModule('commercial_docs') && isNavShown('cotizaciones') && (
            <SidebarPillItem to={navTo('cotizaciones')} icon={FileText} iconColor="#818CF8" stickerKey="quotes" label={navLabel('cotizaciones', t('nav.quotes', 'Cotizaciones y Órdenes'))} active={isRouteActive('cotizaciones')} expanded={expanded} primaryColor={primaryColor} compact />
          )}
          {hasModule('suppliers') && isNavShown('proveedores') && (
            <SidebarPillItem to={navTo('proveedores')} icon={Store} iconColor="#FBBF24" stickerKey="suppliers" label={navLabel('proveedores', t('nav.suppliers', 'Proveedores'))} active={isRouteActive('proveedores')} expanded={expanded} primaryColor={primaryColor} compact />
          )}
          {hasModule('returns') && isNavShown('devoluciones') && (
            <SidebarPillItem to={navTo('devoluciones')} icon={Undo2} iconColor="#F87171" stickerKey="returns" label={navLabel('devoluciones', t('nav.returns', 'Devoluciones'))} active={isRouteActive('devoluciones')} expanded={expanded} primaryColor={primaryColor} compact />
          )}
          {hasModule('online_payments') && isNavShown('pagos-online') && (
            <SidebarPillItem to={navTo('pagos-online')} icon={CreditCard} iconColor="#2DD4BF" stickerKey="payments" label={navLabel('pagos-online', t('nav.payments', 'Pagos Online y QR'))} active={isRouteActive('pagos-online')} expanded={expanded} primaryColor={primaryColor} compact />
          )}
          {hasModule('electronic_invoicing') && isNavShown('facturacion-dian') && (
            <SidebarPillItem to={navTo('facturacion-dian')} icon={FileText} iconColor="#4ADE80" stickerKey="fiscal" label={navLabel('facturacion-dian', t('nav.fiscal', 'Facturación DIAN/Factus'))} active={isRouteActive('facturacion-dian')} expanded={expanded} primaryColor={primaryColor} compact />
          )}
          {hasModule('geo_maps') && isNavShown('mapa-sedes') && (
            <SidebarPillItem to={navTo('mapa-sedes')} icon={MapPin} iconColor="#F43F5E" stickerKey="map" label={navLabel('mapa-sedes', t('nav.geo_map', 'Mapa de Sedes'))} active={isRouteActive('mapa-sedes')} expanded={expanded} primaryColor={primaryColor} compact />
          )}
          {hasModule('accounting_bridge') && isNavShown('contabilidad') && (
            <SidebarPillItem to={navTo('contabilidad')} icon={FileText} iconColor="#C084FC" stickerKey="accounting" label={navLabel('contabilidad', t('nav.accounting', 'Puente Contable'))} active={isRouteActive('contabilidad')} expanded={expanded} primaryColor={primaryColor} compact />
          )}
        </SidebarTreeGroup>
      )}

      {/* Bodegas / Negocios (estilo Suscripciones con avatar circular, punto activo y Mostrar más) */}
      {businesses.length > 0 && (
        <SidebarTreeGroup
          title={bizPlural}
          icon={Store}
          iconColor="#2DD4BF"
          stickerKey="branches"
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
                  ? t('nav.show_less', lang === 'en' ? 'Show less' : 'Mostrar menos')
                  : lang === 'en'
                  ? `Show more (${businesses.length - 5})`
                  : `Mostrar más (${businesses.length - 5})`
              }
              expanded={expanded}
              primaryColor={primaryColor}
              compact
              keepFlyoutOpen
            />
          )}
        </SidebarTreeGroup>
      )}

      {/* Más / Sistema (estilo ⋯ Más ^ de YouTube) */}
      <SidebarTreeGroup
        title={t('nav.more', lang === 'en' ? 'More' : 'Más')}
        icon={MoreHorizontal}
        iconColor="#E2E8F0"
        stickerKey="more"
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
            iconColor="#F43F5E"
            stickerKey="superadmin"
            label={lang === 'en' ? 'SuperAdmin Console' : 'Panel SuperAdmin'}
            active={isRouteActive('/superadmin')}
            expanded={expanded}
            primaryColor={primaryColor}
            compact
          />
        )}
        <SidebarPillItem to={navTo('mi-plan')} icon={Sliders} iconColor="#A78BFA" stickerKey="plan" label={t('nav.my_plan', 'Mi Plan y Apariencia')} active={isRouteActive('mi-plan')} expanded={expanded} primaryColor={primaryColor} compact />
        {(!user?.is_employee || user?.is_superadmin) && (
          <SidebarPillItem to={navTo('roles-permisos')} icon={KeyRound} iconColor="#38BDF8" stickerKey="security" label={t('nav.roles_permissions', 'Roles y Permisos')} active={isRouteActive('roles-permisos')} expanded={expanded} primaryColor={primaryColor} compact />
        )}
        <SidebarPillItem to={navTo('sesiones')} icon={MonitorSmartphone} iconColor="#22D3EE" stickerKey="sessions" label={t('nav.sessions', 'Sesiones y Dispositivos')} active={isRouteActive('sesiones')} expanded={expanded} primaryColor={primaryColor} compact />
        <div data-tour="config-nav">
          <SidebarPillItem to={navTo('configuracion')} icon={Settings} iconColor="#FBBF24" stickerKey="settings" label={t('nav.settings', 'Configuración')} active={isRouteActive('configuracion')} expanded={expanded} primaryColor={primaryColor} compact />
        </div>
      </SidebarTreeGroup>
    </div>
  );

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Topbar global estilo YouTube: ☰ + Logo y Nombre siempre intactos incluso con sidebar recogido */}
      <header className="h-14 shrink-0 z-30 flex items-center justify-between pr-4 sm:pr-6 liquid-glass-bar">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {/* Desktop toggle + Brand siempre visible */}
          <div className="hidden md:flex items-center shrink-0">
            <SidebarBrandHeader
              surface="topbar"
              expanded={sidebarOpen}
              brandName={brandName}
              brandSubtitle={brandSub}
              logoUrl={branding?.logo_url}
              primaryColor={primaryColor}
              onToggle={() => setSidebarOpen((v) => !v)}
            />
          </div>
          {/* Móvil toggle + Brand */}
          <div className="flex md:hidden items-center shrink-0">
            <SidebarBrandHeader
              surface="topbar"
              expanded={false}
              brandName={brandName}
              logoUrl={branding?.logo_url}
              primaryColor={primaryColor}
              onToggle={() => setMobileMenuOpen(true)}
            />
          </div>

          <span className="hidden sm:inline-block h-5 w-px bg-slate-300/70 dark:bg-white/[0.12] shrink-0" />
          <div className="min-w-0 hidden sm:block">
            <h2 className="text-sm sm:text-[15px] font-semibold tracking-tight truncate text-slate-800 dark:text-slate-100">
              {pageTitle}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <CommandPaletteTrigger />
          <DesktopAppButton />
          <button
            type="button"
            onClick={toggleLang}
            title={lang === 'es' ? 'Switch to English' : t('Cambiar a Español')}
            className="px-2.5 py-1.5 liquid-glass-pill text-[11px] font-bold uppercase tracking-wider cursor-pointer"
          >
            {lang === 'es' ? 'ES' : 'EN'}
          </button>
          <TopbarHelpMenu />
          <NotificationBell />
          <ThemeCustomizerPopover />

          {/* Selector de Negocio con búsqueda integrada */}
          <div ref={bizDropdownRef} className="relative" data-tour="business-switcher">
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
                    {t('Cambiar {{v0}}', { v0: bizPlural.toLowerCase() })}</div>
                  <div className="relative">
                    <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={bizSearch}
                      onChange={(e) => setBizSearch(e.target.value)}
                      placeholder={t('Buscar {{v0}}...', { v0: bizPlural.toLowerCase() })}
                      className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 outline-none focus:border-[var(--brand-primary)]"
                      autoFocus
                    />
                  </div>
                </div>
                <div className="py-1 px-1.5 max-h-64 overflow-y-auto">
                  {filteredBusinesses.length === 0 ? (
                    <div className="px-3 py-4 text-center text-xs text-slate-400">{t('Sin coincidencias')}</div>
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
                    {t('Ver todos los {{v0}}', { v0: bizPlural.toLowerCase() })}</Link>
                </div>
              </div>
            )}
          </div>

          <UserProfileMenu />
        </div>
      </header>

      {/* Cuerpo inferior: Sidebar a la izquierda + Contenido principal con scroll independiente */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Sidebar Desktop — Regulable estilo VS Code (arrastrable, recogible y ocultable) */}
        <ResizableSidebarAside
          expanded={sidebarOpen}
          onExpandedChange={setSidebarOpen}
          primaryColor={primaryColor}
        >
          <nav data-tour="sidebar-nav" className="flex-1 overflow-y-auto overflow-x-hidden py-2 sidebar-scroll">
            {renderNavLinks(sidebarOpen)}
          </nav>
        </ResizableSidebarAside>

        {/* Drawer Móvil */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div className="w-[268px] h-full flex flex-col liquid-glass-sidebar shadow-2xl select-none">
              <SidebarBrandHeader
                expanded
                isMobile
                surface="sidebar"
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

        {/* Área Principal con scroll + Pull-to-Refresh en móvil */}
        <PullToRefreshContainer
          onRefresh={() => {
            window.dispatchEvent(new Event('db_updated'));
            toast.info(lang === 'en' ? 'Refreshing data...' : 'Actualizando datos...', { autoClose: 1400 });
          }}
        >
          <main className="p-4 sm:p-6 pt-5 pb-24 md:pb-6">
            <div key={location.pathname} className="animate-page-enter">
              <Outlet />
            </div>
          </main>
        </PullToRefreshContainer>
      </div>

      {/* Patrones Móviles #1 Tab Bar, #2 Bottom Sheet y #9 Speed Dial FAB */}
      <MobileBottomTabBar
        currentSlug={currentSlug}
        navTo={navTo}
        hasModule={hasModule}
        onOpenMore={() => setMobileMoreOpen(true)}
      />
      <MobileSpeedDial navTo={navTo} hasModule={hasModule} />
      <MobileBottomSheet
        open={mobileMoreOpen}
        onClose={() => setMobileMoreOpen(false)}
        title={lang === 'en' ? 'All modules & navigation' : 'Todos los módulos y navegación'}
      >
        <div className="space-y-1">{renderNavLinks(true)}</div>
      </MobileBottomSheet>
    </div>
  );
}
