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

import { useState, useEffect } from 'react';

// Protected Route Wrapper
const ProtectedRoute = ({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const userLoaded = useAuthStore((state) => state.userLoaded);
  const fetchMe = useAuthStore((state) => state.fetchMe);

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
  if (adminOnly && user?.is_staff_only) {
    return <Navigate to="/availability" replace />;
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
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        
        {/* Consulta de disponibilidad (Encargados y Administradores) */}
        <Route path="/availability" element={
          <ProtectedRoute>
            <Availability />
          </ProtectedRoute>
        } />

        {/* Protected Routes without Layout (Solo Administradores) */}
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
        
        {/* Protected Routes with Layout (Solo Administradores) */}
        <Route path="/" element={<ProtectedRoute adminOnly><Layout /></ProtectedRoute>}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="sales" element={<Sales />} />
          <Route path="purchases" element={<Purchases />} />
          <Route path="brands" element={<Brands />} />
          <Route path="categories" element={<Categories />} />
          <Route path="products" element={<Products />} />
          <Route path="inventory" element={<Products />} />
          <Route path="customers" element={<Customers />} />
          <Route path="returns" element={<Returns />} />
          <Route path="suppliers" element={<Suppliers />} />
          <Route path="config" element={<Configuration />} />
          
          <Route index element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
