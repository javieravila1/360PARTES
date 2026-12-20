import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Login from "./pages/auth/Login";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import BusinessSelect from "./pages/businesses/BusinessSelect";
import BusinessCreate from "./pages/businesses/BusinessCreate";
import Dashboard from "./pages/dashboard/Dashboard";
import OwnerHomeHub from "./pages/dashboard/OwnerHomeHub";
import Brands from "./pages/inventory/Brands";
import Categories from "./pages/inventory/Categories";
import Products from "./pages/inventory/Products";
import Sales from "./pages/sales/Sales";
import Purchases from "./pages/purchases/Purchases";
import Suppliers from "./pages/purchases/Suppliers";
import Customers from "./pages/sales/Customers";
import Returns from "./pages/sales/Returns";
import Layout from "./components/Layout";
import AICopilotWidget from "./components/AICopilotWidget";
import ReadingGuideOverlay from "./components/ReadingGuideOverlay";
import LiquidGlassLight from "./components/LiquidGlassLight";
import { useAuthStore } from "./store/authStore";
import { useBusinessStore } from "./store/businessStore";
import { useThemeStore } from "./store/themeStore";

import Configuration from "./pages/settings/Configuration";
import OwnerSystemHub from "./pages/settings/OwnerSystemHub";
import Maintenance from "./pages/Maintenance";
import Availability from "./pages/catalog/Availability";
import SuperAdmin from "./pages/superadmin/SuperAdmin";
import PaymentLinksPage from "./pages/payments/PaymentLinksPage";
import PublicCheckout from "./pages/payments/PublicCheckout";
import ElectronicInvoicingPage from "./pages/fiscal/ElectronicInvoicingPage";
import GeoMapPage from "./pages/geo/GeoMapPage";
import LandingPage from "./pages/landing/LandingPage";
import PrivacyPolicyModal, {
  PrivacyPolicyPage,
} from "./components/PrivacyPolicyModal";
import ForceChangePasswordModal from "./components/ForceChangePasswordModal";
import apiClient from "./api/client";

import { useState, useEffect } from "react";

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

    root.setAttribute("data-contrast", effectiveContrast);
    root.setAttribute("data-font-scale", effectiveFontScale);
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
const ROUTE_TITLES: Record<string, string> = {
  "/login": "Iniciar Sesión",
  "/forgot-password": "Recuperar Contraseña",
  "/reset-password": "Restablecer Contraseña",
  "/privacidad": "Política de Privacidad",
  "/superadmin": "SuperAdmin",
  "/businesses": "Mis Negocios",
  "/businesses/new": "Nuevo Negocio",
  "/my-system": "Mi Plan y Apariencia",
  "/my-plan": "Mi Plan y Apariencia",
  "/availability": "Disponibilidad Global",
  "/global-stock": "Disponibilidad Global",
  "/dashboard": "Principal",
  "/analytics": "Analítica BI",
  "/sales": "Punto de Venta",
  "/products": "Inventario y Catálogo",
  "/inventory": "Inventario y Catálogo",
  "/brands": "Marcas",
  "/categories": "Categorías",
  "/purchases": "Compras y Gastos",
  "/suppliers": "Proveedores",
  "/customers": "Clientes",
  "/returns": "Devoluciones",
  "/payment-links": "Pagos en Línea",
  "/electronic-invoicing": "Facturación Electrónica DIAN",
  "/geo-map": "Mapa de Sedes",
  "/config": "Configuración",
};

const BUSINESS_SCOPED_ROUTES = new Set([
  "/dashboard",
  "/analytics",
  "/sales",
  "/products",
  "/inventory",
  "/brands",
  "/categories",
  "/purchases",
  "/suppliers",
  "/customers",
  "/returns",
  "/payment-links",
  "/electronic-invoicing",
  "/geo-map",
  "/global-stock",
  "/my-plan",
  "/config",
]);

const RouteTitleSync = () => {
  const { pathname } = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);

  useEffect(() => {
    const cleanPath = pathname.replace(/\/+$/, "") || "/";
    const brandName = (isAuthenticated && user?.tenant_config?.branding?.brand_name) || "360PARTES";

    if (cleanPath === "/" || cleanPath === "/inicio") {
      document.title =
        "360PARTES — Software Comercial, Inventario, POS y Facturación DIAN";
      return;
    }

    if (cleanPath.startsWith("/pay/")) {
      document.title = "Pago Seguro · 360PARTES";
      return;
    }

    const pageTitle = ROUTE_TITLES[cleanPath];
    if (!pageTitle) {
      document.title = brandName;
      return;
    }

    if (isAuthenticated && BUSINESS_SCOPED_ROUTES.has(cleanPath) && currentBusiness?.name) {
      const bizName = currentBusiness.name.trim();
      const suffix =
        bizName.toLowerCase() === brandName.toLowerCase()
          ? brandName
          : `${bizName} · ${brandName}`;
      document.title = `${pageTitle} — ${suffix}`;
      return;
    }

    document.title = `${pageTitle} · ${brandName}`;
  }, [pathname, isAuthenticated, user, currentBusiness]);

  return null;
};

// Guardia global de cumplimiento: cambio obligatorio de contraseña temporal + política de privacidad Ley 1581
const SecurityComplianceGate = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const [acceptingPrivacy, setAcceptingPrivacy] = useState(false);

  if (!isAuthenticated || !user) return null;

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

// Decide entre Landing Page pública (visitantes y Googlebot) o redirección al panel del usuario autenticado
const RootEntry = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  if (!isAuthenticated) {
    return <LandingPage />;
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
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const userLoaded = useAuthStore((state) => state.userLoaded);
  const fetchMe = useAuthStore((state) => state.fetchMe);
  const hasModule = useAuthStore((state) => state.hasModule);

  useEffect(() => {
    if (isAuthenticated && !userLoaded) {
      fetchMe();
    }
  }, [isAuthenticated, userLoaded, fetchMe]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!userLoaded && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Verificando permisos...
      </div>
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
          <h2 className="text-lg font-semibold mb-2">Módulo no habilitado</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Esta funcionalidad no está habilitada para tu cuenta. Contacta al
            administrador si deseas activarla.
          </p>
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
    const handleDown = () => setIsServerDown(true);
    window.addEventListener("backend_down", handleDown);
    return () => window.removeEventListener("backend_down", handleDown);
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isServerDown) {
      interval = setInterval(async () => {
        try {
          const res = await fetch(
            `http://${window.location.hostname}:8000/api/v1/health`,
          );
          if (res.ok) setIsServerDown(false);
        } catch (e) {
          // Aún desconectado
        }
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isServerDown]);

  if (isMaintenanceMode || isServerDown) {
    return <Maintenance isServerDown={isServerDown} />;
  }

  return (
    <BrowserRouter>
      <TenantThemeSync />
      <RouteTitleSync />
      <SecurityComplianceGate />
      <ReadingGuideOverlay />
      <LiquidGlassLight />
      <ToastContainer
        position="top-right"
        autoClose={3200}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss={false}
      />
      <Routes>
        <Route path="/" element={<RootEntry />} />
        <Route path="/inicio" element={<LandingPage />} />
        <Route path="/privacidad" element={<PrivacyPolicyPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/pay/:code" element={<PublicCheckout />} />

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

        {/* Rutas operativas dentro de un negocio (conservan sidebar y negocio activo) */}
        <Route
          element={
            <ProtectedRoute adminOnly>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route
            path="dashboard"
            element={
              <ProtectedRoute requiredModule="dashboard">
                <OwnerHomeHub />
              </ProtectedRoute>
            }
          />
          <Route
            path="analytics"
            element={
              <ProtectedRoute requiredModule="dashboard">
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="sales"
            element={
              <ProtectedRoute requiredModule="pos">
                <Sales />
              </ProtectedRoute>
            }
          />
          <Route
            path="purchases"
            element={
              <ProtectedRoute requiredModule="purchases_expenses">
                <Purchases />
              </ProtectedRoute>
            }
          />
          <Route
            path="brands"
            element={
              <ProtectedRoute requiredModule="brands">
                <Brands />
              </ProtectedRoute>
            }
          />
          <Route
            path="categories"
            element={
              <ProtectedRoute requiredModule="categories">
                <Categories />
              </ProtectedRoute>
            }
          />
          <Route
            path="products"
            element={
              <ProtectedRoute requiredModule="inventory">
                <Products />
              </ProtectedRoute>
            }
          />
          <Route
            path="inventory"
            element={
              <ProtectedRoute requiredModule="inventory">
                <Products />
              </ProtectedRoute>
            }
          />
          <Route
            path="global-stock"
            element={
              <ProtectedRoute requiredModule="availability">
                <Availability embedded />
              </ProtectedRoute>
            }
          />
          <Route
            path="customers"
            element={
              <ProtectedRoute requiredModule="customers">
                <Customers />
              </ProtectedRoute>
            }
          />
          <Route
            path="returns"
            element={
              <ProtectedRoute requiredModule="returns">
                <Returns />
              </ProtectedRoute>
            }
          />
          <Route
            path="suppliers"
            element={
              <ProtectedRoute requiredModule="suppliers">
                <Suppliers />
              </ProtectedRoute>
            }
          />
          <Route
            path="payment-links"
            element={
              <ProtectedRoute requiredModule="online_payments">
                <PaymentLinksPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="electronic-invoicing"
            element={
              <ProtectedRoute requiredModule="electronic_invoicing">
                <ElectronicInvoicingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="geo-map"
            element={
              <ProtectedRoute requiredModule="geo_maps">
                <GeoMapPage />
              </ProtectedRoute>
            }
          />
          <Route path="my-plan" element={<OwnerSystemHub embedded />} />
          <Route path="config" element={<Configuration />} />
        </Route>
      </Routes>
      <AICopilotWidget />
    </BrowserRouter>
  );
}

export default App;
