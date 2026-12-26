import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Gift,
  KeyRound,
  Layers,
  Plus,
  Send,
  Tag,
  Trash2,
  Webhook,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../../api/client';
import {
  formatMoney,
  type LoyaltySettings,
  type OperationalSettings,
} from '../../utils/formatting';
import { useTranslation } from 'react-i18next';

/* ============================================================================
   1. CUPONES, COMBOS / KITS Y PROGRAMA DE PUNTOS
============================================================================ */
export function PromotionsAndLoyaltyTab({
  settings,
  setSettings,
}: {
  settings: OperationalSettings;
  setSettings: (s: OperationalSettings) => void;
}) {
  const { t } = useTranslation();
  const loyalty: LoyaltySettings = {
    enabled: false,
    points_per_step: 1,
    currency_step: 1000,
    point_redemption_value: 50,
    min_points_to_redeem: 20,
    max_redemption_pct: 50,
    ...(settings.loyalty || {}),
  };

  const updateLoyalty = (patch: Partial<LoyaltySettings>) =>
    setSettings({ ...settings, loyalty: { ...loyalty, ...patch } });

  const [coupons, setCoupons] = useState<any[]>([]);
  const [bundles, setBundles] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);

  // Form cupón
  const [cCode, setCCode] = useState('');
  const [cType, setCType] = useState<'PERCENT' | 'FIXED'>('PERCENT');
  const [cValue, setCValue] = useState(10);
  const [cMinPurchase, setCMinPurchase] = useState(0);
  const [cMaxUses, setCMaxUses] = useState('');
  const [cDesc, setCDesc] = useState('');

  // Form combo/kit
  const [bName, setBName] = useState('');
  const [bPrice, setBPrice] = useState(0);
  const [bPickProdId, setBPickProdId] = useState('');
  const [bPickQty, setBPickQty] = useState(1);
  const [bItems, setBItems] = useState<Array<{ product_id: string; product_name: string; quantity: number }>>([]);

  const loadPromoData = async () => {
    try {
      const [cRes, bRes, pRes] = await Promise.all([
        apiClient.get('/promotions/coupons').catch(() => ({ data: [] })),
        apiClient.get('/promotions/bundles').catch(() => ({ data: [] })),
        apiClient.get('/products/').catch(() => ({ data: [] })),
      ]);
      setCoupons(cRes.data || []);
      setBundles(bRes.data || []);
      setProducts(pRes.data || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadPromoData();
  }, []);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cCode.trim()) return;
    try {
      await apiClient.post('/promotions/coupons', {
        code: cCode.trim().toUpperCase(),
        description: cDesc.trim() || undefined,
        discount_type: cType,
        discount_value: Number(cValue),
        min_purchase_amount: Number(cMinPurchase || 0),
        max_uses: cMaxUses ? Number(cMaxUses) : null,
        applies_to_catalog: true,
        is_active: true,
      });
      setCCode('');
      setCDesc('');
      setCMaxUses('');
      toast.success(t('Cupón promocional creado.'));
      loadPromoData();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo crear el cupón.'));
    }
  };

  const handleAddBundleItem = () => {
    const prod = products.find((p) => p.id === bPickProdId);
    if (!prod) return;
    setBItems((prev) => {
      const idx = prev.findIndex((i) => i.product_id === prod.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + bPickQty };
        return copy;
      }
      return [...prev, { product_id: prod.id, product_name: prod.name, quantity: bPickQty }];
    });
    setBPickProdId('');
    setBPickQty(1);
  };

  const handleCreateBundle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bName.trim() || bItems.length === 0) {
      toast.warning(t('Agrega un nombre y al menos 1 producto al combo.'));
      return;
    }
    try {
      await apiClient.post('/promotions/bundles', {
        name: bName.trim(),
        bundle_price: Number(bPrice || 0),
        items: bItems,
        is_active: true,
      });
      setBName('');
      setBPrice(0);
      setBItems([]);
      toast.success(t('Combo / Kit creado.'));
      loadPromoData();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo crear el combo.'));
    }
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Programa de Puntos de Fidelización */}
      <div className="floating-container p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Gift className="w-4 h-4 text-violet-500" />  {t('Programa de Puntos de Fidelización')} </h3>
            <p className="text-slate-500 mt-0.5">
               {t('Premia automáticamente a tus clientes registrados en cada compra POS y permíteles canjear puntos por descuento.')} </p>
          </div>
          <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={loyalty.enabled}
              onChange={(e) => updateLoyalty({ enabled: e.target.checked })}
            />
             {t('Activar programa de puntos')} </label>
        </div>

        <div className={`grid grid-cols-2 sm:grid-cols-5 gap-3 ${loyalty.enabled ? '' : 'opacity-50'}`}>
          <div>
            <label className="block text-slate-500 mb-1">{t('Puntos ganados')}</label>
            <input
              type="number"
              min={1}
              value={loyalty.points_per_step}
              onChange={(e) => updateLoyalty({ points_per_step: Number(e.target.value) || 1 })}
              className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">{t('Por cada ($)')}</label>
            <input
              type="number"
              min={1}
              value={loyalty.currency_step}
              onChange={(e) => updateLoyalty({ currency_step: Number(e.target.value) || 1000 })}
              className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">{t('Valor 1 punto ($)')}</label>
            <input
              type="number"
              min={1}
              value={loyalty.point_redemption_value}
              onChange={(e) => updateLoyalty({ point_redemption_value: Number(e.target.value) || 50 })}
              className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">{t('Mín. puntos canje')}</label>
            <input
              type="number"
              min={1}
              value={loyalty.min_points_to_redeem}
              onChange={(e) => updateLoyalty({ min_points_to_redeem: Number(e.target.value) || 10 })}
              className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">{t('Máx. venta en pts (%)')}</label>
            <input
              type="number"
              min={1}
              max={100}
              value={loyalty.max_redemption_pct}
              onChange={(e) => updateLoyalty({ max_redemption_pct: Number(e.target.value) || 50 })}
              className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
            />
          </div>
        </div>
      </div>

      {/* Cupones Promocionales */}
      <div className="floating-container p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Tag className="w-4 h-4 text-emerald-500" />  {t('Cupones Promocionales (POS y Catálogo Público)')} </h3>
        <form onSubmit={handleCreateCoupon} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
          <div className="sm:col-span-2">
            <label className="block text-slate-500 mb-1">{t('Código *')}</label>
            <input
              required
              value={cCode}
              onChange={(e) => setCCode(e.target.value.toUpperCase().replace(/\s/g, ''))}
              placeholder={t('PROMO10')}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono font-bold"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-slate-500 mb-1">{t('Tipo')}</label>
            <select
              value={cType}
              onChange={(e) => setCType(e.target.value as any)}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="PERCENT">{t('% Porcentaje')}</option>
              <option value="FIXED">{t('$ Monto Fijo')}</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-slate-500 mb-1">{t('Valor')}</label>
            <input
              type="number"
              min={1}
              value={cValue}
              onChange={(e) => setCValue(Number(e.target.value) || 0)}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-slate-500 mb-1">{t('Compra mín. ($)')}</label>
            <input
              type="number"
              min={0}
              value={cMinPurchase}
              onChange={(e) => setCMinPurchase(Number(e.target.value) || 0)}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-slate-500 mb-1">{t('Tope usos')}</label>
            <input
              type="number"
              min={1}
              value={cMaxUses}
              onChange={(e) => setCMaxUses(e.target.value)}
              placeholder={t('Ilimitado')}
              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
            />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer">
               {t('+ Crear Cupón')} </button>
          </div>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {coupons.map((c) => (
            <div key={c.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
              <div>
                <div className="font-mono font-extrabold text-emerald-600 dark:text-emerald-400">{c.code}</div>
                <div className="text-[11px] text-slate-500">
                  {c.discount_type === 'PERCENT' ? t('{{v0}}% OFF', { v0: c.discount_value }) : formatMoney(c.discount_value, settings)}{' '}
                   {t('· Usos:')} {c.uses_count}/{c.max_uses ?? '∞'}
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await apiClient.delete(`/promotions/coupons/${c.id}`);
                  toast.success(t('Cupón eliminado'));
                  loadPromoData();
                }}
                className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Combos y Kits */}
      <div className="floating-container p-5 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Layers className="w-4 h-4 text-sky-500" />  {t('Combos y Kits (Descuento automático de componentes)')} </h3>
        <form onSubmit={handleCreateBundle} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              value={bName}
              onChange={(e) => setBName(e.target.value)}
              placeholder={t('Nombre del Combo (ej. Kit Cambio de Aceite)')}
              className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <input
              type="number"
              min={0}
              value={bPrice || ''}
              onChange={(e) => setBPrice(Number(e.target.value) || 0)}
              placeholder={t('Precio especial del Combo ($)')}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
            />
          </div>
          <div className="flex flex-wrap gap-2 items-center">
            <select
              value={bPickProdId}
              onChange={(e) => setBPickProdId(e.target.value)}
              className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="">{t('Selecciona producto componente...')}</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({formatMoney(p.selling_price, settings)})
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              value={bPickQty}
              onChange={(e) => setBPickQty(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
            />
            <button type="button" onClick={handleAddBundleItem} className="btn-secondary text-xs py-2 px-3">
              <Plus size={13} />  {t('Agregar ítem')} </button>
            <button type="submit" className="btn-primary text-xs py-2 px-4">
               {t('Guardar Combo')} </button>
          </div>
          {bItems.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {bItems.map((it) => (
                <span key={it.product_id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20">
                  {it.quantity}× {it.product_name}
                  <button type="button" onClick={() => setBItems((prev) => prev.filter((x) => x.product_id !== it.product_id))} className="text-rose-500 cursor-pointer">×</button>
                </span>
              ))}
            </div>
          )}
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {bundles.map((b) => (
            <div key={b.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-2">
              <div>
                <div className="font-bold text-slate-900 dark:text-white">{b.name}</div>
                <div className="font-mono-num font-bold text-sky-600 dark:text-sky-400">
                  {formatMoney(b.bundle_price, settings)}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {(b.items || []).map((i: any) => `${i.quantity}× ${i.product_name}`).join(' · ')}
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await apiClient.delete(`/promotions/bundles/${b.id}`);
                  toast.success(t('Combo eliminado'));
                  loadPromoData();
                }}
                className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. API KEYS Y WEBHOOKS SALIENTES (n8n, Zapier, Make, CRM)
============================================================================ */
export function ApiKeysAndWebhooksTab() {
  const { t } = useTranslation();
  const [catalog, setCatalog] = useState<{ scopes: any[]; events: any[] }>({ scopes: [], events: [] });
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [webhooks, setWebhooks] = useState<any[]>([]);

  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyScopes, setNewKeyScopes] = useState<string[]>(['products:read', 'sales:read']);
  const [createdRawKey, setCreatedRawKey] = useState<string | null>(null);

  const [whName, setWhName] = useState('');
  const [whUrl, setWhUrl] = useState('');
  const [whEvents, setWhEvents] = useState<string[]>(['sale.created', 'quote.converted']);
  const [createdWhSecret, setCreatedWhSecret] = useState<string | null>(null);
  const [copiedSecret, setCopiedSecret] = useState(false);

  const loadAll = async () => {
    try {
      const [catRes, kRes, wRes] = await Promise.all([
        apiClient.get('/integrations/catalog'),
        apiClient.get('/integrations/api-keys'),
        apiClient.get('/integrations/webhooks'),
      ]);
      setCatalog(catRes.data || { scopes: [], events: [] });
      setApiKeys(kRes.data || []);
      setWebhooks(wRes.data || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    try {
      const { data } = await apiClient.post('/integrations/api-keys', {
        name: newKeyName.trim(),
        scopes: newKeyScopes,
      });
      setCreatedRawKey(data.raw_key);
      setNewKeyName('');
      toast.success(t('API Key generada. Cópiala ahora (no volverá a mostrarse).'));
      loadAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('Error generando API Key.'));
    }
  };

  const handleCreateWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!whName.trim() || !whUrl.trim()) return;
    try {
      const { data } = await apiClient.post('/integrations/webhooks', {
        name: whName.trim(),
        url: whUrl.trim(),
        events: whEvents,
        is_active: true,
      });
      setCreatedWhSecret(data.signing_secret);
      setWhName('');
      setWhUrl('');
      toast.success(t('Webhook registrado correctamente.'));
      loadAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo registrar el webhook.'));
    }
  };

  return (
    <div className="space-y-4 text-xs">
      {/* API Keys */}
      <div className="floating-container p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-sky-500" />  {t('API Keys Corporativas (n8n · Zapier · Make · Integraciones)')} </h3>
          <p className="text-slate-500 mt-0.5">
             {t('Genera llaves con permisos acotados para conectar sistemas externos sin compartir tu contraseña.')} </p>
        </div>

        {createdRawKey && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-1.5">
            <div className="font-bold text-emerald-700 dark:text-emerald-300">
               {t('Guarda tu nueva API Key (solo se muestra esta vez):')} </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 p-2 rounded-lg bg-white dark:bg-slate-900 font-mono text-[11px] break-all">
                {createdRawKey}
              </code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(createdRawKey);
                  setCopiedSecret(true);
                  setTimeout(() => setCopiedSecret(false), 1800);
                  toast.success(t('API Key copiada.'));
                }}
                className="btn-primary text-xs py-2 px-3"
              >
                {copiedSecret ? <Check size={13} /> : <Copy size={13} />}  {t('Copiar')} </button>
            </div>
          </div>
        )}

        <form onSubmit={handleCreateKey} className="space-y-2.5">
          <div className="flex flex-wrap gap-2">
            <input
              required
              value={newKeyName}
              onChange={(e) => setNewKeyName(e.target.value)}
              placeholder={t('Ej. Conector n8n Inventario')}
              className="flex-1 min-w-[220px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <button type="submit" className="btn-primary text-xs py-2 px-4">
               {t('+ Generar API Key')} </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {catalog.scopes.map((s) => {
              const checked = newKeyScopes.includes(s.key);
              return (
                <label key={s.key} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setNewKeyScopes((prev) =>
                        e.target.checked ? [...prev, s.key] : prev.filter((x) => x !== s.key)
                      )
                    }
                  />
                  <span>{s.label}</span>
                </label>
              );
            })}
          </div>
        </form>

        <div className="space-y-2">
          {apiKeys.map((k) => (
            <div key={k.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-slate-900 dark:text-white">{k.name}</div>
                <div className="text-[11px] font-mono text-slate-500">
                  {t('{{v0}}•••••••• · Scopes: {{v1}}', { v0: k.key_prefix, v1: (k.scopes || []).join(', ') })}</div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await apiClient.delete(`/integrations/api-keys/${k.id}`);
                  toast.success(t('API Key revocada.'));
                  loadAll();
                }}
                className="btn-secondary text-xs text-rose-500 py-1 px-2.5"
              >
                <Trash2 size={13} />  {t('Revocar')} </button>
            </div>
          ))}
        </div>
      </div>

      {/* Webhooks salientes */}
      <div className="floating-container p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Webhook className="w-4 h-4 text-amber-500" />  {t('Webhooks Salientes (Firmados HMAC-SHA256)')} </h3>
          <p className="text-slate-500 mt-0.5">
             {t('Recibe notificaciones HTTP en tiempo real en Zapier, Make, n8n o tu propio servidor cada vez que ocurra un evento.')} </p>
        </div>

        {createdWhSecret && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1">
            <div className="font-bold text-amber-700 dark:text-amber-300">
               {t('Secreto de firma HMAC (`X-360Partes-Signature`):')} </div>
            <code className="block p-2 rounded-lg bg-white dark:bg-slate-900 font-mono text-[11px] break-all">
              {createdWhSecret}
            </code>
          </div>
        )}

        <form onSubmit={handleCreateWebhook} className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              required
              value={whName}
              onChange={(e) => setWhName(e.target.value)}
              placeholder={t('Nombre (ej. Bot WhatsApp n8n)')}
              className="sm:col-span-4 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <input
              required
              type="url"
              value={whUrl}
              onChange={(e) => setWhUrl(e.target.value)}
              placeholder="https://hook.tu-servidor.com/360partes"
              className="sm:col-span-6 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
            />
            <button type="submit" className="sm:col-span-2 btn-primary text-xs py-2">
               {t('+ Crear')} </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {catalog.events.map((ev) => {
              const checked = whEvents.includes(ev.key);
              return (
                <label key={ev.key} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setWhEvents((prev) =>
                        e.target.checked ? [...prev, ev.key] : prev.filter((x) => x !== ev.key)
                      )
                    }
                  />
                  <span>{ev.label}</span>
                </label>
              );
            })}
          </div>
        </form>

        <div className="space-y-2">
          {webhooks.map((w) => (
            <div key={w.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>{w.name}</span>
                  {w.last_status_code != null && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${w.last_status_code >= 200 && w.last_status_code < 300 ? 'bg-emerald-500/15 text-emerald-600' : 'bg-rose-500/15 text-rose-500'}`}>
                      HTTP {w.last_status_code}
                    </span>
                  )}
                </div>
                <div className="text-[11px] font-mono text-slate-500 truncate">{w.url}</div>
                <div className="text-[10.5px] text-slate-400">{t('Eventos: {{v0}}', { v0: (w.events || []).join(', ') })}</div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const { data } = await apiClient.post(`/integrations/webhooks/${w.id}/test`);
                      toast.success(data.message);
                      loadAll();
                    } catch (err: any) {
                      toast.error(err?.response?.data?.detail || t('Error enviando prueba.'));
                    }
                  }}
                  className="btn-secondary text-xs py-1 px-2.5"
                >
                  <Send size={12} />  {t('Probar')} </button>
                <button
                  type="button"
                  onClick={async () => {
                    await apiClient.delete(`/integrations/webhooks/${w.id}`);
                    toast.success(t('Webhook eliminado.'));
                    loadAll();
                  }}
                  className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
