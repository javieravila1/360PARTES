
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import apiClient from '../../api/client';
import { Search, Plus, Minus, Trash2, ShoppingCart, CreditCard, Banknote, Landmark, User, History, Receipt, Printer, AlertTriangle, CheckCircle2, Tag, FolderTree, Link2, FileText, Package, X, WifiOff, RefreshCw, CloudUpload, MessageCircle, KeyRound } from 'lucide-react';
import { useBusinessStore } from '../../store/businessStore';
import { useAuthStore } from '../../store/authStore';
import { buildReceiptHtml, formatMoney } from '../../utils/formatting';
import { buildWhatsAppUrl, DEFAULT_MESSAGE_TEMPLATES, renderMessageTemplate } from '../../utils/messageTemplates';
import { DEFAULT_PRICE_LISTS, resolveUnitPrice } from '../../utils/pricingEngine';
import { toast } from 'react-toastify';
import { generateBrandedQrDataUrl } from '../../utils/brandedQr';
import { ExcelActions } from '../../components/ExcelActions';
import { SideDrawer } from '../../components/SideDrawer';
import { SearchableSelect } from '../../components/SearchableSelect';
import TablePagination from '../../components/TablePagination';
import {
  enqueueOfflineSale,
  getOfflineSalesQueue,
  isNetworkOfflineError,
  loadPosCatalogCache,
  markOfflineSaleError,
  removeOfflineSale,
  savePosCatalogCache,
  type PendingOfflineSale,
} from '../../utils/offlinePosQueue';

interface ProductBatch {
  id: string;
  current_stock: number;
  cost_price: number;
  selling_price: number;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  selling_price: number;
  price_overrides?: Record<string, number> | null;
  current_stock: number;
  brand_id?: string;
  category_id?: string;
  image?: string;
  image_url?: string;
  batches?: ProductBatch[];
}

interface CartItem extends Product {
  cart_quantity: number;
  cart_key: string;
  batch_id?: string;
  base_selling_price: number;
  applied_price_label?: string;
  is_volume_tier?: boolean;
}

export default function Sales() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'POS' | 'HISTORY'>(() =>
    searchParams.get('tab')?.toLowerCase() === 'history' ? 'HISTORY' : 'POS'
  );
  const currentBusiness = useBusinessStore((state) => state.currentBusiness);
  const authUser = useAuthStore((state) => state.user);
  const hasModule = useAuthStore((state) => state.hasModule);
  const opSettings = authUser?.tenant_config?.settings;
  const branding = authUser?.tenant_config?.branding;
  const employeeRules = authUser?.tenant_config?.employee_rules;
  const isEmployee = Boolean(authUser?.is_employee);
  const hideCosts = Boolean(isEmployee && employeeRules?.hide_costs_and_margins);
  const saleCustomFields = opSettings?.sale_custom_fields_schema || [];
  const priceLists =
    opSettings?.price_lists && opSettings.price_lists.length > 0
      ? opSettings.price_lists
      : DEFAULT_PRICE_LISTS;
  const branchDefaultPriceList = (currentBusiness as any)?.settings?.default_price_list_id || '';
  const defaultPriceListId =
    branchDefaultPriceList ||
    priceLists.find((l) => l.is_default)?.id ||
    priceLists[0]?.id ||
    'public';
  const [selectedPriceListId, setSelectedPriceListId] = useState<string>(defaultPriceListId);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [supervisorPin, setSupervisorPin] = useState<string>('');
  const [saleCustomAttrs, setSaleCustomAttrs] = useState<Record<string, any>>({});
  const [creatingLink, setCreatingLink] = useState(false);

  // POS States
  const [products, setProducts] = useState<Product[]>([]);
  const itemsPerPage = 10;
  const posItemsPerPage = 18;
  const [posPage, setPosPage] = useState<number>(() => {
    const p = parseInt(searchParams.get('page') || '1', 10);
    return Number.isFinite(p) && p > 0 ? p : 1;
  });
  const [posStockFilter, setPosStockFilter] = useState<'all' | 'available' | 'low'>(() => {
    const s = searchParams.get('stock');
    return s === 'available' || s === 'low' ? s : 'all';
  });
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState<string>(() => searchParams.get('q') || '');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState('EFECTIVO');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmSaleModal, setShowConfirmSaleModal] = useState(false);
  const [customers, setCustomers] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [saleDate, setSaleDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [filterBrandId, setFilterBrandId] = useState<string>(() => searchParams.get('brand') || '');
  const [filterCategoryId, setFilterCategoryId] = useState<string>(() => searchParams.get('category') || '');
  const [batchModalProduct, setBatchModalProduct] = useState<Product | null>(null);

  // History States
  const [salesHistory, setSalesHistory] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyPage, setHistoryPage] = useState<number>(() => {
    const p = parseInt(searchParams.get('hpage') || '1', 10);
    return Number.isFinite(p) && p > 0 ? p : 1;
  });
  const [historyDateFilter, setHistoryDateFilter] = useState<string>(() => searchParams.get('period') || 'today');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  useEffect(() => {
    const next = new URLSearchParams();
    if (activeTab === 'HISTORY') {
      next.set('tab', 'history');
      if (historyDateFilter && historyDateFilter !== 'today') next.set('period', historyDateFilter);
      if (historyPage > 1) next.set('hpage', String(historyPage));
    } else {
      if (search.trim()) next.set('q', search.trim());
      if (filterBrandId) next.set('brand', filterBrandId);
      if (filterCategoryId) next.set('category', filterCategoryId);
      if (posStockFilter !== 'all') next.set('stock', posStockFilter);
      if (posPage > 1) next.set('page', String(posPage));
    }
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
  }, [
    activeTab,
    search,
    filterBrandId,
    filterCategoryId,
    posStockFilter,
    posPage,
    historyDateFilter,
    historyPage,
    searchParams,
    setSearchParams,
  ]);

  // Delete Sale State
  const [saleToDelete, setSaleToDelete] = useState<any | null>(null);
  const [isDeletingSale, setIsDeletingSale] = useState(false);

  // POS Offline-First State
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [pendingOfflineSales, setPendingOfflineSales] = useState<PendingOfflineSale[]>([]);
  const [syncingOffline, setSyncingOffline] = useState(false);
  const [usingCachedCatalog, setUsingCachedCatalog] = useState(false);

  useEffect(() => {
    if (currentBusiness?.id) {
      setPendingOfflineSales(getOfflineSalesQueue(currentBusiness.id));
    } else {
      setPendingOfflineSales([]);
    }
  }, [currentBusiness?.id]);

  const syncOfflineSales = async (silent = false) => {
    if (!currentBusiness?.id || syncingOffline) return;
    const queue = getOfflineSalesQueue(currentBusiness.id);
    if (queue.length === 0) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      if (!silent) toast.warning('Aún sin conexión a internet. Las ventas siguen seguras en cola.');
      return;
    }

    setSyncingOffline(true);
    let syncedCount = 0;
    let failedCount = 0;

    for (const item of queue) {
      try {
        await apiClient.post('/sales/', {
          ...item.payload,
          notes: `[POS Offline ${item.localId} · ${new Date(item.createdAt).toLocaleString('es-CO')}]`,
        });
        const remaining = removeOfflineSale(currentBusiness.id, item.localId);
        setPendingOfflineSales(remaining);
        syncedCount += 1;
      } catch (err: any) {
        if (isNetworkOfflineError(err)) {
          setIsOnline(false);
          break;
        }
        const msg = err?.response?.data?.detail || 'Error al sincronizar venta offline';
        setPendingOfflineSales(markOfflineSaleError(currentBusiness.id, item.localId, String(msg)));
        failedCount += 1;
      }
    }

    setSyncingOffline(false);
    if (syncedCount > 0) {
      toast.success(
        `${syncedCount} ${syncedCount === 1 ? 'venta offline sincronizada' : 'ventas offline sincronizadas'} con el servidor.`
      );
      fetchData();
      if (activeTab === 'HISTORY') fetchHistory();
      window.dispatchEvent(new Event('db_updated'));
    }
    if (failedCount > 0 && !silent) {
      toast.error(`${failedCount} ventas pendientes requieren revisión.`);
    }
  };

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      setUsingCachedCatalog(false);
      syncOfflineSales(true);
      fetchData();
    };
    const onOffline = () => {
      setIsOnline(false);
      toast.info('Sin internet: POS operando en modo Offline. Tus ventas se guardarán localmente.');
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentBusiness?.id, activeTab]);

  useEffect(() => {
    if (currentBusiness) {
      fetchData();
    }
    const handler = () => { if (currentBusiness) fetchData(); };
    window.addEventListener('db_updated', handler);
    return () => window.removeEventListener('db_updated', handler);
  }, [currentBusiness]);

  useEffect(() => {
    if (activeTab === 'HISTORY' && currentBusiness) {
      fetchHistory();
    }
    const handler = () => { if (activeTab === 'HISTORY' && currentBusiness) fetchHistory(); };
    window.addEventListener('db_updated', handler);
    return () => window.removeEventListener('db_updated', handler);
  }, [activeTab, currentBusiness]);

  const fetchData = async () => {
    if (!currentBusiness?.id) return;
    try {
      const [prodRes, custRes, brandRes, catRes] = await Promise.all([
        apiClient.get('/products/'),
        apiClient.get('/contacts/customers'),
        apiClient.get('/brands/'),
        apiClient.get('/categories/')
      ]);
      const mappedProducts = prodRes.data.map((p: any) => ({
        ...p,
        selling_price: Number(p.sale_price || p.selling_price || 0),
        current_stock: Number(p.current_stock || 0),
      }));
      setProducts(mappedProducts);
      setCustomers(custRes.data);
      setBrands(brandRes.data);
      setCategories(catRes.data);
      setUsingCachedCatalog(false);
      setIsOnline(true);
      savePosCatalogCache(currentBusiness.id, {
        products: mappedProducts,
        customers: custRes.data,
        brands: brandRes.data,
        categories: catRes.data,
      });
    } catch (error: any) {
      if (error?.code === 'ERR_CANCELED' || error?.response?.status === 401) return;
      if (isNetworkOfflineError(error)) {
        setIsOnline(false);
        const cached = loadPosCatalogCache(currentBusiness.id);
        if (cached) {
          setProducts(cached.products || []);
          setCustomers(cached.customers || []);
          setBrands(cached.brands || []);
          setCategories(cached.categories || []);
          setUsingCachedCatalog(true);
          return;
        }
      }
      toast.error('Error al cargar datos');
    }
  };

  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const { data } = await apiClient.get('/sales/');
      setSalesHistory(data);
    } catch (e) {
      toast.error('Error al cargar historial de ventas');
    } finally {
      setHistoryLoading(false);
    }
  };

  const getFilteredHistory = () => {
    let filtered = [...salesHistory];
    const today = new Date();
    today.setHours(0,0,0,0);
    
    const getStart = (filter: string) => {
      const d = new Date(today);
      switch(filter) {
        case 'today': return d;
        case 'yesterday': d.setDate(d.getDate() - 1); return d;
        case 'this_week': d.setDate(d.getDate() - d.getDay()); return d;
        case 'last_15_days': d.setDate(d.getDate() - 15); return d;
        case 'this_month': d.setDate(1); return d;
        case 'this_quarter': d.setMonth(Math.floor(d.getMonth() / 3) * 3, 1); return d;
        case 'this_semester': d.setMonth(d.getMonth() < 6 ? 0 : 6, 1); return d;
        case 'this_year': d.setMonth(0, 1); return d;
        default: return null;
      }
    };

    const parseLocal = (dateStr: string) => {
      if (!dateStr) return new Date();
      if (dateStr.length === 10) return new Date(dateStr + 'T00:00:00');
      return new Date(dateStr);
    };

    if (historyDateFilter === 'custom') {
      if (customStartDate) {
        const start = new Date(customStartDate + 'T00:00:00');
        filtered = filtered.filter(s => parseLocal(s.sale_date || s.created_at) >= start);
      }
      if (customEndDate) {
        const end = new Date(customEndDate + 'T23:59:59');
        filtered = filtered.filter(s => parseLocal(s.sale_date || s.created_at) <= end);
      }
    } else if (historyDateFilter !== 'all') {
      const start = getStart(historyDateFilter);
      if (start) {
        filtered = filtered.filter(s => parseLocal(s.sale_date || s.created_at) >= start);
      }
      if (historyDateFilter === 'yesterday') {
        filtered = filtered.filter(s => parseLocal(s.sale_date || s.created_at) < today);
      }
    }
    
    return filtered.sort((a,b) => parseLocal(b.created_at).getTime() - parseLocal(a.created_at).getTime());
  };

  const filteredHistory = getFilteredHistory();
  const historyTotalPages = Math.ceil(filteredHistory.length / itemsPerPage);
  const historyCurrentItems = filteredHistory.slice((historyPage - 1) * itemsPerPage, historyPage * itemsPerPage);

  const formatSaleDate = (dateString: string) => {
    if (!dateString) return '';
    const isDateOnly = dateString.length === 10;
    if (isDateOnly) {
      const [y, m, d] = dateString.split('-');
      return `${d}/${m}/${y}`;
    }
    return new Date(dateString).toLocaleDateString();
  };


  const brandsMap = new Map(brands.map((b: any) => [b.id, b.name]));
  const categoriesMap = new Map(categories.map((c: any) => [c.id, c.name]));

  const cartQtyByProduct = cart.reduce<Record<string, number>>((acc, item) => {
    acc[item.id] = (acc[item.id] || 0) + item.cart_quantity;
    return acc;
  }, {});

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()));
    const matchesBrand = filterBrandId ? p.brand_id === filterBrandId : true;
    const matchesCategory = filterCategoryId ? p.category_id === filterCategoryId : true;
    const matchesStock =
      posStockFilter === 'all'
        ? true
        : posStockFilter === 'available'
          ? p.current_stock > 0
          : p.current_stock > 0 && p.current_stock <= 5;
    return matchesSearch && matchesBrand && matchesCategory && matchesStock;
  });

  const posTotalPages = Math.ceil(filteredProducts.length / posItemsPerPage);
  const posCurrentProducts = filteredProducts.slice(
    (posPage - 1) * posItemsPerPage,
    posPage * posItemsPerPage
  );

  const updatePrice = (cart_key: string, newPrice: number) => {
    setCart(prev => prev.map(item => item.cart_key === cart_key ? { ...item, selling_price: newPrice } : item));
  };

  const addToCart = (product: Product, selectedBatch?: ProductBatch) => {
    const availableBatches = (product.batches || []).filter(b => b.current_stock > 0);
    
    if (!selectedBatch && availableBatches.length === 1) {
      selectedBatch = availableBatches[0];
    } else if (!selectedBatch && availableBatches.length > 1) {
      setBatchModalProduct(product);
      return;
    }

    const currentStock = selectedBatch ? selectedBatch.current_stock : product.current_stock;
    const baseSellingPrice = selectedBatch ? selectedBatch.selling_price : product.selling_price;
    const batchId = selectedBatch ? selectedBatch.id : undefined;
    const cartKey = batchId ? `${product.id}-${batchId}` : product.id;

    if (currentStock <= 0) {
      toast.warning('Producto o lote agotado');
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.cart_key === cartKey);
      if (existing) {
        if (existing.cart_quantity >= currentStock) {
          toast.warning('Stock máximo alcanzado para este lote');
          return prev;
        }
        const nextQty = existing.cart_quantity + 1;
        const resolved = resolveUnitPrice(
          existing.base_selling_price,
          priceLists,
          selectedPriceListId,
          nextQty,
          existing.price_overrides
        );
        return prev.map(item =>
          item.cart_key === cartKey
            ? {
                ...item,
                cart_quantity: nextQty,
                selling_price: resolved.unitPrice,
                applied_price_label: resolved.appliedListName,
                is_volume_tier: resolved.isVolumeTier,
              }
            : item
        );
      }
      const resolved = resolveUnitPrice(
        baseSellingPrice,
        priceLists,
        selectedPriceListId,
        1,
        product.price_overrides
      );
      return [
        ...prev,
        {
          ...product,
          cart_quantity: 1,
          base_selling_price: baseSellingPrice,
          selling_price: resolved.unitPrice,
          applied_price_label: resolved.appliedListName,
          is_volume_tier: resolved.isVolumeTier,
          current_stock: currentStock,
          batch_id: batchId,
          cart_key: cartKey,
        },
      ];
    });
    setBatchModalProduct(null);
  };

  const applyPriceListToCart = (nextListId: string) => {
    setSelectedPriceListId(nextListId);
    setCart((prev) =>
      prev.map((item) => {
        const resolved = resolveUnitPrice(
          item.base_selling_price ?? item.selling_price,
          priceLists,
          nextListId,
          item.cart_quantity,
          item.price_overrides
        );
        return {
          ...item,
          selling_price: resolved.unitPrice,
          applied_price_label: resolved.appliedListName,
          is_volume_tier: resolved.isVolumeTier,
        };
      })
    );
  };

  const handleSelectCustomer = (custId: string) => {
    setSelectedCustomerId(custId);
    const cust = customers.find((c) => c.id === custId);
    if (cust?.price_list_id) {
      applyPriceListToCart(cust.price_list_id);
      const pl = priceLists.find((l) => l.id === cust.price_list_id);
      if (pl) toast.info(`Tarifa aplicada automáticamente: ${pl.name}`);
    } else {
      applyPriceListToCart(defaultPriceListId);
    }
  };

  const updateQuantity = (cart_key: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.cart_key === cart_key) {
        const newQ = item.cart_quantity + delta;
        if (newQ > item.current_stock) {
          toast.warning('No hay más stock disponible');
          return item;
        }
        if (newQ <= 0) return item;
        const resolved = resolveUnitPrice(
          item.base_selling_price ?? item.selling_price,
          priceLists,
          selectedPriceListId,
          newQ,
          item.price_overrides
        );
        return {
          ...item,
          cart_quantity: newQ,
          selling_price: resolved.unitPrice,
          applied_price_label: resolved.appliedListName,
          is_volume_tier: resolved.isVolumeTier,
        };
      }
      return item;
    }));
  };

  const removeFromCart = (cart_key: string) => {
    setCart(prev => prev.filter(item => item.cart_key !== cart_key));
  };

  const subtotal = cart.reduce((acc, item) => acc + (item.selling_price * item.cart_quantity), 0);
  const netAfterDiscount = Math.max(0, subtotal - Math.max(0, discountAmount || 0));
  const taxEnabled = Boolean(opSettings?.tax?.enabled);
  const taxRate = Number(opSettings?.tax?.default_rate ?? 19) / 100;
  const pricesIncludeTax = opSettings?.tax?.prices_include_tax !== false;
  const taxAmount = taxEnabled
    ? pricesIncludeTax
      ? Math.round((netAfterDiscount - netAfterDiscount / (1 + taxRate)) * 100) / 100
      : Math.round(netAfterDiscount * taxRate * 100) / 100
    : 0;
  const total = taxEnabled && !pricesIncludeTax ? Math.round((netAfterDiscount + taxAmount) * 100) / 100 : netAfterDiscount;
  const effectiveMaxDiscountPct = Math.min(
    Number(opSettings?.inventory_rules?.max_discount_pct_staff ?? 100),
    Number(employeeRules?.max_discount_pct ?? 100)
  );
  const currentDiscountPct = subtotal > 0 ? (Math.max(0, discountAmount || 0) / subtotal) * 100 : 0;
  const needsSupervisorPinForDiscount =
    isEmployee && currentDiscountPct > effectiveMaxDiscountPct && effectiveMaxDiscountPct < 100;

  const shareSaleWhatsApp = (sale: any) => {
    const cust = customers.find((c) => c.id === sale.customer_id);
    const tpl =
      opSettings?.notifications?.message_templates?.whatsapp_sale_receipt ||
      DEFAULT_MESSAGE_TEMPLATES.whatsapp_sale_receipt;
    const docNum = sale.invoice_number || `#${sale.id?.substring(0, 8).toUpperCase() || 'N/A'}`;
    const msg = renderMessageTemplate(tpl, {
      cliente: sale.customer_name || cust?.name || 'Cliente',
      empresa: branding?.brand_name || currentBusiness?.name || '360PARTES',
      sede: currentBusiness?.name || '',
      factura: docNum,
      total: formatMoney(sale.total ?? 0, opSettings),
    });
    window.open(buildWhatsAppUrl(cust?.phone || sale.customer_phone, msg), '_blank');
  };

  const printReceipt = async (sale: any) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const saleDateStr = sale.sale_date || sale.created_at || new Date().toISOString();
    const date = new Date(saleDateStr).toLocaleString(opSettings?.localization?.locale || 'es-CO');
    const docNum = sale.invoice_number || `#${sale.id?.substring(0, 8).toUpperCase() || 'N/A'}`;
    let qrDataUrl: string | null = null;
    if (opSettings?.receipt?.show_qr !== false) {
      try {
        const qrText = sale.cufe
          ? `https://catalogo-vpfe.dian.gov.co/document/searchqr?documentkey=${sale.cufe}`
          : `${window.location.origin}/sales?doc=${encodeURIComponent(docNum)}`;
        qrDataUrl = await generateBrandedQrDataUrl({
          value: qrText,
          size: 220,
          logoUrl: currentBusiness?.logo || branding?.logo_url || '/logo.png',
          brandName: currentBusiness?.name || branding?.brand_name || '360PARTES',
          primaryColor: branding?.primary_color || '#0F4C81',
          accentColor: branding?.accent_color || branding?.primary_color || '#0F4C81',
          withLogo: opSettings?.receipt?.qr_with_logo !== false,
          style: opSettings?.receipt?.qr_style || 'rounded',
        });
      } catch {
        qrDataUrl = null;
      }
    }
    const html = buildReceiptHtml({
      invoiceNumber: docNum,
      dateStr: date,
      paymentMethod: sale.payment_method || 'EFECTIVO',
      subtotal: Number(sale.subtotal ?? sale.total ?? 0),
      discount: Number(sale.discount ?? 0),
      tax: Number(sale.tax ?? 0),
      total: Number(sale.total ?? 0),
      items: (sale.details || []).map((d: any) => ({
        name: d.product_name || 'Producto',
        sku: d.product_sku || d.sku || null,
        quantity: Number(d.quantity || 1),
        unit_price: Number(d.unit_price || 0),
        total: Number(d.quantity || 1) * Number(d.unit_price || 0),
      })),
      customerName: sale.customer_name || 'Consumidor Final',
      customerDocument:
        sale.customer_document ||
        customers.find((c) => c.id === sale.customer_id)?.document_id ||
        null,
      sellerName: `${authUser?.first_name || ''} ${authUser?.last_name || ''}`.trim() || null,
      businessName: currentBusiness?.name || branding?.brand_name || 'Mi Negocio',
      businessTaxId: currentBusiness?.tax_id,
      businessAddress: currentBusiness?.address,
      businessPhone: currentBusiness?.phone,
      brandName: branding?.brand_name,
      primaryColor: branding?.primary_color,
      logoUrl: branding?.logo_url,
      cufe: sale.cufe || null,
      qrDataUrl,
      settings: opSettings,
    });

    printWindow.document.write(
      html.replace('</body>', '<script>window.onload = function() { window.print(); window.close(); }</script></body>')
    );
    printWindow.document.close();
  };

  const handleGeneratePaymentLink = async () => {
    if (cart.length === 0) {
      toast.warning('Agrega productos al carrito para generar un link de pago.');
      return;
    }
    setCreatingLink(true);
    try {
      const cust = customers.find((c) => c.id === selectedCustomerId);
      const { data } = await apiClient.post('/payments/links', {
        link_type: 'SALE_CART',
        title: `Pedido ${currentBusiness?.name || ''} (${cart.length} ítem${cart.length > 1 ? 's' : ''})`,
        customer_id: selectedCustomerId || null,
        payer_name: cust?.name || undefined,
        payer_email: cust?.email || undefined,
        payer_phone: cust?.phone || undefined,
        discount: Math.max(0, discountAmount || 0),
        items: cart.map((it) => ({
          product_id: it.id,
          name: it.name,
          quantity: it.cart_quantity,
          unit_price: it.selling_price,
        })),
        base_public_url: window.location.origin,
      });
      const url = `${window.location.origin}/pay/${data.code}`;
      navigator.clipboard?.writeText(url);
      toast.success(`Link de pago ${data.code} creado y copiado: ${url}`);
      setCart([]);
      setDiscountAmount(0);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'No se pudo generar el link de pago.');
    } finally {
      setCreatingLink(false);
    }
  };

  const handleEmitFiscal = async (saleId: string) => {
    try {
      const { data } = await apiClient.post(`/fiscal/documents/emit-sale/${saleId}`);
      toast.success(`Factura electrónica ${data.full_number} emitida (${data.status}).`);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Configura DIAN Directo o Factus primero en Facturación Electrónica.');
    }
  };

  const onCobrarClick = () => {
    if (cart.length === 0) {
      toast.warning('El carrito de compras está vacío');
      return;
    }
    setShowConfirmSaleModal(true);
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setIsSubmitting(true);

    const cleanedAttrs = Object.fromEntries(
      Object.entries(saleCustomAttrs).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    const saleData = {
      customer_id: selectedCustomerId || null,
      sale_date: saleDate,
      subtotal,
      discount: Math.max(0, discountAmount || 0),
      tax: taxAmount,
      total,
      payment_method: paymentMethod,
      payment_status: 'PAID',
      custom_attributes: Object.keys(cleanedAttrs).length > 0 ? cleanedAttrs : undefined,
      supervisor_pin: supervisorPin.trim() || undefined,
      details: cart.map(item => ({
        product_id: item.id,
        batch_id: item.batch_id || null,
        quantity: item.cart_quantity,
        unit_price: item.selling_price,
        discount: 0
      }))
    };

    const persistAsOfflineSale = () => {
      if (!currentBusiness?.id) return;
      const customerObj = customers.find((c) => c.id === selectedCustomerId);
      const queued = enqueueOfflineSale(currentBusiness.id, {
        total,
        paymentMethod,
        customerName: customerObj?.name || 'Consumidor Final',
        itemsCount: cart.reduce((acc, it) => acc + it.cart_quantity, 0),
        payload: saleData,
      });
      setPendingOfflineSales(getOfflineSalesQueue(currentBusiness.id));

      // Descontar visualmente el stock local para evitar sobreventa mientras vuelve la red
      const updatedProducts = products.map((p) => {
        const soldQty = cart
          .filter((it) => it.id === p.id)
          .reduce((acc, it) => acc + it.cart_quantity, 0);
        return soldQty > 0 ? { ...p, current_stock: Math.max(0, p.current_stock - soldQty) } : p;
      });
      setProducts(updatedProducts);
      savePosCatalogCache(currentBusiness.id, {
        products: updatedProducts,
        customers,
        brands,
        categories,
      });

      toast.info(
        `Venta ${queued.localId} guardada en modo Offline. Se sincronizará automáticamente al volver internet.`
      );
      setCart([]);
      setDiscountAmount(0);
      setSelectedCustomerId('');
      setShowConfirmSaleModal(false);
    };

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      persistAsOfflineSale();
      setIsSubmitting(false);
      return;
    }

    try {
      await apiClient.post('/sales/', saleData);
      toast.success('Venta registrada con éxito');
      setCart([]);
      setDiscountAmount(0);
      setSupervisorPin('');
      setSaleCustomAttrs({});
      setSelectedCustomerId('');
      setShowConfirmSaleModal(false);
      fetchData();
    } catch (error: any) {
      if (isNetworkOfflineError(error)) {
        setIsOnline(false);
        persistAsOfflineSale();
      } else {
        toast.error(error?.response?.data?.detail || 'Error al procesar la venta');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDeleteSale = async () => {
    if (!saleToDelete) return;
    setIsDeletingSale(true);
    try {
      await apiClient.delete(`/sales/${saleToDelete.id}`);
      toast.success('Venta eliminada y stock restaurado al inventario');
      setSaleToDelete(null);
      fetchHistory();
      fetchData();
      window.dispatchEvent(new Event('db_updated'));
    } catch (e: any) {
      toast.error(e.response?.data?.detail || 'Error al eliminar la venta');
    } finally {
      setIsDeletingSale(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Banner de Modo POS Offline / Cola de Sincronización */}
      {(!isOnline || pendingOfflineSales.length > 0) && (
        <div
          className={`mb-3 px-4 py-2.5 rounded-2xl border flex flex-wrap items-center justify-between gap-3 text-xs ${
            !isOnline
              ? 'bg-amber-500/12 border-amber-500/35 text-amber-800 dark:text-amber-200'
              : 'bg-sky-500/12 border-sky-500/35 text-sky-900 dark:text-sky-200'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {!isOnline ? (
              <WifiOff size={16} className="text-amber-500 shrink-0" />
            ) : (
              <CloudUpload size={16} className="text-sky-500 shrink-0" />
            )}
            <div className="min-w-0">
              <span className="font-bold">
                {!isOnline ? 'Modo POS Offline activo' : 'Ventas offline listas para sincronizar'}
              </span>
              <span className="opacity-85 ml-2">
                {!isOnline
                  ? usingCachedCatalog
                    ? 'Operando con catálogo local en caché. Puedes seguir vendiendo con normalidad.'
                    : 'Sin conexión a internet. Las ventas se guardarán en tu dispositivo.'
                  : `${pendingOfflineSales.length} ${
                      pendingOfflineSales.length === 1 ? 'venta pendiente' : 'ventas pendientes'
                    } por subir al servidor.`}
              </span>
              {pendingOfflineSales.length > 0 && !isOnline && (
                <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-500/20 font-bold">
                  {pendingOfflineSales.length} en cola
                </span>
              )}
            </div>
          </div>

          {pendingOfflineSales.length > 0 && (
            <button
              type="button"
              disabled={!isOnline || syncingOffline}
              onClick={() => syncOfflineSales(false)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white font-semibold transition cursor-pointer shrink-0"
            >
              <RefreshCw size={13} className={syncingOffline ? 'animate-spin' : ''} />
              {syncingOffline ? 'Sincronizando...' : `Sincronizar (${pendingOfflineSales.length})`}
            </button>
          )}
        </div>
      )}
      {/* Cabecera compacta estilo Liquid Glass */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="inline-flex p-1 rounded-full border border-slate-200/80 dark:border-white/[0.10] bg-slate-100/80 dark:bg-white/[0.04] backdrop-blur-md">
          <button
            type="button"
            onClick={() => setActiveTab('POS')}
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-medium text-xs sm:text-sm transition cursor-pointer ${
              activeTab === 'POS'
                ? 'text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
            style={activeTab === 'POS' ? { backgroundColor: 'var(--brand-primary)' } : undefined}
          >
            <ShoppingCart size={15} /> Punto de Venta
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('HISTORY')}
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-medium text-xs sm:text-sm transition cursor-pointer ${
              activeTab === 'HISTORY'
                ? 'text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
            style={activeTab === 'HISTORY' ? { backgroundColor: 'var(--brand-primary)' } : undefined}
          >
            <History size={15} /> Historial de Ventas
          </button>
        </div>

        {activeTab === 'POS' && (
          <div className="hidden md:flex items-center gap-2 text-[11px] font-mono-num">
            {([
              { id: 'all', label: 'Todos', count: products.length },
              { id: 'available', label: 'Disponibles', count: products.filter((p) => p.current_stock > 0).length },
              { id: 'low', label: 'Stock bajo', count: products.filter((p) => p.current_stock > 0 && p.current_stock <= 5).length },
            ] as const).map((f) => {
              const active = posStockFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setPosStockFilter(f.id);
                    setPosPage(1);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border transition cursor-pointer ${
                    active
                      ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/30 font-semibold'
                      : 'bg-white/60 dark:bg-white/[0.03] text-slate-500 dark:text-slate-400 border-slate-200/70 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/[0.16]'
                  }`}
                >
                  <span>{f.label}</span>
                  <span className="opacity-75">({f.count})</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {activeTab === 'POS' ? (
        <div className="flex flex-col lg:flex-row h-full gap-5 min-h-0">
          {/* Catálogo POS moderno */}
          <div className="flex-1 flex flex-col floating-container overflow-hidden min-h-0">
            {/* Barra de búsqueda y filtros */}
            <div className="p-4 border-b border-slate-200/70 dark:border-white/[0.07] bg-slate-50/40 dark:bg-white/[0.015] space-y-2.5">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="text"
                  placeholder="Buscar por nombre, SKU o escanear código de barras..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPosPage(1);
                  }}
                  className="input-field pl-10 pr-9 py-2.5"
                  autoFocus
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setPosPage(1);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white cursor-pointer"
                    title="Limpiar búsqueda"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <SearchableSelect
                  value={filterBrandId}
                  onChange={(val) => {
                    setFilterBrandId(val);
                    setPosPage(1);
                  }}
                  options={brands.map(b => ({ value: b.id, label: b.name }))}
                  placeholder={`Todas las marcas (${brands.length})`}
                  emptyLabel={`Todas las marcas (${brands.length})`}
                  searchPlaceholder="Buscar marca..."
                  icon={<Tag size={14} />}
                />
                <SearchableSelect
                  value={filterCategoryId}
                  onChange={(val) => {
                    setFilterCategoryId(val);
                    setPosPage(1);
                  }}
                  options={categories.map(c => ({ value: c.id, label: c.name }))}
                  placeholder={`Todas las categorías (${categories.length})`}
                  emptyLabel={`Todas las categorías (${categories.length})`}
                  searchPlaceholder="Buscar categoría..."
                  icon={<FolderTree size={14} />}
                />
              </div>
            </div>

            {/* Grid de tarjetas POS */}
            <div className="flex-1 overflow-y-auto p-4">
              {posCurrentProducts.length === 0 ? (
                <div className="h-56 flex flex-col items-center justify-center text-slate-400 gap-2">
                  <Package size={36} className="opacity-30" />
                  <p className="text-sm">No se encontraron artículos con estos filtros.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                  {posCurrentProducts.map(p => {
                    const isOut = p.current_stock <= 0;
                    const isLow = p.current_stock > 0 && p.current_stock <= 5;
                    const inCartQty = cartQtyByProduct[p.id] || 0;
                    const dotCls = isOut ? 'bg-rose-400' : isLow ? 'bg-amber-400' : 'bg-emerald-400';
                    const stockBadgeCls = isOut
                      ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/25'
                      : isLow
                        ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25'
                        : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/25';
                    const thumb = !brokenImages[p.id] ? (p.image || p.image_url) : undefined;
                    const brandLabel = p.brand_id ? brandsMap.get(p.brand_id) : null;
                    const catLabel = p.category_id ? categoriesMap.get(p.category_id) : null;

                    return (
                      <div
                        key={p.id}
                        onClick={() => addToCart(p)}
                        className={`group relative rounded-2xl p-3.5 cursor-pointer flex flex-col justify-between min-h-[122px] border transition-all duration-200 ${
                          inCartQty > 0
                            ? 'bg-sky-500/[0.08] border-sky-400/45 shadow-[0_10px_28px_-14px_rgba(14,165,233,0.45)]'
                            : 'bg-white/75 dark:bg-white/[0.028] border-slate-200/80 dark:border-white/[0.08] hover:border-sky-400/35 hover:bg-white dark:hover:bg-white/[0.05]'
                        } ${isOut ? 'opacity-55' : 'hover:-translate-y-0.5 active:scale-[0.99]'}`}
                      >
                        {/* Cabecera: miniatura/icono + nombre + estado */}
                        <div className="flex items-start gap-3">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={p.name}
                              onError={() => setBrokenImages((prev) => ({ ...prev, [p.id]: true }))}
                              className="w-11 h-11 rounded-xl object-cover border border-slate-200/80 dark:border-white/10 shrink-0"
                            />
                          ) : (
                            <div className="w-11 h-11 rounded-xl bg-slate-100/90 dark:bg-white/[0.05] border border-slate-200/70 dark:border-white/[0.08] flex items-center justify-center text-slate-400 group-hover:text-sky-400 transition shrink-0">
                              <Package size={18} />
                            </div>
                          )}

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-1.5 mb-0.5">
                              <span className="text-[10.5px] font-mono-num text-slate-400 truncate">
                                {p.sku || brandLabel || 'ARTÍCULO'}
                              </span>
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-num font-semibold border shrink-0 ${stockBadgeCls}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${dotCls}`} />
                                {isOut ? 'Agotado' : `${p.current_stock}`}
                              </span>
                            </div>
                            <h3 className="font-semibold text-[13.5px] leading-snug text-slate-900 dark:text-slate-100 line-clamp-2">
                              {p.name}
                            </h3>
                            {(brandLabel || catLabel) && (
                              <div className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                {brandLabel && <span className="truncate">{brandLabel}</span>}
                                {brandLabel && catLabel && <span>·</span>}
                                {catLabel && <span className="truncate">{catLabel}</span>}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Pie de tarjeta: Precio + acción rápida */}
                        <div className="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-white/[0.06] flex items-center justify-between gap-2">
                          <span className="font-mono-num font-bold text-base text-slate-900 dark:text-white tracking-tight">
                            ${p.selling_price.toLocaleString()}
                          </span>
                          {inCartQty > 0 ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono-num font-bold bg-sky-500/20 text-sky-600 dark:text-sky-300 border border-sky-400/35">
                              ×{inCartQty} en orden
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-100/80 dark:bg-white/[0.05] group-hover:bg-sky-500/15 group-hover:text-sky-500 dark:group-hover:text-sky-300 transition">
                              <Plus size={12} /> Agregar
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <TablePagination
              currentPage={posPage}
              totalPages={posTotalPages}
              totalItems={filteredProducts.length}
              itemsPerPage={posItemsPerPage}
              onPageChange={setPosPage}
            />
          </div>

          {/* Carrito POS Liquid Glass */}
          <div className="w-full lg:w-[395px] flex flex-col floating-container overflow-hidden shrink-0">
            {/* Cabecera Translúcida */}
            <div className="px-5 py-3.5 border-b border-slate-200/70 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.025] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center text-sky-500 dark:text-sky-300">
                  <ShoppingCart size={16} />
                </div>
                <div>
                  <h2 className="font-semibold text-sm text-slate-900 dark:text-white leading-tight">
                    Orden Actual
                  </h2>
                  <p className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                    {cart.reduce((s, i) => s + i.cart_quantity, 0)} und. · {cart.length} líneas
                  </p>
                </div>
              </div>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCart([])}
                  className="text-[11px] font-semibold text-rose-500 hover:text-rose-400 px-2.5 py-1 rounded-full hover:bg-rose-500/10 transition cursor-pointer"
                >
                  Vaciar
                </button>
              )}
            </div>

            {/* Lista de ítems en carrito */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {cart.length === 0 ? (
                <div className="h-full min-h-[190px] flex flex-col items-center justify-center text-center px-6">
                  <div className="w-16 h-16 rounded-2xl bg-slate-100/80 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08] flex items-center justify-center text-slate-400 mb-3">
                    <ShoppingCart size={26} className="opacity-50" />
                  </div>
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Tu orden está vacía
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    Haz clic en cualquier artículo del catálogo o escanea su código para empezar a cobrar.
                  </p>
                </div>
              ) : (
                cart.map(item => (
                  <div
                    key={item.cart_key}
                    className="p-3 rounded-2xl bg-slate-50/80 dark:bg-white/[0.035] border border-slate-200/75 dark:border-white/[0.08] space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="font-semibold text-slate-900 dark:text-white text-[13px] leading-snug line-clamp-1">
                          {item.name}
                        </h4>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {item.batch_id && (
                            <span className="text-[10.5px] font-mono-num text-sky-500 dark:text-sky-300">
                              Lote #{item.batch_id.substring(0, 6)}
                            </span>
                          )}
                          {item.applied_price_label && item.selling_price !== item.base_selling_price && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                              {item.applied_price_label}{item.is_volume_tier ? ' · Vol.' : ''}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.cart_key)}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition cursor-pointer shrink-0"
                        title="Quitar artículo"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 bg-white dark:bg-black/25 border border-slate-200/80 dark:border-white/[0.09] rounded-xl px-2 py-1">
                        <span className="text-[11px] font-mono-num text-slate-400">$</span>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={item.selling_price === 0 ? '' : item.selling_price.toLocaleString('es-CO')}
                          onChange={e => {
                            const val = e.target.value.replace(/\D/g, '');
                            let num = Number(val);
                            if (num > 1000000000) num = 1000000000;
                            updatePrice(item.cart_key, num);
                          }}
                          onBlur={() => {
                            if (item.selling_price > 0 && item.selling_price < 100) {
                              updatePrice(item.cart_key, 100);
                            }
                          }}
                          className="w-24 bg-transparent text-xs font-mono-num font-bold text-sky-600 dark:text-sky-300 outline-none text-right"
                        />
                      </div>

                      <div className="inline-flex items-center rounded-full bg-white dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/[0.10] p-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cart_key, -1)}
                          className="w-6 h-6 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition cursor-pointer"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-7 text-center font-mono-num font-bold text-xs">
                          {item.cart_quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cart_key, 1)}
                          className="w-6 h-6 rounded-full flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition cursor-pointer"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Área de Cobro Moderna */}
            <div className="p-4 sm:p-5 border-t border-slate-200/70 dark:border-white/[0.08] bg-slate-50/60 dark:bg-white/[0.02] space-y-4">
              {/* Cliente + Fecha compactos */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-7">
                  <label className="block text-[10px] font-mono-num uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-1">
                    Cliente
                  </label>
                  <SearchableSelect
                    value={selectedCustomerId}
                    onChange={handleSelectCustomer}
                    options={customers.map(c => ({ value: c.id, label: c.name, sublabel: c.phone || c.email }))}
                    placeholder="Consumidor Final"
                    emptyLabel="Consumidor Final"
                    searchPlaceholder="Buscar cliente..."
                    icon={<User size={13} />}
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-[10px] font-mono-num uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-1">
                    Fecha
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={saleDate}
                      onChange={e => setSaleDate(e.target.value)}
                      className="input-field py-2 text-xs font-mono-num dark:[color-scheme:dark]"
                    />
                  </div>
                </div>
                {priceLists.length > 1 && (
                  <div className="sm:col-span-12">
                    <label className="block text-[10px] font-mono-num uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-1">
                      Lista de Precios
                    </label>
                    <select
                      value={selectedPriceListId}
                      onChange={(e) => applyPriceListToCart(e.target.value)}
                      className="input-field py-1.5 text-xs"
                    >
                      {priceLists.map((pl) => (
                        <option key={pl.id} value={pl.id}>
                          {pl.name} {pl.discount_pct > 0 ? `(-${pl.discount_pct}%)` : ''} {pl.min_qty > 1 ? `· auto x${pl.min_qty}+` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Método de pago — Cápsulas segmentadas */}
              <div>
                <label className="block text-[10px] font-mono-num uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400 mb-1.5">
                  Método de pago
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-200/50 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.08]">
                  {([
                    { id: 'EFECTIVO', label: 'Efectivo', icon: Banknote },
                    { id: 'TRANSFERENCIA', label: 'Transf.', icon: Landmark },
                    { id: 'TARJETA', label: 'Tarjeta', icon: CreditCard },
                  ] as const).map((pm) => {
                    const Icon = pm.icon;
                    const active = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`py-2 px-2 rounded-xl flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition cursor-pointer ${
                          active
                            ? 'bg-white dark:bg-sky-500/20 text-sky-600 dark:text-sky-200 border border-sky-400/40 shadow-xs'
                            : 'text-slate-500 dark:text-slate-400 border border-transparent hover:text-slate-800 dark:hover:text-white'
                        }`}
                      >
                        <Icon size={16} />
                        <span>{pm.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Campos personalizados de venta (ej. Placa, Kilometraje, Técnico) */}
              {saleCustomFields.length > 0 && (
                <div className="p-3 rounded-2xl bg-white/80 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08] space-y-2">
                  <div className="text-[10px] font-mono-num uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                    Datos adicionales de la venta
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {saleCustomFields.map((cf) => (
                      <div key={cf.key}>
                        <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-0.5">
                          {cf.label}
                        </label>
                        <input
                          type={cf.type === 'number' ? 'number' : cf.type === 'date' ? 'date' : 'text'}
                          value={saleCustomAttrs[cf.key] ?? ''}
                          onChange={(e) =>
                            setSaleCustomAttrs((prev) => ({ ...prev, [cf.key]: e.target.value }))
                          }
                          className="input-field py-1.5 text-xs"
                          placeholder={cf.label}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Descuento + Impuestos + Total */}
              <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08] space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Descuento ($)</span>
                  <input
                    type="number"
                    min={0}
                    value={discountAmount || ''}
                    onChange={(e) => setDiscountAmount(Math.max(0, Number(e.target.value) || 0))}
                    placeholder="0"
                    className="w-28 text-right px-2.5 py-1 rounded-xl border border-slate-200/80 dark:border-white/[0.10] bg-slate-50 dark:bg-black/25 font-mono-num text-xs outline-none focus:border-sky-400"
                  />
                </div>
                {needsSupervisorPinForDiscount && (
                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                      <KeyRound size={12} /> Descuento ({currentDiscountPct.toFixed(1)}%) supera tu tope ({effectiveMaxDiscountPct}%)
                    </div>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={8}
                      value={supervisorPin}
                      onChange={(e) => setSupervisorPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
                      placeholder="PIN de supervisor para autorizar"
                      className="input-field py-1 text-xs font-mono-num"
                    />
                  </div>
                )}
                {taxEnabled && (
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {opSettings?.tax?.name || 'IVA'} ({opSettings?.tax?.default_rate ?? 19}%
                      {pricesIncludeTax ? ' incl.' : ''})
                    </span>
                    <span className="font-mono-num font-semibold">{formatMoney(taxAmount, opSettings)}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.07] flex items-baseline justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Total a cobrar
                  </span>
                  <span className="text-2xl font-mono-num font-bold text-slate-900 dark:text-white tracking-tight">
                    ${total.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  onClick={onCobrarClick}
                  disabled={cart.length === 0 || isSubmitting}
                  className="btn-primary w-full py-3.5 text-sm font-semibold tracking-wide"
                >
                  {isSubmitting
                    ? 'Procesando venta...'
                    : cart.length > 0
                      ? `Cobrar · $${total.toLocaleString()}`
                      : 'Cobrar'}
                </button>

                {hasModule('online_payments') && (
                  <button
                    type="button"
                    onClick={handleGeneratePaymentLink}
                    disabled={cart.length === 0 || creatingLink}
                    className="w-full py-2.5 rounded-full border border-sky-400/35 bg-sky-500/12 text-sky-700 dark:text-sky-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 backdrop-blur-md hover:bg-sky-500/20 active:scale-[0.98] transition disabled:opacity-50 cursor-pointer"
                  >
                    <Link2 size={15} /> {creatingLink ? 'Generando...' : 'Generar Link / QR de Pago Online'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Historial de Ventas Moderno */
        <div className="space-y-4">
          <div className="flex flex-wrap justify-between items-end gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight flex items-center gap-2 text-slate-900 dark:text-white">
                <Receipt size={20} className="text-sky-500" /> Registro de Ventas
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">
                Explora transacciones recientes, emite facturas electrónicas e imprime comprobantes.
              </p>
            </div>
            <ExcelActions data={salesHistory} filename="Historial_Ventas" />
          </div>

          {historyLoading ? (
            <div className="h-64 flex justify-center items-center">
              <div className="animate-spin rounded-full h-10 w-10 border-2 border-sky-500 border-t-transparent"></div>
            </div>
          ) : salesHistory.length === 0 ? (
            <div className="floating-card h-64 flex flex-col items-center justify-center text-slate-400">
              <Receipt size={42} className="mb-3 opacity-25" />
              <p className="text-sm">No se encontraron ventas</p>
            </div>
          ) : (
            <div className="table-container overflow-hidden flex flex-col">
              
              <div className="p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 flex flex-wrap gap-3 items-end">
                <div className="min-w-[210px]">
                  <label className="label-field">Filtrar por fecha</label>
                  <SearchableSelect
                    value={historyDateFilter}
                    onChange={v => { setHistoryDateFilter(v); setHistoryPage(1); }}
                    allowClear={false}
                    searchPlaceholder="Buscar período..."
                    options={[
                      { value: 'today', label: 'Hoy' },
                      { value: 'yesterday', label: 'Ayer' },
                      { value: 'this_week', label: 'Esta semana' },
                      { value: 'last_15_days', label: 'Últimos 15 días' },
                      { value: 'this_month', label: 'Este mes' },
                      { value: 'this_quarter', label: 'Este trimestre' },
                      { value: 'this_semester', label: 'Este semestre' },
                      { value: 'this_year', label: 'Este año' },
                      { value: 'all', label: 'Todas las ventas' },
                      { value: 'custom', label: 'Rango personalizado...' },
                    ]}
                  />
                </div>
                {historyDateFilter === 'custom' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">Desde</label>
                      <input type="date" value={customStartDate} onChange={e => { setCustomStartDate(e.target.value); setHistoryPage(1); }} className="input-field py-2 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 mb-1">Hasta</label>
                      <input type="date" value={customEndDate} onChange={e => { setCustomEndDate(e.target.value); setHistoryPage(1); }} className="input-field py-2 text-sm" />
                    </div>
                  </>
                )}
              </div>

              {filteredHistory.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center text-slate-400">
                  <Receipt size={48} className="mb-4 opacity-20" />
                  <p>No se encontraron ventas para este filtro</p>
                </div>
              ) : (
                <>
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider dark:text-slate-300">ID Venta</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider dark:text-slate-300">Fecha</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider dark:text-slate-300">Método</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider dark:text-slate-300">Productos</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider dark:text-slate-300">Total</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider dark:text-slate-300 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {historyCurrentItems.map((sale: any) => (
                    <tr key={sale.id} className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-200">{sale.invoice_number || sale.id.substring(0, 8)}</td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                        {formatSaleDate(sale.sale_date || sale.created_at)}
                      </td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400 font-bold">{sale.payment_method}</td>
                      <td className="px-6 py-4 text-slate-600 dark:text-slate-400 text-sm">
                        {sale.details?.map((d: any, idx: number) => (
                           <div key={idx} className="mb-1">{d.quantity}x {d.product_name} <span className="text-slate-400">(${d.unit_price.toLocaleString()})</span></div>
                        ))}
                      </td>
                      <td className="px-6 py-4 font-black text-emerald-600 dark:text-emerald-400">${sale.total.toLocaleString()}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {hasModule('electronic_invoicing') && (
                            <button
                              onClick={() => handleEmitFiscal(sale.id)}
                              title="Emitir Factura Electrónica (DIAN / Factus)"
                              className="bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 p-2 rounded-lg transition"
                            >
                              <FileText size={16} />
                            </button>
                          )}
                          <button 
                            onClick={() => printReceipt(sale)} 
                            className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 p-2 rounded-lg transition"
                            title="Imprimir Recibo"
                          >
                            <Printer size={18} />
                          </button>
                          <button
                            onClick={() => shareSaleWhatsApp(sale)}
                            className="bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 p-2 rounded-lg transition"
                            title="Enviar comprobante por WhatsApp"
                          >
                            <MessageCircle size={18} />
                          </button>
                          <button 
                            onClick={() => setSaleToDelete(sale)} 
                            className="bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-600 dark:text-rose-400 p-2 rounded-lg transition"
                            title="Eliminar Venta (Hecha por error)"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              <TablePagination
                currentPage={historyPage}
                totalPages={historyTotalPages}
                totalItems={filteredHistory.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setHistoryPage}
              />
              </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Drawer Seleccionar Lote */}
      <SideDrawer
        open={!!batchModalProduct}
        onClose={() => setBatchModalProduct(null)}
        title="Seleccionar Lote"
        subtitle={batchModalProduct ? `Elige el lote de inventario para ${batchModalProduct.name}` : undefined}
        size="md"
        footer={
          <div className="flex justify-end">
            <button onClick={() => setBatchModalProduct(null)} className="btn-secondary">
              Cancelar
            </button>
          </div>
        }
      >
        {batchModalProduct && (
          <div className="space-y-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              El producto <span className="font-semibold text-slate-800 dark:text-slate-100">{batchModalProduct.name}</span> cuenta con múltiples lotes disponibles a distintos precios. Selecciona de cuál deseas facturar:
            </p>
            <div className="space-y-2.5">
              {(batchModalProduct.batches || []).filter(b => b.current_stock > 0).map(batch => (
                <button
                  key={batch.id}
                  onClick={() => addToCart(batchModalProduct, batch)}
                  className="w-full flex justify-between items-center bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 text-left transition group cursor-pointer"
                >
                  <div>
                    <div className="text-[11px] font-mono-num text-slate-400 mb-1">LOTE {batch.id.substring(0, 8).toUpperCase()}</div>
                    {!hideCosts && (
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                        Costo: ${Number(batch.cost_price).toLocaleString()}
                      </div>
                    )}
                    <div className="text-lg font-mono-num font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                      ${Number(batch.selling_price).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="erp-badge bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 mb-2">
                      {batch.current_stock} UN disp.
                    </span>
                    <span className="block text-xs font-medium text-slate-500 group-hover:text-slate-900 dark:group-hover:text-white transition">
                      Seleccionar →
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </SideDrawer>

      {/* Drawer de Confirmación de Venta */}
      <SideDrawer
        open={showConfirmSaleModal}
        onClose={() => !isSubmitting && setShowConfirmSaleModal(false)}
        title="Confirmación de Venta"
        subtitle="Verifica el cliente, método de pago y detalle de ítems antes de emitir"
        size="md"
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setShowConfirmSaleModal(false)}
              disabled={isSubmitting}
              className="btn-secondary disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleCheckout}
              disabled={isSubmitting}
              className="btn-primary disabled:opacity-50"
            >
              {isSubmitting ? 'Procesando...' : <><CheckCircle2 size={16} /> Confirmar y Crear Venta</>}
            </button>
          </div>
        }
      >
        <div className="space-y-5">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 space-y-2.5 text-sm">
            <div className="flex justify-between items-center pb-2.5 border-b border-slate-200 dark:border-slate-800">
              <span className="text-xs font-mono-num uppercase tracking-wider text-slate-500">Total a Cobrar</span>
              <span className="text-2xl font-mono-num font-bold text-emerald-600 dark:text-emerald-400">${total.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Cliente</span>
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                {customers.find(c => c.id === selectedCustomerId)?.name || 'Consumidor Final'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Método de Pago</span>
              <span className="erp-badge bg-slate-200/70 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                {paymentMethod}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Fecha de Venta</span>
              <span className="font-mono-num text-slate-800 dark:text-slate-100">{saleDate}</span>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-mono-num uppercase tracking-wider text-slate-500 mb-2">
              Resumen de Productos ({cart.reduce((a, b) => a + b.cart_quantity, 0)} {cart.reduce((a, b) => a + b.cart_quantity, 0) === 1 ? 'unidad' : 'unidades'})
            </p>
            <div className="space-y-2">
              {cart.map((item) => (
                <div key={item.cart_key} className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-800 px-3.5 py-2.5 rounded-lg text-xs">
                  <div className="flex-1 min-w-0 pr-2">
                    <p className="font-semibold text-slate-800 dark:text-white truncate">{item.name}</p>
                    <p className="text-slate-500 font-mono-num text-[11px]">{item.cart_quantity} × ${item.selling_price.toLocaleString()}</p>
                  </div>
                  <span className="font-mono-num font-semibold text-slate-900 dark:text-white">${(item.cart_quantity * item.selling_price).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </SideDrawer>

      {/* Drawer Confirmación de Eliminación de Venta */}
      <SideDrawer
        open={!!saleToDelete}
        onClose={() => !isDeletingSale && setSaleToDelete(null)}
        title="Anular y Eliminar Venta"
        subtitle="El stock de todos los artículos vendidos será restaurado automáticamente"
        size="md"
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setSaleToDelete(null)}
              disabled={isDeletingSale}
              className="btn-secondary disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirmDeleteSale}
              disabled={isDeletingSale}
              className="px-4 py-2 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium transition disabled:opacity-50 cursor-pointer"
            >
              {isDeletingSale ? 'Eliminando...' : 'Sí, Eliminar Venta'}
            </button>
          </div>
        }
      >
        {saleToDelete && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25">
              <AlertTriangle size={18} className="text-rose-500 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                Esta venta será eliminada del historial y <span className="font-semibold text-emerald-600 dark:text-emerald-400">las unidades vendidas regresarán al inventario</span> de inmediato.
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 space-y-2 text-sm">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
                <span className="text-slate-500">Factura / Venta</span>
                <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
                  #{saleToDelete.invoice_number || saleToDelete.id.substring(0, 8).toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Fecha</span>
                <span className="font-mono-num text-slate-700 dark:text-slate-300">
                  {formatSaleDate(saleToDelete.sale_date || saleToDelete.created_at)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Método de Pago</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{saleToDelete.payment_method}</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="text-slate-500">Total de la Venta</span>
                <span className="font-mono-num font-bold text-rose-500 text-lg">
                  ${Number(saleToDelete.total).toLocaleString()}
                </span>
              </div>
            </div>

            {saleToDelete.details && saleToDelete.details.length > 0 && (
              <div>
                <p className="text-[11px] font-mono-num uppercase tracking-wider text-slate-500 mb-2">
                  Repuestos a restaurar ({saleToDelete.details.reduce((acc: number, d: any) => acc + (Number(d.quantity) || 0), 0)} un.)
                </p>
                <div className="space-y-1.5">
                  {saleToDelete.details.map((d: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-800 px-3 py-2 rounded-lg text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate pr-2">{d.product_name}</span>
                      <span className="font-mono-num font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">+{d.quantity} un.</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </SideDrawer>

    </div>
  );
}
