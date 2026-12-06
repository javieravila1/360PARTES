import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import BusinessSelect from './pages/businesses/BusinessSelect';
import BusinessCreate from './pages/businesses/BusinessCreate';
import Dashboard from './pages/dashboard/Dashboard';
import Brands from './pages/inventory/Brands';
import Categories from './pages/inventory/Categories';
import Products from './pages/inventory/Products';
import Sales from './pages/sales/Sales';
import Purchases from './pages/purchases/Purchases';
import Suppliers from './pages/purchases/Suppliers';
import Customers from './pages/sales/Customers';
import Returns from './pages/sales/Returns';
import Layout from './components/Layout';
import { useAuthStore } from './store/authStore';

import Configuration from './pages/settings/Configuration';
import Maintenance from './pages/Maintenance';
import Availability from './pages/catalog/Availability';
import SuperAdmin from './pages/superadmin/SuperAdmin';

import { useState, useEffect } from 'react';

// Aplica branding visual dinámico (colores + título) del dueño/tenant
const TenantThemeSync = () => {
  const user = useAuthStore((state) => state.user);
  useEffect(() => {
    const branding = user?.tenant_config?.branding;
    const primary = branding?.primary_color || '#4F46E5';
    const accent = branding?.accent_color || '#10B981';
    document.documentElement.style.setProperty('--brand-primary', primary);
    document.documentElement.style.setProperty('--brand-accent', accent);
    document.title = branding?.brand_name ? `${branding.brand_name} — Gestión` : '360PARTES';
  }, [user]);
  return null;
};

// Protected Route Wrapper
const ProtectedRoute = ({
  children,
  adminOnly = false,
  superAdminOnly = false,
  requiredModule,
}: {
  children: React.ReactNode;
  adminOnly?: boolean;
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
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-500 dark:text-slate-400">
        Verificando permisos...
      </div>
    );
  }
  if (superAdminOnly && !user?.is_superadmin) {
    return <Navigate to={user?.is_staff_only ? '/availability' : '/businesses'} replace />;
  }
  if (adminOnly && user?.is_staff_only) {
    return <Navigate to="/availability" replace />;
  }
  if (requiredModule && !hasModule(requiredModule)) {
    return (
      <div className="h-full min-h-[50vh] flex flex-col items-center justify-center text-center p-8">
        <div className="max-w-md bg-white dark:bg-slate-800 p-8 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Módulo no habilitado</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Esta funcionalidad no está habilitada para tu cuenta. Contacta al SuperAdmin si deseas activarla.
          </p>
        </div>
      </div>
    );
  }
  return <>{children}</>;
};

function App() {
  const isMaintenanceMode = localStorage.getItem('maintenance_mode') === 'true';
  const [isServerDown, setIsServerDown] = useState(false);

  useEffect(() => {
    const handleDown = () => setIsServerDown(true);
    window.addEventListener('backend_down', handleDown);
    return () => window.removeEventListener('backend_down', handleDown);
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isServerDown) {
      // Intentar reconectar cada 5 segundos
      interval = setInterval(async () => {
        try {
          const res = await fetch(`http://${window.location.hostname}:8000/api/v1/health`);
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
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Panel SuperAdmin Global */}
        <Route path="/superadmin" element={
          <ProtectedRoute superAdminOnly>
            <SuperAdmin />
          </ProtectedRoute>
        } />
        
        {/* Consulta de disponibilidad (Encargados, Administradores y SuperAdmin) */}
        <Route path="/availability" element={
          <ProtectedRoute requiredModule="availability">
            <Availability />
          </ProtectedRoute>
        } />

        {/* Protected Routes without Layout (Solo Administradores y SuperAdmin) */}
        <Route path="/businesses" element={
          <ProtectedRoute adminOnly>
            <BusinessSelect />
          </ProtectedRoute>
        } />
        <Route path="/businesses/new" element={
          <ProtectedRoute adminOnly>
            <BusinessCreate />
          </ProtectedRoute>
        } />
        
        {/* Protected Routes with Layout (Solo Administradores y SuperAdmin) */}
        <Route path="/" element={<ProtectedRoute adminOnly><Layout /></ProtectedRoute>}>
          <Route path="dashboard" element={<ProtectedRoute requiredModule="dashboard"><Dashboard /></ProtectedRoute>} />
          <Route path="sales" element={<ProtectedRoute requiredModule="pos"><Sales /></ProtectedRoute>} />
          <Route path="purchases" element={<ProtectedRoute requiredModule="purchases_expenses"><Purchases /></ProtectedRoute>} />
          <Route path="brands" element={<ProtectedRoute requiredModule="brands"><Brands /></ProtectedRoute>} />
          <Route path="categories" element={<ProtectedRoute requiredModule="categories"><Categories /></ProtectedRoute>} />
          <Route path="products" element={<ProtectedRoute requiredModule="inventory"><Products /></ProtectedRoute>} />
          <Route path="inventory" element={<ProtectedRoute requiredModule="inventory"><Products /></ProtectedRoute>} />
          <Route path="customers" element={<ProtectedRoute requiredModule="customers"><Customers /></ProtectedRoute>} />
          <Route path="returns" element={<ProtectedRoute requiredModule="returns"><Returns /></ProtectedRoute>} />
          <Route path="suppliers" element={<ProtectedRoute requiredModule="suppliers"><Suppliers /></ProtectedRoute>} />
          <Route path="config" element={<Configuration />} />
          
          <Route index element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
