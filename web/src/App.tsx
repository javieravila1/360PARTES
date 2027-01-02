import { Suspense, lazy, useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation, useParams } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import ErrorBoundary from "./components/ErrorBoundary";
import GlobalSystemTooltip from "./components/SystemTooltip";
import FormControlIconsEnhancer from "./components/FormControlIconsEnhancer";
import i18n from "./i18n/i18n";
import { useI18nStore } from "./i18n/translations";
import ReadingGuideOverlay from "./components/ReadingGuideOverlay";
import LiquidGlassLight from "./components/LiquidGlassLight";
import {
  clearOriginAuthCache,
  type AuthUser,
  useAuthStore,
} from "./store/authStore";
import { useBusinessStore } from "./store/businessStore";
import { useThemeStore } from "./store/themeStore";

import PrivacyPolicyModal, {
  PrivacyPolicyPage,
} from "./components/PrivacyPolicyModal";
import SubscriptionBannerAndGate from "./components/SubscriptionBannerAndGate";
import ForceChangePasswordModal from "./components/ForceChangePasswordModal";
import apiClient, { isLoggingOut, resolveHealthUrl } from "./api/client";
import OfflineSyncBanner from "./components/OfflineSyncBanner";
import { isDesktopAppRuntime } from "./utils/offlineApiCache";
import { isStandalonePwa } from "./utils/pwaInstall";
import {
  businessPath,
  extractModuleSlugFromPath,
  getTenantSubdomain,
  MODULE_SLUG_TITLES,
  ROOT_DOMAIN,
} from "./utils/routes";
import { useTranslation } from 'react-i18next';

// Code-splitting por ruta (React.lazy) para carga ultrarrápida de Landing y Login
const LandingPage = lazy(() => import("./pages/landing/LandingPage"));
const SeoSolutionPage = lazy(() => import("./pages/landing/SeoSolutionPage"));
const Login = lazy(() => import("./pages/auth/Login"));
const SelfServeSignup = lazy(() => import("./pages/auth/SelfServeSignup"));
const AuthHandoff = lazy(() => import("./pages/auth/AuthHandoff"));
const DesktopHandoff = lazy(() => import("./pages/auth/DesktopHandoff"));
const ForgotPassword = lazy(() => import("./pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/auth/ResetPassword"));
const TermsOfServicePage = lazy(() => import("./components/TermsOfServicePage"));
const PublicCheckout = lazy(() => import("./pages/payments/PublicCheckout"));
const PublicCatalogPage = lazy(() => import("./pages/catalog/PublicCatalogPage"));
const CustomerPortalPage = lazy(() => import("./pages/portal/CustomerPortalPage"));
const Maintenance = lazy(() => import("./pages/Maintenance"));
const BusinessSelect = lazy(() => import("./pages/businesses/BusinessSelect"));
const BusinessCreate = lazy(() => import("./pages/businesses/BusinessCreate"));
const Layout = lazy(() => import("./components/Layout"));
const AICopilotWidget = lazy(() => import("./components/AICopilotWidget"));
const InteractivePageGuide = lazy(() => import("./components/InteractivePageGuide"));
const CommandPalette = lazy(() => import("./components/CommandPalette"));
const Dashboard = lazy(() => import("./pages/dashboard/Dashboard"));
const BiReportBuilderPage = lazy(() => import("./pages/dashboard/BiReportBuilderPage"));
const OwnerHomeHub = lazy(() => import("./pages/dashboard/OwnerHomeHub"));
const Brands = lazy(() => import("./pages/inventory/Brands"));
const Categories = lazy(() => import("./pages/inventory/Categories"));
const Products = lazy(() => import("./pages/inventory/Products"));
const Sales = lazy(() => import("./pages/sales/Sales"));
const Purchases = lazy(() => import("./pages/purchases/Purchases"));
const Suppliers = lazy(() => import("./pages/purchases/Suppliers"));
const Customers = lazy(() => import("./pages/sales/Customers"));
const CommercialDocsPage = lazy(() => import("./pages/sales/CommercialDocsPage"));
const Returns = lazy(() => import("./pages/sales/Returns"));
const Configuration = lazy(() => import("./pages/settings/Configuration"));
const OwnerSystemHub = lazy(() => import("./pages/settings/OwnerSystemHub"));
const OwnerRolesPage = lazy(() => import("./pages/settings/OwnerRolesPage"));
const Availability = lazy(() => import("./pages/catalog/Availability"));
const SuperAdmin = lazy(() => import("./pages/superadmin/SuperAdmin"));
const PaymentLinksPage = lazy(() => import("./pages/payments/PaymentLinksPage"));
const ElectronicInvoicingPage = lazy(() => import("./pages/fiscal/ElectronicInvoicingPage"));
const GeoMapPage = lazy(() => import("./pages/geo/GeoMapPage"));
const AccountingBridgePage = lazy(() => import("./pages/accounting/AccountingBridgePage"));
const ActiveSessionsPanel = lazy(() => import("./components/ActiveSessionsPanel"));

const RouteLoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-[var(--erp-bg)] dark:bg-[var(--erp-bg-dark)] text-slate-400 text-xs">
    <div className="flex items-center gap-2.5">
      <span className="w-4 h-4 rounded-full border-2 border-sky-500 border-t-transparent animate-spin" />
      <span>{i18n.t('Cargando...')}</span>
    </div>
  </div>
);

// Aplica personalización visual completa del dueño + preferencias personales de accesibilidad en tiempo real
const TenantThemeSync = () => {
  const user = useAuthStore((state) => state.user);
  const userId = user?.id || "anonymous";
  const personalPrefs = useThemeStore((state) => state.userPrefsById[userId]);

  useEffect(() => {
    const b = user?.tenant_config?.branding;
    const isEmployeeOnly = Boolean(user?.is_employee && !user?.is_superadmin);
    const root = document.documentElement;

    root.style.setProperty("--brand-primary", b?.primary_color || "#0F4C81");
    root.style.setProperty("--brand-accent", b?.accent_color || "#D97706");
    root.style.setProperty("--erp-bg", b?.background_color || "#F4F5F7");
    root.style.setProperty("--erp-surface", b?.surface_color || "#FFFFFF");
    root.style.setProperty("--erp-sidebar", b?.sidebar_color || "#0D1526");
    root.style.setProperty("--erp-text", b?.text_color || "#0F172A");
    root.style.setProperty(
      "--erp-bg-dark",
      b?.dark_background_color || "#0B0F17",
    );
    root.style.setProperty(
      "--erp-surface-dark",
      b?.dark_surface_color || "#131A26",
    );
    root.style.setProperty("--erp-text-dark", b?.dark_text_color || "#F1F5F9");

    const effectiveContrast = isEmployeeOnly
      ? personalPrefs?.contrast_level || b?.contrast_level || "standard"
      : b?.contrast_level || "standard";
    const effectiveFontScale = isEmployeeOnly
      ? personalPrefs?.font_scale || b?.font_scale || "md"
      : b?.font_scale || "md";
    const effectiveRadius = isEmployeeOnly
      ? personalPrefs?.border_radius || b?.border_radius || "md"
      : b?.border_radius || "md";
    const effectiveThemeMode = isEmployeeOnly
      ? personalPrefs?.theme_mode || b?.theme_mode || "system"
      : b?.theme_mode || "system";

    const FONT_STACKS: Record<string, string> = {
      albert: '"Albert Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      inter: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      jakarta: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      dm: '"DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      ibm: '"IBM Plex Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      outfit: '"Outfit", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      space: '"Space Grotesk", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      lora: '"Lora", Georgia, "Times New Roman", serif',
    };
    const effectiveFontFamily = b?.font_family || "albert";

    root.setAttribute("data-contrast", effectiveContrast);
    root.setAttribute("data-font-scale", effectiveFontScale);
    root.setAttribute("data-font-family", effectiveFontFamily);
    root.style.setProperty("--erp-font-family", FONT_STACKS[effectiveFontFamily] || FONT_STACKS.albert);
    root.setAttribute("data-sidebar-icons", b?.sidebar_icon_style || "filled");
    root.setAttribute("data-density", b?.ui_density || "standard");
    root.setAttribute("data-radius", effectiveRadius);

    if (personalPrefs?.reduced_motion) {
      root.setAttribute("data-reduced-motion", "true");
    } else {
      root.removeAttribute("data-reduced-motion");
    }

    if (personalPrefs?.reduce_transparency) {
      root.setAttribute("data-reduce-transparency", "true");
    } else {
      root.removeAttribute("data-reduce-transparency");
    }

    if (effectiveThemeMode === "dark") {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else if (effectiveThemeMode === "light") {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    } else {
      const saved = localStorage.getItem("theme");
      const prefersDark =
        typeof window !== "undefined" &&
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;
      if (saved === "dark" || (!saved && prefersDark)) {
        root.classList.add("dark");
      } else {
        root.classList.remove("dark");
      }
    }

    window.dispatchEvent(new Event("erp-theme-sync"));
    (window as any).__ERP_BRAND_NAME__ = b?.brand_name || "360PARTES";
    if (b?.logo_url) {
      const link: HTMLLinkElement =
        document.querySelector("link[rel*='icon']") ||
        document.createElement("link");
      link.type = "image/png";
      link.rel = "shortcut icon";
      link.href = b.logo_url;
      if (!link.parentNode) document.head.appendChild(link);
    }
  }, [user, personalPrefs]);

  return null;
};

// Actualiza el título de la pestaña del navegador dinámicamente según la vista actual y el negocio activo
const GLOBAL_ROUTE_TITLES: Record<string, string> = {
  "/login": "Iniciar Sesión",
  "/registro": "Crear Cuenta y Suscripción",
  "/suscripcion": "Crear Cuenta y Suscripción",
  "/forgot-password": "Recuperar Contraseña",
  "/reset-password": "Restablecer Contraseña",
  "/privacidad": "Política de Privacidad",
  "/terminos": "Términos del Servicio",
  "/superadmin": "SuperAdmin",
  "/businesses": "Mis Negocios",
  "/businesses/new": "Nuevo Negocio",
  "/my-system": "Mi Plan y Apariencia",
  "/availability": "Disponibilidad Global",
};

const RouteTitleSync = () => {
  const { pathname } = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);
  const lang = useI18nStore((s) => s.lang);

  useEffect(() => {
    const cleanPath = pathname.replace(/\/+$/, "") || "/";
    const brandName = (isAuthenticated && user?.tenant_config?.branding?.brand_name) || "360PARTES";
    const locTitle = (raw: string) => i18n.t(raw, { lng: lang });

    if (cleanPath === "/" || cleanPath === "/inicio") {
      document.title =
        "360PARTES — Software Comercial, Inventario, POS y Facturación DIAN";
      return;
    }

    if (cleanPath.startsWith("/pay/")) {
      document.title = "Pago Seguro · 360PARTES";
      return;
    }

    const moduleSlug = extractModuleSlugFromPath(cleanPath);
    if (moduleSlug) {
      const pageTitle = locTitle(MODULE_SLUG_TITLES[moduleSlug]);
      if (isAuthenticated && currentBusiness?.name) {
        const bizName = currentBusiness.name.trim();
        const suffix =
          bizName.toLowerCase() === brandName.toLowerCase()
            ? brandName
            : `${bizName} · ${brandName}`;
        document.title = `${pageTitle} — ${suffix}`;
        return;
      }
      document.title = `${pageTitle} · ${brandName}`;
      return;
    }

    const globalTitle = GLOBAL_ROUTE_TITLES[cleanPath];
    document.title = globalTitle ? `${locTitle(globalTitle)} · ${brandName}` : brandName;
  }, [pathname, isAuthenticated, user, currentBusiness, lang]);

  return null;
};

// Sincroniza y valida el :businessId de la URL (/b/:businessId/*) para prevenir IDOR y aislar múltiples pestañas
const BusinessScopeGuard = ({ children }: { children: React.ReactNode }) => {
  const { t } = useTranslation();
  const { businessId } = useParams<{ businessId: string }>();
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);
  const setCurrentBusiness = useBusinessStore((s) => s.setCurrentBusiness);
  const user = useAuthStore((s) => s.user);
  const [status, setStatus] = useState<"checking" | "ready" | "denied">(
    businessId && currentBusiness?.id === businessId ? "ready" : "checking",
  );

  useEffect(() => {
    if (!businessId) {
      setStatus("denied");
      return;
    }
    if (currentBusiness?.id === businessId) {
      setStatus("ready");
      return;
    }

    let cancelled = false;
    setStatus("checking");

    const verifyBusinessAccess = async () => {
      try {
        const res = await apiClient.get("/businesses/");
        const list = Array.isArray(res.data) ? res.data : [];
        const match = list.find((item: any) => (item?.business?.id || item?.id) === businessId);
        if (match) {
          const biz = match.business || match;
          if (!cancelled) {
            setCurrentBusiness({
              id: biz.id,
              name: biz.name,
              currency: biz.currency || "COP",
              logo: biz.logo || undefined,
              address: biz.address,
              phone: biz.phone,
              tax_id: biz.tax_id,
              latitude: biz.latitude,
              longitude: biz.longitude,
            });
            setStatus("ready");
          }
          return;
        }

        if (user?.is_superadmin) {
          const ownersRes = await apiClient.get("/superadmin/owners");
          const owners = Array.isArray(ownersRes.data) ? ownersRes.data : [];
          for (const owner of owners) {
            const found = (owner.businesses || []).find((b: any) => b.id === businessId);
            if (found) {
              if (!cancelled) {
                setCurrentBusiness({
                  id: found.id,
                  name: found.name,
                  currency: found.currency || "COP",
                });
                setStatus("ready");
              }
              return;
            }
          }
        }

        if (!cancelled) {
          toast.error(t('No tienes acceso a esa sede o el enlace no existe.'));
          setStatus("denied");
        }
      } catch {
        if (!cancelled) {
          setStatus("denied");
        }
      }
    };

    verifyBusinessAccess();
    return () => {
      cancelled = true;
    };
  }, [businessId, currentBusiness?.id, setCurrentBusiness, user?.is_superadmin]);

  if (status === "checking") {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
         {t('Cargando contexto de la sede...')} </div>
    );
  }
  if (status === "denied") {
    return <Navigate to="/businesses" replace />;
  }
  return <>{children}</>;
};

const LegacyBusinessRedirect = ({ targetSlug }: { targetSlug: string }) => {
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);
  const location = useLocation();
  if (!currentBusiness?.id) {
    return <Navigate to="/businesses" replace />;
  }
  return (
    <Navigate
      to={businessPath(currentBusiness.id, targetSlug, location.search)}
      replace
    />
  );
};

// Guardia global de cumplimiento: cambio obligatorio de contraseña temporal + política de privacidad Ley 1581
const SecurityComplianceGate = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const userLoaded = useAuthStore((s) => s.userLoaded);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const [acceptingPrivacy, setAcceptingPrivacy] = useState(false);

  if (!isAuthenticated || !user || !userLoaded) return null;

  if (user.must_change_password) {
    return <ForceChangePasswordModal open />;
  }

  if (user.privacy_policy_accepted === false) {
    return (
      <PrivacyPolicyModal
        open
        mandatory
        loading={acceptingPrivacy}
        brandName={user.tenant_config?.branding?.brand_name || "360PARTES"}
        onAccept={async () => {
          setAcceptingPrivacy(true);
          try {
            await apiClient.post("/auth/accept-privacy");
            await fetchMe();
          } finally {
            setAcceptingPrivacy(false);
          }
        }}
      />
    );
  }

  return null;
};

const PUBLIC_AUTH_PATHS = new Set([
  "/login",
  "/registro",
  "/suscripcion",
  "/auth-handoff",
  "/desktop-handoff",
  "/forgot-password",
  "/reset-password",
  "/privacidad",
  "/terminos",
  "/inicio",
  "/software-gestion-multi-inventario-erp",
  "/sistema-pos-offline-colombia",
  "/facturacion-electronica-dian-factus",
  "/software-repuestos-ferreterias",
]);

const isPublicOrAuthPath = (pathname: string) =>
  PUBLIC_AUTH_PATHS.has(pathname) ||
  pathname.startsWith("/pay/") ||
  pathname === "/catalogo" ||
  pathname.startsWith("/catalogo/") ||
  pathname === "/mi-cuenta" ||
  pathname.startsWith("/mi-cuenta/");

const getExpectedOriginForUser = (user: AuthUser | null): string | null => {
  if (!user || typeof window === "undefined") return null;
  const host = window.location.hostname.toLowerCase();
  const isProdDomain = host === ROOT_DOMAIN || host.endsWith(`.${ROOT_DOMAIN}`);
  if (!isProdDomain) return null;

  // SuperAdmin siempre opera en el dominio raíz 360partes.cloud (nunca atrapado en el subdominio de un cliente)
  if (user.is_superadmin) {
    return host !== ROOT_DOMAIN ? `https://${ROOT_DOMAIN}` : null;
  }

  const ownerSlug = user.tenant_config?.slug?.trim().toLowerCase();
  if (ownerSlug && host !== `${ownerSlug}.${ROOT_DOMAIN}`) {
    return `https://${ownerSlug}.${ROOT_DOMAIN}`;
  }
  return null;
};

const resolveCrossOriginPath = (
  user: AuthUser,
  pathname: string,
  search: string,
): string => {
  if (pathname === "/") {
    return user.is_superadmin
      ? "/superadmin"
      : user.is_staff_only
        ? "/availability"
        : "/businesses";
  }
  if (!user.is_superadmin && pathname.startsWith("/superadmin")) {
    return user.is_staff_only ? "/availability" : "/businesses";
  }
  return `${pathname}${search}`;
};

// Enruta automáticamente entre subdominio propio (dueños/empleados) y dominio raíz (SuperAdmin)
// Espera siempre userLoaded === true (/auth/me real del servidor) para impedir bucles por localStorage viejo
const TenantSubdomainEnforcer = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const userLoaded = useAuthStore((s) => s.userLoaded);
  const location = useLocation();

  useEffect(() => {
    if (!userLoaded || !isAuthenticated || !user || isLoggingOut()) return;
    if (isPublicOrAuthPath(location.pathname)) return;

    const expectedOrigin = getExpectedOriginForUser(user);
    if (!expectedOrigin) return;

    const targetPath = resolveCrossOriginPath(
      user,
      location.pathname,
      location.search,
    );

    let cancelled = false;
    (async () => {
      try {
        const { data } = await apiClient.post<{
          handoff_code?: string;
          handoff_origin?: string;
        }>("/auth/subdomain-handoff", { next_path: targetPath });
        if (cancelled) return;
        clearOriginAuthCache();
        if (data?.handoff_code && data?.handoff_origin) {
          const qs = new URLSearchParams({
            code: data.handoff_code,
            next: targetPath,
          });
          window.location.replace(`${data.handoff_origin}/auth-handoff?${qs.toString()}`);
          return;
        }
      } catch {
        // fallback al login del origen destino
      }
      if (!cancelled) {
        clearOriginAuthCache();
        window.location.replace(`${expectedOrigin}/login`);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [userLoaded, isAuthenticated, user, location.pathname, location.search]);

  return null;
};

// Decide entre Landing Page pública (dominio raíz), Login White-Label (subdominio de cliente) o panel del usuario autenticado
const RootEntry = () => {
  const { t } = useTranslation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const userLoaded = useAuthStore((s) => s.userLoaded);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const tenantSubdomain = getTenantSubdomain();

  const shouldHydrate = Boolean(
    (tenantSubdomain || isAuthenticated) && !userLoaded && !isLoggingOut(),
  );

  useEffect(() => {
    if (shouldHydrate) {
      fetchMe();
    }
  }, [shouldHydrate, fetchMe]);

  if (shouldHydrate) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
         {t('Verificando sesión...')} </div>
    );
  }
  if (!isAuthenticated) {
    return tenantSubdomain || isDesktopAppRuntime() || isStandalonePwa() ? <Login /> : <LandingPage />;
  }
  if (getExpectedOriginForUser(user)) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
         {t('Redirigiendo a tu portal...')} </div>
    );
  }
  if (user?.is_superadmin) return <Navigate to="/superadmin" replace />;
  if (user?.is_staff_only) return <Navigate to="/availability" replace />;
  return <Navigate to="/businesses" replace />;
};

// Protected Route Wrapper
const ProtectedRoute = ({
  children,
  adminOnly = false,
  ownerOnly = false,
  superAdminOnly = false,
  requiredModule,
}: {
  children: React.ReactNode;
  adminOnly?: boolean;
  ownerOnly?: boolean;
  superAdminOnly?: boolean;
  requiredModule?: string;
}) => {
  const { t } = useTranslation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const userLoaded = useAuthStore((state) => state.userLoaded);
  const fetchMe = useAuthStore((state) => state.fetchMe);
  const hasModule = useAuthStore((state) => state.hasModule);
  const location = useLocation();

  useEffect(() => {
    // Valida siempre la sesión real con /auth/me (cookie compartida .360partes.cloud) antes de montar pantallas o roles
    if (!userLoaded && !isLoggingOut()) {
      fetchMe();
    }
  }, [userLoaded, fetchMe]);

  if (!userLoaded && !isLoggingOut()) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
         {t('Verificando sesión...')} </div>
    );
  }

  if (!isAuthenticated || !user) {
    if (isLoggingOut()) {
      return <Navigate to="/login" replace />;
    }
    const intended = location.pathname + location.search;
    const nextParam =
      intended && intended !== "/" && intended !== "/login"
        ? `?next=${encodeURIComponent(intended)}`
        : "";
    return <Navigate to={`/login${nextParam}`} replace />;
  }

  // Si el usuario pertenece a otro dominio/subdominio, no montar la vista actual (evita llamadas 403 y pantallas congeladas)
  if (getExpectedOriginForUser(user)) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
         {t('Redirigiendo a tu portal...')} </div>
    );
  }
  if (superAdminOnly && !user?.is_superadmin) {
    return (
      <Navigate
        to={user?.is_staff_only ? "/availability" : "/businesses"}
        replace
      />
    );
  }
  if (ownerOnly && user?.is_employee && !user?.is_superadmin) {
    return (
      <Navigate
        to={user?.is_staff_only ? "/availability" : "/businesses"}
        replace
      />
    );
  }
  if (adminOnly && user?.is_staff_only) {
    return <Navigate to="/availability" replace />;
  }
  if (requiredModule && !hasModule(requiredModule)) {
    return (
      <div className="h-full min-h-[50vh] flex flex-col items-center justify-center text-center p-8">
        <div className="max-w-md floating-container p-8">
          <h2 className="text-lg font-semibold mb-2">{t('Módulo no habilitado')}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
             {t('Esta funcionalidad no está habilitada para tu cuenta. Contacta al administrador si deseas activarla.')} </p>
        </div>
      </div>
    );
  }
  return <>{children}</>;
};

function App() {
  const isMaintenanceMode = localStorage.getItem("maintenance_mode") === "true";
  const [isServerDown, setIsServerDown] = useState(false);

  useEffect(() => {
    const handleDown = () => {
      // En modo Offline-First (Escritorio Windows o usuario ya autenticado con caché local),
      // nunca bloquear toda la pantalla con Maintenance; dejar que OfflineSyncBanner gestione la reconexión.
      const p = window.location.pathname.toLowerCase();
      if (
        isDesktopAppRuntime() ||
        isStandalonePwa() ||
        useAuthStore.getState().isAuthenticated ||
        p.includes("/punto-de-venta") ||
        p.startsWith("/sales")
      ) {
        return;
      }
      setIsServerDown(true);
    };
    window.addEventListener("backend_down", handleDown);
    return () => window.removeEventListener("backend_down", handleDown);
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isServerDown) {
      interval = setInterval(async () => {
        try {
          const res = await fetch(resolveHealthUrl(), { cache: "no-store" });
          if (res.ok) setIsServerDown(false);
        } catch (e) {
          // Aún desconectado
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isServerDown]);

  if (isMaintenanceMode || isServerDown) {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <Maintenance isServerDown={isServerDown} />
      </Suspense>
    );
  }

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <TenantThemeSync />
        <TenantSubdomainEnforcer />
        <RouteTitleSync />
        <SecurityComplianceGate />
        <SubscriptionBannerAndGate />
        <ReadingGuideOverlay />
        <LiquidGlassLight />
        <GlobalSystemTooltip />
        <FormControlIconsEnhancer />
        <OfflineSyncBanner />
        <ToastContainer
          position="top-right"
          autoClose={3200}
          newestOnTop
          closeOnClick
          pauseOnFocusLoss={false}
        />
        <Suspense fallback={<RouteLoadingFallback />}>
          <Routes>
        <Route path="/" element={<RootEntry />} />
        <Route path="/inicio" element={<LandingPage />} />
        <Route
          path="/software-gestion-multi-inventario-erp"
          element={<SeoSolutionPage slug="software-gestion-multi-inventario-erp" />}
        />
        <Route
          path="/sistema-pos-offline-colombia"
          element={<SeoSolutionPage slug="sistema-pos-offline-colombia" />}
        />
        <Route
          path="/facturacion-electronica-dian-factus"
          element={<SeoSolutionPage slug="facturacion-electronica-dian-factus" />}
        />
        <Route
          path="/software-repuestos-ferreterias"
          element={<SeoSolutionPage slug="software-repuestos-ferreterias" />}
        />
        <Route path="/privacidad" element={<PrivacyPolicyPage />} />
        <Route path="/terminos" element={<TermsOfServicePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<SelfServeSignup />} />
        <Route path="/suscripcion" element={<SelfServeSignup />} />
        <Route path="/auth-handoff" element={<AuthHandoff />} />
        <Route path="/desktop-handoff" element={<DesktopHandoff />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/pay/:code" element={<PublicCheckout />} />
        <Route path="/catalogo" element={<PublicCatalogPage />} />
        <Route path="/catalogo/:slug" element={<PublicCatalogPage />} />
        <Route path="/mi-cuenta" element={<CustomerPortalPage />} />
        <Route path="/mi-cuenta/:slug" element={<CustomerPortalPage />} />

        {/* Panel SuperAdmin Global */}
        <Route
          path="/superadmin"
          element={
            <ProtectedRoute superAdminOnly>
              <SuperAdmin />
            </ProtectedRoute>
          }
        />

        {/* Mi Sistema, Permisos y Apariencia (Dueños y Usuarios) */}
        <Route
          path="/my-system"
          element={
            <ProtectedRoute>
              <OwnerSystemHub />
            </ProtectedRoute>
          }
        />

        {/* Consulta de disponibilidad */}
        <Route
          path="/availability"
          element={
            <ProtectedRoute requiredModule="availability">
              <Availability />
            </ProtectedRoute>
          }
        />

        {/* Selector de negocios (Dueños, SuperAdmin y Encargados con acceso a módulos internos) */}
        <Route
          path="/businesses"
          element={
            <ProtectedRoute adminOnly>
              <BusinessSelect />
            </ProtectedRoute>
          }
        />
        <Route
          path="/businesses/new"
          element={
            <ProtectedRoute ownerOnly>
              <BusinessCreate />
            </ProtectedRoute>
          }
        />

        {/* Rutas operativas Multi-Sede con UUID en la URL (/b/:businessId/<modulo>) */}
        <Route
          path="/b/:businessId"
          element={
            <ProtectedRoute adminOnly>
              <BusinessScopeGuard>
                <Layout />
              </BusinessScopeGuard>
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="principal" replace />} />
          <Route path="principal" element={<ProtectedRoute requiredModule="dashboard"><OwnerHomeHub /></ProtectedRoute>} />
          <Route path="dashboard" element={<Navigate to="../principal" replace />} />
          <Route path="analitica" element={<ProtectedRoute requiredModule="dashboard"><Dashboard /></ProtectedRoute>} />
          <Route path="reportes-bi" element={<ProtectedRoute requiredModule="bi_builder"><BiReportBuilderPage /></ProtectedRoute>} />
          <Route path="punto-de-venta" element={<ProtectedRoute requiredModule="pos"><Sales /></ProtectedRoute>} />
          <Route path="compras" element={<ProtectedRoute requiredModule="purchases_expenses"><Purchases /></ProtectedRoute>} />
          <Route path="marcas" element={<ProtectedRoute requiredModule="brands"><Brands /></ProtectedRoute>} />
          <Route path="categorias" element={<ProtectedRoute requiredModule="categories"><Categories /></ProtectedRoute>} />
          <Route path="inventario" element={<ProtectedRoute requiredModule="inventory"><Products /></ProtectedRoute>} />
          <Route path="disponibilidad" element={<ProtectedRoute requiredModule="availability"><Availability embedded /></ProtectedRoute>} />
          <Route path="clientes" element={<ProtectedRoute requiredModule="customers"><Customers /></ProtectedRoute>} />
          <Route path="cotizaciones" element={<ProtectedRoute requiredModule="commercial_docs"><CommercialDocsPage /></ProtectedRoute>} />
          <Route path="devoluciones" element={<ProtectedRoute requiredModule="returns"><Returns /></ProtectedRoute>} />
          <Route path="proveedores" element={<ProtectedRoute requiredModule="suppliers"><Suppliers /></ProtectedRoute>} />
          <Route path="pagos-online" element={<ProtectedRoute requiredModule="online_payments"><PaymentLinksPage /></ProtectedRoute>} />
          <Route path="facturacion-dian" element={<ProtectedRoute requiredModule="electronic_invoicing"><ElectronicInvoicingPage /></ProtectedRoute>} />
          <Route path="mapa-sedes" element={<ProtectedRoute requiredModule="geo_maps"><GeoMapPage /></ProtectedRoute>} />
          <Route path="contabilidad" element={<ProtectedRoute requiredModule="accounting_bridge"><AccountingBridgePage /></ProtectedRoute>} />
          <Route path="mi-plan" element={<OwnerSystemHub embedded />} />
          <Route path="roles-permisos" element={<ProtectedRoute ownerOnly><OwnerRolesPage /></ProtectedRoute>} />
          <Route path="sesiones" element={<ActiveSessionsPanel mode="self" />} />
          <Route path="configuracion" element={<Configuration />} />
        </Route>

        {/* Redirecciones automáticas desde rutas legadas hacia /b/:businessId/<modulo> */}
        <Route path="/dashboard" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="principal" /></ProtectedRoute>} />
        <Route path="/analytics" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="analitica" /></ProtectedRoute>} />
        <Route path="/sales" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="punto-de-venta" /></ProtectedRoute>} />
        <Route path="/purchases" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="compras" /></ProtectedRoute>} />
        <Route path="/brands" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="marcas" /></ProtectedRoute>} />
        <Route path="/categories" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="categorias" /></ProtectedRoute>} />
        <Route path="/products" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="inventario" /></ProtectedRoute>} />
        <Route path="/inventory" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="inventario" /></ProtectedRoute>} />
        <Route path="/global-stock" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="disponibilidad" /></ProtectedRoute>} />
        <Route path="/customers" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="clientes" /></ProtectedRoute>} />
        <Route path="/returns" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="devoluciones" /></ProtectedRoute>} />
        <Route path="/suppliers" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="proveedores" /></ProtectedRoute>} />
        <Route path="/payment-links" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="pagos-online" /></ProtectedRoute>} />
        <Route path="/electronic-invoicing" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="facturacion-dian" /></ProtectedRoute>} />
        <Route path="/geo-map" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="mapa-sedes" /></ProtectedRoute>} />
        <Route path="/accounting" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="contabilidad" /></ProtectedRoute>} />
        <Route path="/my-plan" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="mi-plan" /></ProtectedRoute>} />
        <Route path="/roles-permisos" element={<ProtectedRoute ownerOnly><LegacyBusinessRedirect targetSlug="roles-permisos" /></ProtectedRoute>} />
        <Route path="/config" element={<ProtectedRoute adminOnly><LegacyBusinessRedirect targetSlug="configuracion" /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <AICopilotWidget />
          <InteractivePageGuide />
          <CommandPalette />
        </Suspense>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
