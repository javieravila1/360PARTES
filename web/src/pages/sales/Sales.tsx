
import { useState, useEffect } from 'react';
import apiClient from '../../api/client';
import { Search, Plus, Minus, Trash2, ShoppingCart, CreditCard, Banknote, Landmark, User, Calendar, History, Receipt, Printer, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useBusinessStore } from '../../store/businessStore';
import { toast } from 'react-toastify';
import { ExcelActions } from '../../components/ExcelActions';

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
  current_stock: number;
  brand_id?: string;
  category_id?: string;
  batches?: ProductBatch[];
}

interface CartItem extends Product {
  cart_quantity: number;
  cart_key: string;
  batch_id?: string;
}

export default function Sales() {
  const [activeTab, setActiveTab] = useState<'POS' | 'HISTORY'>('POS');
  const currentBusiness = useBusinessStore((state) => state.currentBusiness);

  // POS States
  const [products, setProducts] = useState<Product[]>([]);
  const itemsPerPage = 10;
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState('EFECTIVO');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmSaleModal, setShowConfirmSaleModal] = useState(false);
  const [customers, setCustomers] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [saleDate, setSaleDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [filterBrandId, setFilterBrandId] = useState<string>('');
  const [filterCategoryId, setFilterCategoryId] = useState<string>('');
  const [batchModalProduct, setBatchModalProduct] = useState<Product | null>(null);

  // History States
  const [salesHistory, setSalesHistory] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyDateFilter, setHistoryDateFilter] = useState<string>('today');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  // Delete Sale State
  const [saleToDelete, setSaleToDelete] = useState<any | null>(null);
  const [isDeletingSale, setIsDeletingSale] = useState(false);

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
    try {
      const [prodRes, custRes, brandRes, catRes] = await Promise.all([
        apiClient.get('/products/'),
        apiClient.get('/contacts/customers'),
        apiClient.get('/brands/'),
        apiClient.get('/categories/')
      ]);
      setProducts(prodRes.data.map((p: any) => ({
        ...p,
        selling_price: Number(p.sale_price || p.selling_price || 0),
        current_stock: Number(p.current_stock || 0),
      })));
      setCustomers(custRes.data);
      setBrands(brandRes.data);
      setCategories(catRes.data);
    } catch (error) {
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


  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) || (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()));
    const matchesBrand = filterBrandId ? p.brand_id === filterBrandId : true;
    const matchesCategory = filterCategoryId ? p.category_id === filterCategoryId : true;
    return matchesSearch && matchesBrand && matchesCategory;
  });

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
    const sellingPrice = selectedBatch ? selectedBatch.selling_price : product.selling_price;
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
        return prev.map(item => item.cart_key === cartKey ? { ...item, cart_quantity: item.cart_quantity + 1 } : item);
      }
      return [...prev, { ...product, cart_quantity: 1, selling_price: sellingPrice, current_stock: currentStock, batch_id: batchId, cart_key: cartKey }];
    });
    setBatchModalProduct(null);
  };

  const updateQuantity = (cart_key: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.cart_key === cart_key) {
        const newQ = item.cart_quantity + delta;
        if (newQ > item.current_stock) {
          toast.warning('No hay más stock disponible');
          return item;
        }
        return newQ > 0 ? { ...item, cart_quantity: newQ } : item;
      }
      return item;
    }));
  };

  const removeFromCart = (cart_key: string) => {
    setCart(prev => prev.filter(item => item.cart_key !== cart_key));
  };

  const subtotal = cart.reduce((acc, item) => acc + (item.selling_price * item.cart_quantity), 0);
  const total = subtotal;

  const printReceipt = (sale: any) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const saleDateStr = sale.sale_date || sale.created_at || new Date().toISOString();
    const date = new Date(saleDateStr).toLocaleString();
    const bName = currentBusiness?.name || 'Mi Negocio';
    const bId = currentBusiness?.id?.substring(0, 8) || '';
    
    let itemsHtml = '';
    sale.details?.forEach((d: any) => {
      itemsHtml += `
        <div style="display: flex; justify-content: space-between; margin-bottom: 4px; font-size: 12px;">
          <span>${d.quantity}x ${d.product_name || 'Producto'}</span>
          <span>$${(d.quantity * d.unit_price).toLocaleString()}</span>
        </div>
      `;
    });

    // Try to find customer name from customers list if we just created it, else it should come from API if modified
    let customerName = sale.customer_name || 'Consumidor Final';

    const html = `
      <html>
        <head>
          <title>Recibo ${sale.id?.substring(0,8) || 'Venta'}</title>
          <style>
            body { font-family: monospace; width: 300px; margin: 0 auto; padding: 20px; color: #000; }
            .text-center { text-align: center; }
            .font-bold { font-weight: bold; }
            .text-xl { font-size: 20px; }
            .border-b { border-bottom: 1px dashed #000; margin-bottom: 10px; padding-bottom: 10px; }
            .flex-between { display: flex; justify-content: space-between; }
            .mt-2 { margin-top: 10px; }
          </style>
        </head>
        <body>
          <div class="text-center border-b">
            <div class="font-bold text-xl">${bName}</div>
            <div style="font-size: 12px; margin-top: 5px;">ID: ${bId}</div>
            <div style="font-size: 12px;">Fecha: ${date}</div>
          </div>
          
          <div class="border-b" style="font-size: 12px;">
            <div>Cliente: ${customerName}</div>
            <div>Método: ${sale.payment_method || 'EFECTIVO'}</div>
            <div>Ticket: #${sale.id?.substring(0,8).toUpperCase() || 'N/A'}</div>
          </div>

          <div class="border-b">
            <div class="font-bold flex-between" style="font-size: 12px; margin-bottom: 5px;">
              <span>CANT DESCRIPCIÓN</span>
              <span>TOTAL</span>
            </div>
            ${itemsHtml}
          </div>

          <div class="flex-between font-bold" style="font-size: 16px;">
            <span>TOTAL:</span>
            <span>$${Number(sale.total).toLocaleString()}</span>
          </div>
          
          <div class="text-center mt-2" style="font-size: 12px; margin-top: 20px;">
            ¡Gracias por su preferencia!
          </div>

          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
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

    const saleData = {
      customer_id: selectedCustomerId || null,
      sale_date: saleDate,
      subtotal,
      total,
      payment_method: paymentMethod,
      payment_status: 'PAID',
      details: cart.map(item => ({
        product_id: item.id,
        batch_id: item.batch_id || null,
        quantity: item.cart_quantity,
        unit_price: item.selling_price,
        discount: 0
      }))
    };

    try {
      await apiClient.post('/sales/', saleData);
      toast.success('Venta registrada con éxito');
      setCart([]);
      setSelectedCustomerId('');
      setShowConfirmSaleModal(false);
      fetchData();
    } catch (error) {
      toast.error('Error al procesar la venta');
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
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="inline-flex p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/70">
          <button
            onClick={() => setActiveTab('POS')}
            className={`flex items-center px-4 py-2 rounded-md font-medium text-xs sm:text-sm transition ${
              activeTab === 'POS'
                ? 'text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
            style={activeTab === 'POS' ? { backgroundColor: 'var(--brand-primary)' } : undefined}
          >
            <ShoppingCart size={16} className="mr-2" /> Punto de Venta
          </button>
          <button
            onClick={() => setActiveTab('HISTORY')}
            className={`flex items-center px-4 py-2 rounded-md font-medium text-xs sm:text-sm transition ${
              activeTab === 'HISTORY'
                ? 'text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
            style={activeTab === 'HISTORY' ? { backgroundColor: 'var(--brand-primary)' } : undefined}
          >
            <History size={16} className="mr-2" /> Historial de Ventas
          </button>
        </div>
        <div className="hidden sm:flex items-center gap-3 text-[11px] font-mono-num text-slate-500">
          <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Stock normal</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500" /> Stock bajo</span>
          <span className="inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500" /> Agotado</span>
        </div>
      </div>

      {activeTab === 'POS' ? (
        <div className="flex flex-col lg:flex-row h-full gap-5 min-h-0">
          {/* Catálogo y Búsqueda */}
          <div className="flex-1 flex flex-col floating-container overflow-hidden min-h-0">
            <div className="p-4 border-b border-slate-200/80 dark:border-slate-800 space-y-2.5">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input
                  type="text"
                  placeholder="Buscar por nombre, SKU o escanear código de barras..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input-field pl-10 py-2.5"
                  autoFocus
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select value={filterBrandId} onChange={e => setFilterBrandId(e.target.value)} className="input-field py-2">
                  <option value="">Todas las marcas</option>
                  {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
                <select value={filterCategoryId} onChange={e => setFilterCategoryId(e.target.value)} className="input-field py-2">
                  <option value="">Todas las categorías</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {filteredProducts.map(p => {
                  const isOut = p.current_stock === 0;
                  const isLow = p.current_stock > 0 && p.current_stock <= 5;
                  const railColor = isOut ? '#EF4444' : isLow ? '#F59E0B' : '#10B981';
                  const stockBadgeCls = isOut
                    ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/25'
                    : isLow
                      ? 'bg-amber-500/12 text-amber-700 dark:text-amber-400 border-amber-500/25'
                      : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/25';

                  return (
                    <div
                      key={p.id}
                      onClick={() => addToCart(p)}
                      className={`floating-card relative overflow-hidden p-3.5 pl-4 cursor-pointer flex flex-col justify-between min-h-[104px] transition ${
                        isOut ? 'opacity-65' : 'hover:border-slate-400 dark:hover:border-slate-500'
                      }`}
                    >
                      <span
                        className="absolute left-0 top-0 bottom-0 w-[3px]"
                        style={{ backgroundColor: railColor }}
                      />
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[11px] font-mono-num text-slate-400 truncate">
                            {p.sku || 'SIN CÓDIGO'}
                          </span>
                          <span className={`erp-badge border ${stockBadgeCls}`}>
                            {isOut ? 'AGOTADO' : `${p.current_stock} UN`}
                          </span>
                        </div>
                        <h3 className="font-semibold text-sm leading-snug text-slate-900 dark:text-slate-100 line-clamp-2">
                          {p.name}
                        </h3>
                      </div>
                      <div className="mt-3 pt-2 border-t border-slate-200/60 dark:border-slate-800/80 flex items-baseline justify-between">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">
                          Precio
                        </span>
                        <span className="font-mono-num font-semibold text-base text-slate-900 dark:text-white">
                          ${p.selling_price.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Carrito POS */}
          <div className="w-full lg:w-96 flex flex-col floating-container overflow-hidden shrink-0">
            <div
              className="px-4 py-3.5 text-white flex items-center justify-between border-b border-white/10"
              style={{ backgroundColor: 'var(--erp-sidebar)' }}
            >
              <h2 className="font-semibold text-sm flex items-center gap-2"><ShoppingCart size={17} /> Resumen de Venta</h2>
              <span className="bg-slate-700 px-2 py-1 rounded-lg text-xs">{cart.length} items</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-800/50">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-400">
                  <ShoppingCart size={48} className="mb-4 opacity-20" />
                  <p>El carrito está vacío</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.cart_key} className="bg-white dark:bg-slate-700 p-3 rounded-xl border border-slate-200 dark:border-slate-600 flex justify-between items-center shadow-sm">
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-800 dark:text-white text-sm line-clamp-1">
                        {item.name} {item.batch_id && <span className="text-xs font-normal text-indigo-500 ml-1">(Lote: {item.batch_id.substring(0,6)})</span>}
                      </h4>
                      <div className="flex items-center mt-1 gap-1">
                        <span className="text-[10px] font-bold text-slate-500 uppercase mr-1">Precio Venta:</span>
                        <span className="text-slate-500 font-bold">$</span>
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
                          className="w-28 bg-slate-50 dark:bg-slate-600 border border-slate-200 dark:border-slate-500 rounded px-2 py-0.5 text-sm font-bold text-blue-600 dark:text-blue-400 outline-none text-right"
                        />
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 ml-2">
                      <div className="flex items-center bg-slate-100 dark:bg-slate-600 rounded-lg p-1">
                        <button onClick={() => updateQuantity(item.cart_key, -1)} className="p-1 hover:bg-white dark:hover:bg-slate-500 rounded text-slate-600 dark:text-slate-300"><Minus size={16} /></button>
                        <span className="w-8 text-center font-semibold text-sm">{item.cart_quantity}</span>
                        <button onClick={() => updateQuantity(item.cart_key, 1)} className="p-1 hover:bg-white dark:hover:bg-slate-500 rounded text-slate-600 dark:text-slate-300"><Plus size={16} /></button>
                      </div>
                      <button onClick={() => removeFromCart(item.cart_key)} className="text-red-400 hover:text-red-600 p-1"><Trash2 size={18} /></button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Checkout Area */}
            <div className="p-6 bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] border-t border-slate-200 dark:border-slate-700">
              <div className="space-y-3 mb-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center mb-1"><User size={14} className="mr-1" /> Cliente</label>
                  <select value={selectedCustomerId} onChange={e => setSelectedCustomerId(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 dark:text-white px-3 py-2 text-sm outline-none">
                    <option value="">Consumidor Final</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center mb-1"><Calendar size={14} className="mr-1" /> Fecha Venta</label>
                  <input type="date" value={saleDate} onChange={e => setSaleDate(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 dark:text-white px-3 py-2 text-sm outline-none" />
                </div>
              </div>

              <div className="flex justify-between font-bold text-2xl text-slate-800 dark:text-white mb-6 pt-4 border-t border-slate-100 dark:border-slate-700">
                <span>Total</span>
                <span>${total.toLocaleString()}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-6">
                <button
                  onClick={() => setPaymentMethod('EFECTIVO')}
                  className={`py-2 px-1 rounded-lg border flex flex-col items-center justify-center text-xs font-semibold transition ${paymentMethod === 'EFECTIVO' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                >
                  <Banknote size={20} className="mb-1" /> Efectivo
                </button>
                <button
                  onClick={() => setPaymentMethod('TRANSFERENCIA')}
                  className={`py-2 px-1 rounded-lg border flex flex-col items-center justify-center text-xs font-semibold transition ${paymentMethod === 'TRANSFERENCIA' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                >
                  <Landmark size={20} className="mb-1" /> Transf.
                </button>
                <button
                  onClick={() => setPaymentMethod('TARJETA')}
                  className={`py-2 px-1 rounded-lg border flex flex-col items-center justify-center text-xs font-semibold transition ${paymentMethod === 'TARJETA' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}
                >
                  <CreditCard size={20} className="mb-1" /> Tarjeta
                </button>
              </div>

              <button
                onClick={onCobrarClick}
                disabled={cart.length === 0 || isSubmitting}
                className="w-full bg-[var(--brand-primary)] text-white font-bold py-4 rounded-xl shadow-md hover:bg-blue-700 active:scale-[0.98] transition disabled:opacity-50 disabled:active:scale-100"
              >
                {isSubmitting ? 'Procesando...' : 'COBRAR'}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Historial de Ventas Premium */
        <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="mb-6 flex justify-between items-end">
            <div>
              <h2 className="text-2xl font-bold flex items-center text-slate-800 dark:text-white mb-2">
                <Receipt className="mr-2 text-indigo-500" /> Registro de Ventas
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm">Explora todas las transacciones recientes y los productos vendidos en cada una.</p>
            </div>
            <ExcelActions data={salesHistory} filename="Historial_Ventas" />
          </div>

          {historyLoading ? (
            <div className="h-64 flex justify-center items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent"></div>
            </div>
          ) : salesHistory.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400">
              <Receipt size={48} className="mb-4 opacity-20" />
              <p>No se encontraron ventas</p>
            </div>
          ) : (
            <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col">
              
              <div className="p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50 flex flex-wrap gap-3 items-end">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Filtrar por fecha</label>
                  <select 
                    value={historyDateFilter} 
                    onChange={e => { setHistoryDateFilter(e.target.value); setHistoryPage(1); }}
                    className="input-field py-2 text-sm"
                  >
                    <option value="today">Hoy</option>
                    <option value="yesterday">Ayer</option>
                    <option value="this_week">Esta semana</option>
                    <option value="last_15_days">Últimos 15 días</option>
                    <option value="this_month">Este mes</option>
                    <option value="this_quarter">Este trimestre</option>
                    <option value="this_semester">Este semestre</option>
                    <option value="this_year">Este año</option>
                    <option value="all">Todas las ventas</option>
                    <option value="custom">Rango personalizado...</option>
                  </select>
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
                          <button 
                            onClick={() => printReceipt(sale)} 
                            className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300 p-2 rounded-lg transition"
                            title="Imprimir Recibo"
                          >
                            <Printer size={18} />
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
              
              {historyTotalPages > 1 && (
                <div className="flex justify-between items-center px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-700 rounded-b-xl">
                  <span className="text-sm text-slate-600 font-medium">Mostrando {(historyPage - 1) * itemsPerPage + 1} a {Math.min(historyPage * itemsPerPage, filteredHistory.length)} de {filteredHistory.length}</span>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setHistoryPage(prev => Math.max(prev - 1, 1))}
                      disabled={historyPage === 1}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 disabled:opacity-50 transition-all shadow-sm"
                    >
                      Anterior
                    </button>
                    <button
                      onClick={() => setHistoryPage(prev => Math.min(prev + 1, historyTotalPages))}
                      disabled={historyPage === historyTotalPages}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 disabled:opacity-50 transition-all shadow-sm"
                    >
                      Siguiente
                    </button>
                  </div>
                </div>
              )}
              </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Modal Seleccionar Lote */}
      {batchModalProduct && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] p-6 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-700 w-full max-w-md transition-colors">
            <h2 className="text-xl font-bold mb-4 text-slate-800 dark:text-slate-100 flex items-center">
              Seleccionar Lote
            </h2>
            <p className="text-sm text-slate-500 mb-4">El producto <b>{batchModalProduct.name}</b> tiene varios lotes de inventario disponibles con precios distintos. Selecciona de cuál lote vas a vender:</p>
            
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {(batchModalProduct.batches || []).filter(b => b.current_stock > 0).map(batch => (
                <button 
                  key={batch.id}
                  onClick={() => addToCart(batchModalProduct, batch)}
                  className="w-full flex justify-between items-center bg-slate-50 dark:bg-slate-700 p-4 rounded-xl border border-slate-200 dark:border-slate-600 hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 text-left transition-all group"
                >
                  <div>
                    <div className="text-xs text-slate-400 font-bold mb-1">ID: {batch.id.substring(0,8)}</div>
                    <div className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Costo: ${Number(batch.cost_price).toLocaleString()}
                    </div>
                    <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                      Precio: ${Number(batch.selling_price).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300 px-3 py-1 rounded-full text-xs font-bold block mb-2">
                      {batch.current_stock} un. Disp.
                    </span>
                    <span className="text-indigo-500 font-bold text-xs opacity-0 group-hover:opacity-100 transition-opacity">Vender &rarr;</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="flex justify-end mt-6 pt-4 border-t border-slate-200 dark:border-slate-700">
              <button 
                onClick={() => setBatchModalProduct(null)} 
                className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg font-bold"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Advertencia / Confirmación de Venta */}
      {showConfirmSaleModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] p-6 md:p-8 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-700 w-full max-w-lg transition-colors">
            <div className="flex items-center gap-3 mb-5">
              <div className="p-3 bg-amber-100 dark:bg-amber-900/30 text-amber-600 rounded-2xl">
                <AlertTriangle size={26} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">Confirmación de Venta</h2>
                <p className="text-xs text-slate-500">Por favor revisa y confirma los datos antes de procesar el cobro</p>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/60 mb-5 space-y-2.5 text-sm">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-700">
                <span className="text-slate-500 font-medium">Total a Cobrar:</span>
                <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">${total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-slate-500">Cliente:</span>
                <span className="font-bold text-slate-700 dark:text-slate-200">
                  {customers.find(c => c.id === selectedCustomerId)?.name || 'Consumidor Final'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Método de Pago:</span>
                <span className="font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2.5 py-0.5 rounded-lg text-xs">
                  {paymentMethod}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Fecha de Venta:</span>
                <span className="font-medium text-slate-700 dark:text-slate-200">{saleDate}</span>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                Resumen de Productos ({cart.reduce((a, b) => a + b.cart_quantity, 0)} {cart.reduce((a, b) => a + b.cart_quantity, 0) === 1 ? 'unidad' : 'unidades'})
              </p>
              <div className="max-h-48 overflow-y-auto pr-1 space-y-2">
                {cart.map((item) => (
                  <div key={item.cart_key} className="flex justify-between items-center bg-slate-50 dark:bg-slate-700/40 p-2.5 rounded-xl text-xs">
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="font-bold text-slate-800 dark:text-white truncate">{item.name}</p>
                      <p className="text-slate-500 text-[11px]">{item.cart_quantity} x ${item.selling_price.toLocaleString()}</p>
                    </div>
                    <span className="font-bold text-slate-800 dark:text-slate-200">${(item.cart_quantity * item.selling_price).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setShowConfirmSaleModal(false)}
                disabled={isSubmitting}
                className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700 rounded-xl font-bold transition disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleCheckout}
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-[var(--brand-primary)] hover:brightness-110 text-white font-bold rounded-xl shadow-md transition flex items-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>Procesando...</>
                ) : (
                  <>
                    <CheckCircle2 size={18} />
                    Confirmar y Crear Venta
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Confirmación de Eliminación de Venta */}
      {saleToDelete && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] p-6 md:p-8 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-700 w-full max-w-lg transition-colors">
            <div className="flex items-center gap-3 mb-5">
              <div className="p-3 bg-rose-100 dark:bg-rose-900/30 text-rose-600 rounded-2xl">
                <AlertTriangle size={26} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-white">Eliminar Venta</h2>
                <p className="text-xs text-rose-500 font-semibold">¿Seguro que deseas anular y eliminar esta venta?</p>
              </div>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
              Esta venta se eliminará del registro y <span className="font-bold text-emerald-600 dark:text-emerald-400">el stock de todos los repuestos vendidos será restaurado automáticamente</span> al inventario.
            </p>

            <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/60 mb-5 space-y-2.5 text-sm">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-700">
                <span className="text-slate-500 font-medium">Factura / Venta:</span>
                <span className="font-bold text-slate-800 dark:text-white">
                  #{saleToDelete.invoice_number || saleToDelete.id.substring(0, 8).toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Fecha:</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {formatSaleDate(saleToDelete.sale_date || saleToDelete.created_at)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-medium">Método de Pago:</span>
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  {saleToDelete.payment_method}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-700">
                <span className="text-slate-500 font-medium">Total de la Venta:</span>
                <span className="font-black text-rose-500 text-lg">
                  ${Number(saleToDelete.total).toLocaleString()}
                </span>
              </div>
            </div>

            {saleToDelete.details && saleToDelete.details.length > 0 && (
              <div className="mb-6">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Repuestos que regresarán al stock ({saleToDelete.details.reduce((acc: number, d: any) => acc + (Number(d.quantity) || 0), 0)} unidades):
                </p>
                <div className="max-h-36 overflow-y-auto pr-1 space-y-1.5">
                  {saleToDelete.details.map((d: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center bg-slate-50 dark:bg-slate-700/40 px-3 py-2 rounded-xl text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate pr-2">
                        {d.product_name}
                      </span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                        +{d.quantity} un.
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setSaleToDelete(null)}
                disabled={isDeletingSale}
                className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700 rounded-xl font-bold transition disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteSale}
                disabled={isDeletingSale}
                className="px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-md transition flex items-center gap-2 disabled:opacity-50"
              >
                {isDeletingSale ? 'Eliminando...' : 'Sí, Eliminar Venta'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
