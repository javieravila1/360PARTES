import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import apiClient from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { useBusinessStore } from '../../store/businessStore';
import { toast } from 'react-toastify';
import {
  Search,
  Store,
  Package,
  Layers,
  Tag,
  FolderTree,
  RefreshCw,
  LogOut,
  Sun,
  Moon,
  X,
  Image as ImageIcon,
  LayoutGrid,
  List,
  ArrowLeft,
  Key,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Wifi,
  WifiOff,
  MapPin,
  Hash,
} from 'lucide-react';

interface PublicBatch {
  id: string;
  current_stock: number;
  selling_price: number;
}

interface AvailabilityItem {
  id: string;
  business_id: string;
  business_name: string;
  business_currency: string;
  name: string;
  sku?: string | null;
  barcode?: string | null;
  description?: string | null;
  image?: string | null;
  category_id?: string | null;
  category_name?: string | null;
  brand_id?: string | null;
  brand_name?: string | null;
  selling_price: number;
  wholesale_price?: number | null;
  current_stock: number;
  min_stock: number;
  unit_measure: string;
  location?: string | null;
  manufacturer_ref?: string | null;
  oem?: string | null;
  part_model?: string | null;
  part_year?: string | null;
  engine_displacement?: string | null;
  notes?: string | null;
  updated_at?: string | null;
  batches: PublicBatch[];
}

interface BusinessSummary {
  id: string;
  name: string;
  currency: string;
  role: string;
  total_products: number;
  in_stock_products: number;
  total_units: number;
}

interface AvailabilityResponse {
  businesses: BusinessSummary[];
  categories: string[];
  brands: string[];
  items: AvailabilityItem[];
  summary: {
    total_businesses: number;
    total_products: number;
    in_stock_products: number;
    out_of_stock_products: number;
    total_units: number;
  };
  updated_at: string;
}

interface GroupedProduct {
  key: string;
  name: string;
  category_name?: string | null;
  brand_name?: string | null;
  sku?: string | null;
  image?: string | null;
  total_stock: number;
  min_price: number;
  max_price: number;
  entries: AvailabilityItem[];
}

const formatMoney = (value: number, currency = '$') => {
  const symbol = currency === 'COP' || !currency ? '$' : currency;
  return `${symbol}${Number(value || 0).toLocaleString('es-CO', { maximumFractionDigits: 0 })}`;
};

const formatStock = (value: number) => {
  const num = Number(value || 0);
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
};

export default function Availability({ embedded = false }: { embedded?: boolean } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);
  const isStaffOnly = Boolean(user?.is_staff_only);
  const branding = user?.tenant_config?.branding;
  const brandName = branding?.brand_name || '360PARTES';
  const brandPrimary = branding?.primary_color || '#0F4C81';

  const handleSmartBack = () => {
    const returnTo = (location.state as any)?.returnTo as string | undefined;
    if (returnTo) {
      navigate(returnTo);
      return;
    }
    if (window.history.length > 2) {
      navigate(-1);
      return;
    }
    if (currentBusiness) {
      navigate('/');
      return;
    }
    navigate(user?.is_superadmin ? '/superadmin' : '/businesses');
  };

  const [data, setData] = useState<AvailabilityResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [wsConnected, setWsConnected] = useState(false);

  // Filtros
  const [selectedBusinessId, setSelectedBusinessId] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [onlyInStock, setOnlyInStock] = useState(true);
  const [viewMode, setViewMode] = useState<'GROUPED' | 'LIST'>('LIST');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 24;

  // Modales
  const [detailItem, setDetailItem] = useState<AvailabilityItem | null>(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ current: '', next: '' });
  const [showPasswords, setShowPasswords] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Tema oscuro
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

  const fetchAvailability = async (silent = false) => {
    if (silent) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      const res = await apiClient.get<AvailabilityResponse>('/catalog/availability');
      setData(res.data);
    } catch (e: any) {
      if (!silent) {
        toast.error(e?.response?.data?.detail || 'Error al cargar disponibilidad de productos');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Cargar datos iniciales + WebSocket en tiempo real con reconexión automática
  const fetchRef = useRef(fetchAvailability);
  fetchRef.current = fetchAvailability;

  useEffect(() => {
    fetchAvailability(false);

    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    let disposed = false;

    const connectWs = () => {
      if (disposed) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const base = apiClient.defaults.baseURL;
      const wsUrl = base
        ? base.replace(/^http/, 'ws') + '/ws'
        : `${protocol}//${window.location.hostname}:8000/api/v1/ws`;

      try {
        ws = new WebSocket(wsUrl);
        ws.onopen = () => setWsConnected(true);
        ws.onmessage = () => {
          if (debounceTimer) clearTimeout(debounceTimer);
          debounceTimer = setTimeout(() => {
            fetchRef.current(true);
          }, 300);
        };
        ws.onclose = () => {
          setWsConnected(false);
          if (!disposed) {
            reconnectTimer = setTimeout(connectWs, 4000);
          }
        };
        ws.onerror = () => {
          setWsConnected(false);
          ws?.close();
        };
      } catch {
        setWsConnected(false);
        if (!disposed) {
          reconnectTimer = setTimeout(connectWs, 5000);
        }
      }
    };

    connectWs();

    return () => {
      disposed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (debounceTimer) clearTimeout(debounceTimer);
      ws?.close();
    };
  }, []);

  // Reset página al cambiar filtros
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedBusinessId, searchTerm, selectedCategory, selectedBrand, onlyInStock, viewMode]);

  // Opciones dinámicas de categorías y marcas según el negocio seleccionado
  const availableCategories = useMemo(() => {
    if (!data) return [];
    if (selectedBusinessId === 'ALL') return data.categories;
    const set = new Set<string>();
    data.items.forEach((item) => {
      if (item.business_id === selectedBusinessId && item.category_name) {
        set.add(item.category_name);
      }
    });
    return Array.from(set).sort();
  }, [data, selectedBusinessId]);

  const availableBrands = useMemo(() => {
    if (!data) return [];
    if (selectedBusinessId === 'ALL') return data.brands;
    const set = new Set<string>();
    data.items.forEach((item) => {
      if (item.business_id === selectedBusinessId && item.brand_name) {
        set.add(item.brand_name);
      }
    });
    return Array.from(set).sort();
  }, [data, selectedBusinessId]);

  // Limpiar categoría/marca si ya no aplica al negocio elegido
  useEffect(() => {
    if (selectedCategory && !availableCategories.includes(selectedCategory)) {
      setSelectedCategory('');
    }
    if (selectedBrand && !availableBrands.includes(selectedBrand)) {
      setSelectedBrand('');
    }
  }, [availableCategories, availableBrands, selectedCategory, selectedBrand]);

  // Filtrado de productos
  const filteredItems = useMemo(() => {
    if (!data) return [];
    const term = searchTerm.trim().toLowerCase();

    return data.items.filter((item) => {
      if (selectedBusinessId !== 'ALL' && item.business_id !== selectedBusinessId) return false;
      if (onlyInStock && item.current_stock <= 0) return false;
      if (selectedCategory && item.category_name !== selectedCategory) return false;
      if (selectedBrand && item.brand_name !== selectedBrand) return false;
      if (term) {
        const match =
          (item.name || '').toLowerCase().includes(term) ||
          (item.sku || '').toLowerCase().includes(term) ||
          (item.barcode || '').toLowerCase().includes(term) ||
          (item.business_name || '').toLowerCase().includes(term) ||
          (item.brand_name || '').toLowerCase().includes(term) ||
          (item.category_name || '').toLowerCase().includes(term) ||
          (item.manufacturer_ref || '').toLowerCase().includes(term) ||
          (item.oem || '').toLowerCase().includes(term) ||
          (item.part_model || '').toLowerCase().includes(term);
        if (!match) return false;
      }
      return true;
    });
  }, [data, selectedBusinessId, onlyInStock, selectedCategory, selectedBrand, searchTerm]);

  // Agrupación por producto para comparar disponibilidad entre negocios
  const groupedProducts = useMemo<GroupedProduct[]>(() => {
    const map = new Map<string, GroupedProduct>();
    for (const item of filteredItems) {
      const key = `${(item.name || '').trim().toUpperCase()}||${item.brand_name || ''}||${item.category_name || ''}`;
      const existing = map.get(key);
      if (existing) {
        existing.entries.push(item);
        existing.total_stock += item.current_stock;
        existing.min_price = Math.min(existing.min_price, item.selling_price);
        existing.max_price = Math.max(existing.max_price, item.selling_price);
        if (!existing.image && item.image) existing.image = item.image;
        if (!existing.sku && item.sku) existing.sku = item.sku;
      } else {
        map.set(key, {
          key,
          name: item.name,
          category_name: item.category_name,
          brand_name: item.brand_name,
          sku: item.sku,
          image: item.image,
          total_stock: item.current_stock,
          min_price: item.selling_price,
          max_price: item.selling_price,
          entries: [item],
        });
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })
    );
  }, [filteredItems]);

  // Otras sucursales con el mismo producto para el modal de detalle
  const sameProductInOtherBusinesses = useMemo(() => {
    if (!detailItem || !data) return [];
    const targetName = (detailItem.name || '').trim().toUpperCase();
    return data.items.filter(
      (i) => (i.name || '').trim().toUpperCase() === targetName && i.id !== detailItem.id
    );
  }, [detailItem, data]);

  // Totales dinámicos según filtros
  const filteredStats = useMemo(() => {
    const bizSet = new Set<string>();
    let inStockCount = 0;
    let totalUnits = 0;
    for (const item of filteredItems) {
      bizSet.add(item.business_id);
      if (item.current_stock > 0) {
        inStockCount += 1;
        totalUnits += item.current_stock;
      }
    }
    return {
      businessesCount: selectedBusinessId === 'ALL' ? (data?.businesses.length || 0) : 1,
      matchingBusinessesCount: bizSet.size,
      totalItems: filteredItems.length,
      inStockCount,
      totalUnits,
    };
  }, [filteredItems, selectedBusinessId, data]);

  const totalRecords = viewMode === 'GROUPED' ? groupedProducts.length : filteredItems.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / itemsPerPage));
  const paginatedList = filteredItems.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const paginatedGroups = groupedProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const hasActiveFilters = Boolean(
    selectedBusinessId !== 'ALL' || searchTerm.trim() || selectedCategory || selectedBrand || !onlyInStock
  );

  const clearFilters = () => {
    setSelectedBusinessId('ALL');
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedBrand('');
    setOnlyInStock(true);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.next.length < 6) {
      toast.warning('La nueva contraseña debe tener al menos 6 caracteres');
      return;
    }
    setSavingPassword(true);
    try {
      await apiClient.put('/auth/change-password', {
        current_password: passwordForm.current,
        new_password: passwordForm.next,
      });
      toast.success('Contraseña actualizada correctamente');
      setPasswordForm({ current: '', next: '' });
      setShowPasswordModal(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Error al actualizar contraseña');
    } finally {
      setSavingPassword(false);
    }
  };

  const getStockBadge = (stock: number) => {
    if (stock <= 0) {
      return 'bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-400 border border-rose-200/70 dark:border-rose-800/50';
    }
    if (stock <= 5) {
      return 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-400 border border-amber-200/70 dark:border-amber-800/50';
    }
    return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/50';
  };

  return (
    <div className={embedded ? 'space-y-5' : 'min-h-screen transition-colors'}>
      {/* Header superior (solo en vista independiente, oculto cuando se abre dentro del negocio) */}
      {!embedded && (
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800" style={{ backgroundColor: darkMode ? 'var(--erp-surface-dark)' : 'var(--erp-surface)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {!isStaffOnly && (
              <button
                onClick={handleSmartBack}
                className="btn-secondary p-2"
                title="Volver"
              >
                <ArrowLeft size={16} />
              </button>
            )}
            <div
              className="w-9 h-9 text-white rounded-md flex items-center justify-center font-mono-num font-semibold text-xs overflow-hidden shrink-0"
              style={{ backgroundColor: brandPrimary }}
            >
              {branding?.logo_url ? (
                <img src={branding.logo_url} alt={brandName} className="w-full h-full object-cover" />
              ) : (
                brandName.substring(0, 3).toUpperCase()
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-semibold text-base tracking-tight leading-tight">
                  Consulta de Disponibilidad
                </h1>
                <span className="hidden sm:inline-flex erp-badge bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {isStaffOnly ? 'Encargado · Solo lectura' : 'Vista Global'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>
                  {user ? `${user.first_name} ${user.last_name}`.trim() || user.email : 'Usuario'}
                </span>
                <span>·</span>
                {wsConnected ? (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                    <Wifi size={11} /> Tiempo real
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <WifiOff size={11} /> Reconectando...
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchAvailability(true)}
              disabled={refreshing}
              className="btn-secondary text-xs px-3 py-2"
              title="Actualizar stock ahora"
            >
              <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Actualizar</span>
            </button>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="btn-secondary p-2"
              title="Cambiar tema"
            >
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <button
              onClick={() => setShowPasswordModal(true)}
              className="btn-secondary p-2"
              title="Cambiar mi contraseña"
            >
              <Key size={15} />
            </button>

            <button
              onClick={handleLogout}
              className="btn-secondary text-xs px-3 py-2 text-rose-600 dark:text-rose-400"
              title="Cerrar sesión"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>
      )}

      <main className={embedded ? 'space-y-5' : 'max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5'}>
        {/* Tarjetas resumen */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="floating-card p-4 flex items-center gap-3.5">
            <div className="p-2.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              <Store size={19} />
            </div>
            <div>
              <p className="text-[11px] font-mono-num uppercase tracking-wider text-slate-500">
                Negocios consultados
              </p>
              <p className="text-xl font-semibold font-mono-num">
                {selectedBusinessId === 'ALL'
                  ? `${filteredStats.businessesCount} negocios`
                  : data?.businesses.find((b) => b.id === selectedBusinessId)?.name || '1 negocio'}
              </p>
            </div>
          </div>

          <div className="floating-card p-4 flex items-center gap-3.5">
            <div className="p-2.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Package size={19} />
            </div>
            <div>
              <p className="text-[11px] font-mono-num uppercase tracking-wider text-slate-500">
                Productos disponibles
              </p>
              <p className="text-xl font-semibold font-mono-num text-emerald-600 dark:text-emerald-400">
                {filteredStats.inStockCount.toLocaleString('es-CO')}
                {!onlyInStock && (
                  <span className="text-xs font-normal text-slate-400 ml-1.5">
                    / {filteredStats.totalItems.toLocaleString('es-CO')}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="floating-card p-4 flex items-center gap-3.5">
            <div className="p-2.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              <Layers size={19} />
            </div>
            <div>
              <p className="text-[11px] font-mono-num uppercase tracking-wider text-slate-500">
                Unidades en stock
              </p>
              <p className="text-xl font-semibold font-mono-num">
                {formatStock(filteredStats.totalUnits)}
              </p>
            </div>
          </div>
        </div>

        {/* Selector rápido de negocios */}
        {data && data.businesses.length > 0 && (
          <div className="floating-card p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-mono-num font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Store size={13} /> Filtrar por negocio
              </span>
              <span className="text-[11px] font-mono-num text-slate-400">
                {data.businesses.length} negocio{data.businesses.length === 1 ? '' : 's'}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setSelectedBusinessId('ALL')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition flex items-center gap-2 cursor-pointer border ${
                  selectedBusinessId === 'ALL'
                    ? 'text-white border-transparent'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                style={selectedBusinessId === 'ALL' ? { backgroundColor: brandPrimary } : undefined}
              >
                <span>Todos los negocios</span>
                <span className="font-mono-num text-[10.5px] opacity-80">
                  {data.summary.in_stock_products}
                </span>
              </button>

              {data.businesses.map((biz) => {
                const active = selectedBusinessId === biz.id;
                return (
                  <button
                    key={biz.id}
                    onClick={() => setSelectedBusinessId(biz.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition flex items-center gap-2 cursor-pointer border ${
                      active
                        ? 'text-white border-transparent'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                    style={active ? { backgroundColor: brandPrimary } : undefined}
                  >
                    <span>{biz.name}</span>
                    <span className={`font-mono-num text-[10.5px] ${active ? 'text-white/90' : 'text-emerald-600 dark:text-emerald-400'}`}>
                      {biz.in_stock_products}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Barra de búsqueda y filtros por categoría / marca / stock / vista */}
        <div className="floating-card p-4 space-y-3">
          <div className="flex flex-col lg:flex-row gap-2.5">
            <div className="flex-1 relative">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por nombre del repuesto, SKU, código, referencia o modelo..."
                className="input-field pl-10 pr-9"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <div className="sm:min-w-[200px] relative">
              <FolderTree
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="input-field pl-9 cursor-pointer"
              >
                <option value="">Todas las categorías ({availableCategories.length})</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:min-w-[200px] relative">
              <Tag
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="input-field pl-9 cursor-pointer"
              >
                <option value="">Todas las marcas ({availableBrands.length})</option>
                {availableBrands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 dark:border-slate-600"
                />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                  Mostrar solo productos con stock disponible
                </span>
              </label>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="btn-secondary text-xs px-2.5 py-1 text-rose-600 dark:text-rose-400"
                >
                  <X size={13} /> Limpiar filtros
                </button>
              )}
            </div>

            <div className="inline-flex items-center bg-slate-100 dark:bg-slate-900/70 p-1 rounded-md border border-slate-200/70 dark:border-slate-800">
              <button
                onClick={() => setViewMode('LIST')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition cursor-pointer ${
                  viewMode === 'LIST'
                    ? 'text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                }`}
                style={viewMode === 'LIST' ? { backgroundColor: brandPrimary } : undefined}
              >
                <List size={13} /> Lista detallada
              </button>
              <button
                onClick={() => setViewMode('GROUPED')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-medium transition cursor-pointer ${
                  viewMode === 'GROUPED'
                    ? 'text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                }`}
                style={viewMode === 'GROUPED' ? { backgroundColor: brandPrimary } : undefined}
              >
                <LayoutGrid size={13} /> Comparar por producto
              </button>
            </div>
          </div>
        </div>

        {/* Contenido principal */}
        {loading ? (
          <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] rounded-2xl border border-slate-200 dark:border-slate-700 p-16 flex flex-col items-center justify-center gap-3 text-slate-500">
            <RefreshCw size={28} className="animate-spin text-indigo-500" />
            <p className="text-sm font-medium">Cargando disponibilidad de inventario...</p>
          </div>
        ) : totalRecords === 0 ? (
          <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] rounded-2xl border border-slate-200 dark:border-slate-700 p-16 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-400">
              <Package size={28} />
            </div>
            <h3 className="text-base font-bold text-slate-700 dark:text-slate-200">
              No se encontraron productos disponibles
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Intenta cambiar la búsqueda, el negocio, la categoría, la marca o desactivar el filtro de solo stock disponible.
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="px-4 py-2 rounded-xl bg-[var(--brand-primary)] text-white text-xs font-bold hover:bg-indigo-700 transition"
              >
                Restablecer filtros
              </button>
            )}
          </div>
        ) : viewMode === 'LIST' ? (
          /* VISTA TABLA DETALLADA */
          <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] rounded-2xl border border-slate-200/80 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="px-5 py-3.5 text-xs font-bold text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                      Producto
                    </th>
                    <th className="px-5 py-3.5 text-xs font-bold text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                      Negocio
                    </th>
                    <th className="px-5 py-3.5 text-xs font-bold text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                      Marca
                    </th>
                    <th className="px-5 py-3.5 text-xs font-bold text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                      Categoría
                    </th>
                    <th className="px-5 py-3.5 text-xs font-bold text-slate-500 dark:text-slate-300 uppercase tracking-wider">
                      Precio de Venta
                    </th>
                    <th className="px-5 py-3.5 text-xs font-bold text-slate-500 dark:text-slate-300 uppercase tracking-wider text-right">
                      Disponible
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedList.map((item) => {
                    const distinctPrices = Array.from(
                      new Set(item.batches.map((b) => b.selling_price).filter((p) => p > 0))
                    ).sort((a, b) => a - b);

                    return (
                      <tr
                        key={item.id}
                        onClick={() => setDetailItem(item)}
                        className="border-b border-slate-100 dark:border-slate-700/70 hover:bg-indigo-50/40 dark:hover:bg-slate-700/40 transition-colors cursor-pointer"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-11 h-11 rounded-xl object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0"
                              />
                            ) : (
                              <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-400 flex-shrink-0">
                                <ImageIcon size={18} />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                                {item.name}
                              </p>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                                {item.sku && <span className="font-mono">SKU: {item.sku}</span>}
                                {item.location && (
                                  <span className="inline-flex items-center gap-0.5">
                                    <MapPin size={11} /> {item.location}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700">
                            <Store size={12} className="text-slate-400" />
                            {item.business_name}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-xs">
                          {item.brand_name ? (
                            <span className="erp-badge bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                              {item.brand_name}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-xs">
                          {item.category_name ? (
                            <span className="erp-badge bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                              {item.category_name}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-mono-num font-semibold text-sm text-slate-900 dark:text-white">
                            {formatMoney(item.selling_price, item.business_currency)}
                          </p>
                          {distinctPrices.length > 1 && (
                            <p className="text-[11px] font-mono-num text-slate-500">
                              Lotes: {distinctPrices.map((p) => formatMoney(p, item.business_currency)).join(' / ')}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <span
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${getStockBadge(
                              item.current_stock
                            )}`}
                          >
                            {item.current_stock > 0 ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
                            {formatStock(item.current_stock)} {item.unit_measure || 'UN'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex flex-wrap justify-between items-center gap-3 px-5 py-3.5 bg-slate-50 dark:bg-slate-800/70 border-t border-slate-100 dark:border-slate-700">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Mostrando {(currentPage - 1) * itemsPerPage + 1} a{' '}
                  {Math.min(currentPage * itemsPerPage, totalRecords)} de {totalRecords} registros
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    Anterior
                  </button>
                  <span className="text-xs font-bold px-2">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* VISTA COMPARATIVA POR PRODUCTO ENTRE NEGOCIOS */
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {paginatedGroups.map((group) => (
                <div
                  key={group.key}
                  className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] rounded-2xl border border-slate-200/80 dark:border-slate-700 shadow-sm p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      {group.image ? (
                        <img
                          src={group.image}
                          alt={group.name}
                          className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-400 flex-shrink-0">
                          <Package size={20} />
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-900 dark:text-white leading-snug">
                          {group.name}
                        </h3>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {group.brand_name && (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
                              {group.brand_name}
                            </span>
                          )}
                          {group.category_name && (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400">
                              {group.category_name}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-black ${getStockBadge(group.total_stock)}`}>
                        Total: {formatStock(group.total_stock)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-slate-100 dark:border-slate-700/70 pt-3">
                    {group.entries.map((entry) => (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => setDetailItem(entry)}
                        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/50 hover:bg-indigo-50 dark:hover:bg-slate-700/60 border border-slate-100 dark:border-slate-700/60 transition text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Store size={14} className="text-indigo-500 flex-shrink-0" />
                          <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate">
                            {entry.business_name}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <span className="text-sm font-black text-slate-900 dark:text-white">
                            {formatMoney(entry.selling_price, entry.business_currency)}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${getStockBadge(
                              entry.current_stock
                            )}`}
                          >
                            {formatStock(entry.current_stock)} {entry.unit_measure || 'UN'}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex flex-wrap justify-between items-center gap-3 px-5 py-3.5 bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] rounded-2xl border border-slate-200 dark:border-slate-700">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Mostrando {(currentPage - 1) * itemsPerPage + 1} a{' '}
                  {Math.min(currentPage * itemsPerPage, totalRecords)} de {totalRecords} productos agrupados
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    Anterior
                  </button>
                  <span className="text-xs font-bold px-2">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modal de detalle del producto (Solo lectura, sin costos) */}
      {detailItem && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setDetailItem(null)}
        >
          <div
            className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                {detailItem.image ? (
                  <img
                    src={detailItem.image}
                    alt={detailItem.name}
                    className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 flex-shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-400 flex-shrink-0">
                    <Package size={26} />
                  </div>
                )}
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 mb-1">
                    <Store size={12} /> {detailItem.business_name}
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    {detailItem.name}
                  </h2>
                </div>
              </div>
              <button
                onClick={() => setDetailItem(null)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-700">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Precio de Venta</p>
                <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {formatMoney(detailItem.selling_price, detailItem.business_currency)}
                </p>
                {detailItem.wholesale_price ? (
                  <p className="text-xs text-slate-500 mt-1">
                    Mayorista: {formatMoney(detailItem.wholesale_price, detailItem.business_currency)}
                  </p>
                ) : null}
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-700">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Stock Disponible</p>
                <p
                  className={`text-2xl font-black mt-1 ${
                    detailItem.current_stock <= 0
                      ? 'text-rose-600 dark:text-rose-400'
                      : detailItem.current_stock <= 5
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {formatStock(detailItem.current_stock)}{' '}
                  <span className="text-sm font-bold">{detailItem.unit_measure || 'UN'}</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/30">
                <span className="text-slate-400 block">Categoría</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {detailItem.category_name || 'Sin categoría'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/30">
                <span className="text-slate-400 block">Marca</span>
                <span className="font-bold text-slate-800 dark:text-slate-100">
                  {detailItem.brand_name || 'Sin marca'}
                </span>
              </div>
              {detailItem.sku && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/30">
                  <span className="text-slate-400 flex items-center gap-1">
                    <Hash size={11} /> SKU / Código
                  </span>
                  <span className="font-bold font-mono text-slate-800 dark:text-slate-100">{detailItem.sku}</span>
                </div>
              )}
              {detailItem.location && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/30">
                  <span className="text-slate-400 flex items-center gap-1">
                    <MapPin size={11} /> Ubicación
                  </span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">{detailItem.location}</span>
                </div>
              )}
              {detailItem.part_model && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/30">
                  <span className="text-slate-400 block">Modelo compatible</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">{detailItem.part_model}</span>
                </div>
              )}
              {detailItem.manufacturer_ref && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/30">
                  <span className="text-slate-400 block">Referencia</span>
                  <span className="font-bold text-slate-800 dark:text-slate-100">{detailItem.manufacturer_ref}</span>
                </div>
              )}
            </div>

            {detailItem.batches.length > 1 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Disponibilidad por lotes ({detailItem.batches.length})
                </h4>
                <div className="space-y-1.5">
                  {detailItem.batches.map((b, idx) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700 text-xs"
                    >
                      <span className="font-semibold text-slate-600 dark:text-slate-300">Lote #{idx + 1}</span>
                      <div className="flex items-center gap-3">
                        <span className="font-black text-slate-900 dark:text-white">
                          {formatMoney(b.selling_price, detailItem.business_currency)}
                        </span>
                        <span className="px-2 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                          {formatStock(b.current_stock)} disp.
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {sameProductInOtherBusinesses.length > 0 && (
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Este repuesto en otros negocios ({sameProductInOtherBusinesses.length})
                </h4>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {sameProductInOtherBusinesses.map((other) => (
                    <div
                      key={other.id}
                      onClick={() => setDetailItem(other)}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900/50 hover:bg-indigo-50 dark:hover:bg-slate-700/50 border border-slate-100 dark:border-slate-700 text-xs cursor-pointer transition"
                    >
                      <span className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                        <Store size={13} className="text-indigo-500" />
                        {other.business_name}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="font-black text-slate-900 dark:text-white">
                          {formatMoney(other.selling_price, other.business_currency)}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full font-bold ${getStockBadge(other.current_stock)}`}>
                          {formatStock(other.current_stock)} {other.unit_measure || 'UN'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {detailItem.notes && (
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/30 text-xs">
                <span className="text-slate-400 block mb-1">Notas</span>
                <p className="text-slate-700 dark:text-slate-200">{detailItem.notes}</p>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setDetailItem(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-700 text-white text-xs font-bold hover:bg-slate-800 transition cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de cambio de contraseña */}
      {showPasswordModal && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowPasswordModal(false)}
        >
          <div
            className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Key size={18} className="text-indigo-500" /> Cambiar Contraseña
              </h2>
              <button
                onClick={() => setShowPasswordModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleChangePassword} className="space-y-4">
              <div className="relative">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Contraseña actual
                </label>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  required
                  value={passwordForm.current}
                  onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 dark:text-white p-3 pr-10 text-sm outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords(!showPasswords)}
                  className="absolute right-3 top-8 text-slate-400"
                >
                  {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              <div className="relative">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Nueva contraseña
                </label>
                <input
                  type={showPasswords ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={passwordForm.next}
                  onChange={(e) => setPasswordForm({ ...passwordForm, next: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 dark:text-white p-3 pr-10 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={savingPassword}
                  className="px-5 py-2 rounded-xl bg-[var(--brand-primary)] hover:brightness-110 text-white text-sm font-bold disabled:opacity-50"
                >
                  {savingPassword ? 'Guardando...' : 'Actualizar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
