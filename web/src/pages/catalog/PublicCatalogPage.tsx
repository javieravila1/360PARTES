import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  X,
  MessageCircle,
  CreditCard,
  MapPin,
  Phone,
  Package,
  Store,
  Loader2,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../../api/client';
import { buildWhatsAppUrl, renderMessageTemplate } from '../../utils/messageTemplates';
import { useTranslation } from 'react-i18next';

interface CatalogProduct {
  id: string;
  name: string;
  sku?: string | null;
  description?: string | null;
  image?: string | null;
  category_id?: string | null;
  category_name?: string | null;
  brand_name?: string | null;
  selling_price: number | null;
  current_stock: number | null;
  in_stock: boolean;
  unit_measure?: string;
}

interface PublicCatalogData {
  slug?: string | null;
  branding: {
    brand_name: string;
    brand_subtitle: string;
    logo_url?: string | null;
    primary_color: string;
    accent_color: string;
    font_family?: string;
  };
  catalog_config: {
    enabled: boolean;
    show_prices: boolean;
    show_stock: boolean;
    whatsapp_number?: string;
    can_online_checkout: boolean;
    primary_cta_label?: string;
    welcome_message?: string;
  };
  business: {
    id: string;
    name: string;
    phone?: string | null;
    address?: string | null;
    city?: string | null;
    currency: string;
    locale: string;
    decimal_places: number;
  };
  categories: Array<{ id: string; name: string }>;
  products: CatalogProduct[];
}

interface CartEntry {
  product: CatalogProduct;
  qty: number;
}

export default function PublicCatalogPage() {
  const { t } = useTranslation();
  const { slug: routeSlug } = useParams<{ slug?: string }>();
  const [data, setData] = useState<PublicCatalogData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Datos rápidos del cliente para checkout online
  const [payerName, setPayerName] = useState('');
  const [payerPhone, setPayerPhone] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [creatingCheckout, setCreatingCheckout] = useState(false);

  useEffect(() => {
    setLoading(true);
    setErrorMsg('');
    const qs = routeSlug ? `?slug=${encodeURIComponent(routeSlug)}` : '';
    apiClient
      .get<PublicCatalogData>(`/public/catalog${qs}`)
      .then((res) => {
        setData(res.data);
        if (res.data?.branding?.brand_name) {
          document.title = `${res.data.branding.brand_name} · Catálogo en Línea`;
        }
      })
      .catch((err) => {
        setErrorMsg(
          err?.response?.data?.detail ||
            'Este catálogo público no se encuentra disponible actualmente.'
        );
      })
      .finally(() => setLoading(false));
  }, [routeSlug]);

  const fmt = (val: number | null) => {
    if (val === null || val === undefined) return '';
    try {
      return new Intl.NumberFormat(data?.business.locale || 'es-CO', {
        style: 'currency',
        currency: data?.business.currency || 'COP',
        minimumFractionDigits: data?.business.decimal_places ?? 0,
        maximumFractionDigits: data?.business.decimal_places ?? 0,
      }).format(val);
    } catch {
      return `$${Number(val).toLocaleString('es-CO')}`;
    }
  };

  const filteredProducts = useMemo(() => {
    const list = data?.products || [];
    const q = search.trim().toLowerCase();
    return list.filter((p) => {
      if (selectedCat && p.category_id !== selectedCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        (p.brand_name || '').toLowerCase().includes(q)
      );
    });
  }, [data?.products, search, selectedCat]);

  const addToCart = (product: CatalogProduct) => {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.product.id === product.id);
      if (idx >= 0) {
        const copy = [...prev];
        const maxStock = product.current_stock ?? 999;
        copy[idx] = { ...copy[idx], qty: Math.min(maxStock, copy[idx].qty + 1) };
        return copy;
      }
      return [...prev, { product, qty: 1 }];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.product.id === productId ? { ...c, qty: c.qty + delta } : c
        )
        .filter((c) => c.qty > 0)
    );
  };

  const cartCount = cart.reduce((acc, c) => acc + c.qty, 0);
  const cartTotal = cart.reduce(
    (acc, c) => acc + Number(c.product.selling_price || 0) * c.qty,
    0
  );
  const effectiveCatalogTotal = Math.max(0, cartTotal - (appliedCoupon?.discount || 0));

  const handleApplyCatalogCoupon = async () => {
    if (!couponInput.trim() || !data) return;
    try {
      const res = await apiClient.post('/public/catalog/validate-coupon', {
        slug: routeSlug || data.slug || undefined,
        code: couponInput.trim().toUpperCase(),
        subtotal: cartTotal,
      });
      setAppliedCoupon({ code: res.data.code, discount: Number(res.data.discount_amount || 0) });
      toast.success(t('Cupón {{v0}} aplicado (-{{v1}}).', { v0: res.data.code, v1: fmt(res.data.discount_amount) }));
    } catch (err: any) {
      setAppliedCoupon(null);
      toast.error(err?.response?.data?.detail || t('Cupón no válido.'));
    }
  };

  const handleOrderWhatsApp = () => {
    if (!data || cart.length === 0) return;
    const header = renderMessageTemplate(
      data.catalog_config.welcome_message ||
        'Hola {empresa}, quiero hacer el siguiente pedido:',
      { empresa: data.branding.brand_name }
    );
    const lines = cart.map((c) => {
      const pricePart =
        c.product.selling_price != null
          ? ` — ${fmt(c.product.selling_price * c.qty)}`
          : '';
      return `• ${c.qty} × ${c.product.name}${c.product.sku ? ` (${c.product.sku})` : ''}${pricePart}`;
    });
    const totalLine = data.catalog_config.show_prices
      ? `\n\n*Total estimado:* ${fmt(cartTotal)}`
      : '';
    const clientLine = payerName.trim() ? `\n*Nombre:* ${payerName.trim()}` : '';
    const msg = `${header}\n\n${lines.join('\n')}${totalLine}${clientLine}`;
    const targetPhone = data.catalog_config.whatsapp_number || data.business.phone;
    window.open(buildWhatsAppUrl(targetPhone, msg), '_blank');
  };

  const handleOnlineCheckout = async () => {
    if (!data || cart.length === 0) return;
    if (payerName.trim().length < 2) {
      toast.warning(t('Ingresa tu nombre para generar el enlace de pago.'));
      return;
    }
    setCreatingCheckout(true);
    try {
      const res = await apiClient.post('/public/catalog/checkout-link', {
        slug: routeSlug || data.slug || undefined,
        payer_name: payerName.trim(),
        payer_phone: payerPhone.trim() || undefined,
        coupon_code: appliedCoupon?.code || undefined,
        items: cart.map((c) => ({ product_id: c.product.id, quantity: c.qty })),
      });
      if (res.data?.checkout_path) {
        window.location.href = res.data.checkout_path;
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo iniciar el pago en línea.'));
    } finally {
      setCreatingCheckout(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500">
        <div className="flex items-center gap-2.5 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-sky-600" />
          <span>{t('Cargando catálogo en línea...')}</span>
        </div>
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-3 shadow-sm">
          <Store className="w-10 h-10 mx-auto text-slate-400" />
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">{t('Catálogo no disponible')}</h1>
          <p className="text-sm text-slate-500">{errorMsg}</p>
        </div>
      </div>
    );
  }

  const primary = data.branding.primary_color || '#0F4C81';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Header White-Label */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {data.branding.logo_url ? (
              <img
                src={data.branding.logo_url}
                alt={data.branding.brand_name}
                className="h-9 w-9 rounded-xl object-contain bg-white p-0.5 border border-slate-200"
              />
            ) : (
              <div
                className="h-9 w-9 rounded-xl text-white font-extrabold flex items-center justify-center text-sm shrink-0"
                style={{ backgroundColor: primary }}
              >
                {data.branding.brand_name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold truncate">{data.branding.brand_name}</h1>
              <p className="text-[11px] text-slate-500 truncate">{data.business.name}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            style={{ backgroundColor: primary }}
            className="px-4 py-2 rounded-full text-white text-xs sm:text-sm font-semibold flex items-center gap-2 shadow cursor-pointer"
          >
            <ShoppingBag size={16} />
            <span>{t('Pedido ({{v0}})', { v0: cartCount })}</span>
            {data.catalog_config.show_prices && cartTotal > 0 && (
              <span className="hidden sm:inline font-mono-num">· {fmt(cartTotal)}</span>
            )}
          </button>
        </div>
      </header>

      {/* Hero */}
      <section
        className="text-white py-8 sm:py-12 px-4 sm:px-6"
        style={{
          background: `linear-gradient(135deg, ${primary} 0%, #0f172a 100%)`,
        }}
      >
        <div className="max-w-7xl mx-auto space-y-3">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {data.branding.brand_name}
          </h2>
          <p className="text-sm sm:text-base text-white/85 max-w-2xl">
            {data.branding.brand_subtitle}
          </p>
          <div className="flex flex-wrap gap-4 text-xs text-white/80 pt-1">
            {data.business.address && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={14} /> {data.business.address}
              </span>
            )}
            {data.business.phone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone size={14} /> {data.business.phone}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Filtros + Grid de productos */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('Buscar producto, referencia o marca...')}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm outline-none focus:ring-2 focus:ring-sky-500/30"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCat('')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                !selectedCat
                  ? 'text-white border-transparent'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
              style={!selectedCat ? { backgroundColor: primary } : undefined}
            >
              {t('Todos ({{v0}})', { v0: data.products.length })}</button>
            {data.categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCat(c.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                  selectedCat === c.id
                    ? 'text-white border-transparent'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
                style={selectedCat === c.id ? { backgroundColor: primary } : undefined}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center text-slate-500 space-y-2">
            <Package className="w-10 h-10 mx-auto opacity-30" />
            <p className="text-sm">{t('No se encontraron productos con ese criterio.')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map((p) => {
              const inCart = cart.find((c) => c.product.id === p.id);
              return (
                <div
                  key={p.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden flex flex-col shadow-xs hover:shadow-md transition"
                >
                  <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-800/70 flex items-center justify-center overflow-hidden relative">
                    {p.image ? (
                      <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <Package className="w-10 h-10 text-slate-300 dark:text-slate-600" />
                    )}
                    {p.category_name && (
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-black/65 text-white">
                        {p.category_name}
                      </span>
                    )}
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      {p.sku && (
                        <div className="text-[10.5px] font-mono text-slate-400">{p.sku}</div>
                      )}
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug line-clamp-2">
                        {p.name}
                      </h3>
                      {p.brand_name && (
                        <div className="text-[11px] text-slate-500 mt-0.5">{p.brand_name}</div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        {data.catalog_config.show_prices && p.selling_price != null ? (
                          <span className="text-base font-extrabold font-mono-num" style={{ color: primary }}>
                            {fmt(p.selling_price)}
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-slate-500">{t('Consultar precio')}</span>
                        )}
                        {data.catalog_config.show_stock && p.current_stock != null && (
                          <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                            {p.current_stock > 0 ? t('{{v0}} disp.', { v0: p.current_stock }) : t('Agotado')}
                          </span>
                        )}
                      </div>

                      {inCart ? (
                        <div className="flex items-center justify-between gap-2 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
                          <button
                            type="button"
                            onClick={() => updateQty(p.id, -1)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="text-xs font-bold font-mono-num">{t('{{v0}} en pedido', { v0: inCart.qty })}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(p.id, 1)}
                            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={!p.in_stock}
                          onClick={() => addToCart(p)}
                          style={p.in_stock ? { backgroundColor: primary } : undefined}
                          className="w-full py-2 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-1.5 disabled:bg-slate-300 dark:disabled:bg-slate-700 cursor-pointer transition"
                        >
                          <Plus size={14} /> {p.in_stock ? t('Agregar al pedido') : t('Sin stock')}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <footer className="py-6 text-center text-xs text-slate-400 border-t border-slate-200/70 dark:border-slate-800/70 mt-10">
         {t('Impulsado por')} <strong>360PARTES</strong>  {t('· Catálogo en tiempo real')} </footer>

      {/* Drawer de Carrito / Pedido */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 h-full flex flex-col shadow-2xl">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold">
                <ShoppingBag size={18} style={{ color: primary }} />
                <span>{t('Tu Pedido ({{v0}})', { v0: cartCount })}</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-12">
                   {t('Tu pedido está vacío. Agrega productos del catálogo.')} </p>
              ) : (
                cart.map((c) => (
                  <div
                    key={c.product.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{c.product.name}</div>
                      {c.product.selling_price != null && (
                        <div className="text-xs text-slate-500 font-mono-num">
                          {fmt(c.product.selling_price)} × {c.qty}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateQty(c.product.id, -1)}
                        className="p-1 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-6 text-center text-xs font-bold font-mono-num">{c.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(c.product.id, 1)}
                        className="p-1 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                      >
                        <Plus size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCart((prev) => prev.filter((x) => x.product.id !== c.product.id))}
                        className="p-1 text-rose-500 cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50 dark:bg-slate-950/50">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    value={payerName}
                    onChange={(e) => setPayerName(e.target.value)}
                    placeholder={t('Tu nombre *')}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                  <input
                    value={payerPhone}
                    onChange={(e) => setPayerPhone(e.target.value)}
                    placeholder={t('Tu WhatsApp / Teléfono')}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                </div>

                {data.catalog_config.show_prices && (
                  <div className="space-y-2">
                    <div className="flex gap-1.5">
                      <input
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder={t('¿Tienes cupón de descuento?')}
                        className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCatalogCoupon}
                        className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                         {t('Aplicar')} </button>
                    </div>
                    {appliedCoupon && (
                      <div className="flex items-center justify-between text-xs text-emerald-600 font-semibold">
                        <span>{t('Cupón {{v0}}', { v0: appliedCoupon.code })}</span>
                        <span>-{fmt(appliedCoupon.discount)}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-sm font-extrabold">
                      <span>{t('Total estimado')}</span>
                      <span className="font-mono-num text-lg" style={{ color: primary }}>
                        {fmt(effectiveCatalogTotal)}
                      </span>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleOrderWhatsApp}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageCircle size={16} />
                  {data.catalog_config.primary_cta_label || t('Pedir por WhatsApp')}
                </button>

                {data.catalog_config.can_online_checkout && (
                  <button
                    type="button"
                    disabled={creatingCheckout}
                    onClick={handleOnlineCheckout}
                    style={{ backgroundColor: primary }}
                    className="w-full py-2.5 rounded-xl text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <CreditCard size={16} />
                    {creatingCheckout ? t('Generando pago...') : t('Pagar en Línea Ahora (Wompi / PSE / Nequi)')}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
