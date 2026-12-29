import { useEffect, useState } from 'react';
import {
  CreditCard,
  Link2,
  QrCode,
  Copy,
  CheckCircle2,
  XCircle,
  Send,
  Plus,
  RefreshCw,
  ShieldCheck,
  ExternalLink,
  Trash2,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { formatMoney } from '../../utils/formatting';
import { buildWhatsAppUrl, DEFAULT_MESSAGE_TEMPLATES, renderMessageTemplate } from '../../utils/messageTemplates';
import QrCodeCanvas from '../../components/QrCodeCanvas';
import ModuleQuickGuide from '../../components/ModuleQuickGuide';
import { useTranslation } from 'react-i18next';

type TabKey = 'links' | 'gateways' | 'transactions';

export default function PaymentLinksPage() {
  const { t } = useTranslation();
  const authUser = useAuthStore((s) => s.user);
  const settings = authUser?.tenant_config?.settings;
  const [tab, setTab] = useState<TabKey>('links');
  const [links, setLinks] = useState<any[]>([]);
  const [gateways, setGateways] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQrLink, setSelectedQrLink] = useState<any | null>(null);

  // Form crear link
  const [showCreateLink, setShowCreateLink] = useState(false);
  const [linkForm, setLinkForm] = useState({
    link_type: 'SALE_CART',
    title: '',
    description: '',
    provider: '',
    payer_name: '',
    payer_email: '',
    payer_phone: '',
    total_manual: '',
    expires_in_minutes: 60,
    product_id: '',
    quantity: 1,
  });

  // Form pasarela
  const [gwForm, setGwForm] = useState({
    provider: 'WOMPI',
    display_name: 'Wompi Colombia',
    environment: 'SANDBOX',
    public_key: '',
    secret_key: '',
    webhook_secret: '',
    integrity_secret: '',
    bre_b_key: '',
    instructions: '',
    is_default: true,
    enabled_methods: ['CARD', 'PSE', 'NEQUI', 'BANCOLOMBIA_QR', 'BRE_B'],
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [lRes, gRes, tRes, pRes] = await Promise.all([
        apiClient.get('/payments/links').catch(() => ({ data: [] })),
        apiClient.get('/payments/gateways').catch(() => ({ data: [] })),
        apiClient.get('/payments/transactions').catch(() => ({ data: [] })),
        apiClient.get('/products/').catch(() => ({ data: [] })),
      ]);
      setLinks(lRes.data || []);
      setGateways(gRes.data || []);
      setTransactions(tRes.data || []);
      setProducts(pRes.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenProd = products.find((p) => p.id === linkForm.product_id);
    const items = chosenProd
      ? [
          {
            product_id: chosenProd.id,
            name: chosenProd.name,
            quantity: Number(linkForm.quantity || 1),
            unit_price: Number(
              linkForm.link_type === 'SUPPLIER_PURCHASE' ? chosenProd.cost_price : chosenProd.selling_price
            ),
            unit_cost: Number(chosenProd.cost_price || 0),
          },
        ]
      : [];
    const total = linkForm.total_manual ? Number(linkForm.total_manual) : undefined;
    try {
      const { data } = await apiClient.post('/payments/links', {
        link_type: linkForm.link_type,
        title: linkForm.title || (chosenProd ? chosenProd.name : 'Pago en línea'),
        description: linkForm.description,
        provider: linkForm.provider || undefined,
        payer_name: linkForm.payer_name || undefined,
        payer_email: linkForm.payer_email || undefined,
        payer_phone: linkForm.payer_phone || undefined,
        items,
        total,
        expires_in_minutes: Number(linkForm.expires_in_minutes || 60),
        base_public_url: window.location.origin,
      });
      toast.success(t('Link de pago {{v0}} creado.', { v0: data.code }));
      setShowCreateLink(false);
      setSelectedQrLink(data);
      setLinkForm({
        link_type: 'SALE_CART',
        title: '',
        description: '',
        provider: '',
        payer_name: '',
        payer_email: '',
        payer_phone: '',
        total_manual: '',
        expires_in_minutes: 60,
        product_id: '',
        quantity: 1,
      });
      loadData();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo generar el link de pago.'));
    }
  };

  const handleConfirmManual = async (linkId: string) => {
    try {
      const { data } = await apiClient.post(`/payments/links/${linkId}/confirm-manual`, {
        payment_method_type: 'ONLINE_QR',
      });
      toast.success(
        data.fulfillment?.invoice_number
          ? t('Pago confirmado · Venta {{v0}} registrada automáticamente.', { v0: data.fulfillment.invoice_number })
          : data.fulfillment?.purchase_number
          ? t('Pago confirmado · Compra {{v0}} registrada automáticamente.', { v0: data.fulfillment.purchase_number })
          : t('Pago confirmado y conciliado.')
      );
      loadData();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('Error confirmando pago.'));
    }
  };

  const handleCancelLink = async (linkId: string) => {
    try {
      await apiClient.post(`/payments/links/${linkId}/cancel`);
      toast.info(t('Link cancelado y reservas liberadas.'));
      loadData();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo cancelar.'));
    }
  };

  const handleSaveGateway = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/payments/gateways', {
        provider: gwForm.provider,
        display_name: gwForm.display_name,
        environment: gwForm.environment,
        public_key: gwForm.public_key || undefined,
        secret_key: gwForm.secret_key || undefined,
        webhook_secret: gwForm.webhook_secret || undefined,
        integrity_secret: gwForm.integrity_secret || undefined,
        enabled_methods: gwForm.enabled_methods,
        extra_config: {
          bre_b_key: gwForm.bre_b_key || undefined,
          instructions: gwForm.instructions || undefined,
        },
        is_default: gwForm.is_default,
        is_active: true,
      });
      toast.success(t('Pasarela {{v0}} guardada con credenciales cifradas.', { v0: gwForm.provider }));
      setGwForm({ ...gwForm, secret_key: '', webhook_secret: '', integrity_secret: '' });
      loadData();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('Error guardando pasarela.'));
    }
  };

  const handleTestGateway = async (id: string) => {
    try {
      const { data } = await apiClient.post(`/payments/gateways/${id}/test`);
      if (data.ok) {
        toast.success(data.message);
        if (Array.isArray(data.warnings) && data.warnings.length > 0) {
          toast.warning(t('Pendiente para producción: {{v0}}', { v0: data.warnings.join(' · ') }));
        }
      } else {
        toast.warning(data.message);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('Error probando conexión con la pasarela.'));
    }
  };

  const copyLink = (code: string) => {
    const url = `${window.location.origin}/pay/${code}`;
    navigator.clipboard?.writeText(url);
    toast.success(t('Enlace de pago copiado al portapapeles.'));
  };

  const shareWhatsapp = (lk: any) => {
    const url = `${window.location.origin}/pay/${lk.code}`;
    const tpl =
      settings?.notifications?.message_templates?.whatsapp_payment_link ||
      DEFAULT_MESSAGE_TEMPLATES.whatsapp_payment_link;
    const msg = renderMessageTemplate(tpl, {
      cliente: lk.payer_name || 'Cliente',
      empresa: authUser?.tenant_config?.branding?.brand_name || '360PARTES',
      total: formatMoney(lk.total, settings, lk.currency),
      link_pago: url,
    });
    window.open(buildWhatsAppUrl(lk.payer_phone, msg), '_blank');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-sky-500" />  {t('Pagos en Línea y Pasarelas Omnicanales')} </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
             {t('Genera links y QR (Wompi · PSE · Nequi · Bre-B · Mercado Pago · Stripe) con registro automático de ventas y compras.')} </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowCreateLink(true)}
            className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow"
          >
            <Plus className="w-4 h-4" />  {t('Nuevo Link / QR de Pago')} </button>
        </div>
      </div>

      <ModuleQuickGuide
        moduleKey="payment_links"
        title="¿Cómo cobrar por WhatsApp y código QR en 3 pasos?"
        subtitle="Crea un enlace de pago o QR, envíalo al cliente y deja que la venta se registre sola al aprobarse."
        firstVisitTitle="¡Bienvenido a Pagos Online y Links QR!"
        firstVisitMessage="Ya no necesitas esperar capturas de pantalla: aquí generas un link o código QR para cobrar con tarjeta, PSE, Nequi o Bancolombia, y cuando el cliente paga, el sistema confirma automáticamente."
        aiPrompt="Explícame en 3 pasos simples cómo configurar mi pasarela de pagos y generar mi primer link o QR de cobro por WhatsApp."
        steps={[
          {
            title: 'Conecta tu pasarela',
            detail: 'En la pestaña "Pasarelas", activa Wompi, Mercado Pago, Stripe o tu llave Bre-B.',
          },
          {
            title: 'Crea un Link o QR',
            detail: 'Pulsa "+ Nuevo Link / QR de Pago", escribe el valor o selecciona el producto y guárdalo.',
          },
          {
            title: 'Compártelo por WhatsApp',
            detail: 'Copia el enlace o muestra el QR en mostrador; las transacciones aprobadas aparecen automáticamente.',
          },
        ]}
      />

      {/* Sub-tabs */}
      <div className="flex gap-2">
        {(
          [
            ['links', `${t('Links y QR')} (${links.length})`, Link2],
            ['gateways', `${t('Pasarelas')} (${gateways.length})`, ShieldCheck],
            ['transactions', `${t('Transacciones')} (${transactions.length})`, CreditCard],
          ] as const
        ).map(([k, label, Icon]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
              tab === k
                ? 'bg-sky-600 text-white shadow'
                : 'bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {/* TAB 1: LINKS */}
      {tab === 'links' && (
        <div className="floating-container overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-500">{t('Cargando enlaces...')}</div>
          ) : links.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
               {t('Aún no has generado links de pago en esta sede. Haz clic en')} <strong>{t('Nuevo Link / QR de Pago')}</strong>.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-3 text-left">{t('Código / Concepto')}</th>
                    <th className="px-4 py-3 text-left">{t('Tipo')}</th>
                    <th className="px-4 py-3 text-left">{t('Pasarela')}</th>
                    <th className="px-4 py-3 text-right">{t('Monto')}</th>
                    <th className="px-4 py-3 text-center">{t('Estado')}</th>
                    <th className="px-4 py-3 text-right">{t('Acciones')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {links.map((lk) => (
                    <tr key={lk.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3">
                        <div className="font-mono font-bold text-slate-900 dark:text-white">{lk.code}</div>
                        <div className="text-slate-500">{lk.title}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold">
                          {lk.link_type === 'SUPPLIER_PURCHASE'
                            ? t('Compra Proveedor')
                            : lk.link_type === 'CUSTOMER_DEBT'
                            ? t('Cobro Cartera')
                            : t('Venta Online')}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium">{lk.provider}</td>
                      <td className="px-4 py-3 text-right font-bold">
                        {formatMoney(lk.total, settings, lk.currency)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            lk.status === 'PAID'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                              : lk.status === 'ACTIVE'
                              ? 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300'
                              : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {lk.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedQrLink(lk)}
                            title={t('Ver QR')}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => copyLink(lk.code)}
                            title={t('Copiar enlace')}
                            className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => shareWhatsapp(lk)}
                            title={t('Enviar por WhatsApp')}
                            className="p-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                          {lk.status === 'ACTIVE' && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleConfirmManual(lk.id)}
                                title={t('Confirmar pago recibido (registra Venta/Compra automáticamente)')}
                                className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold flex items-center gap-1"
                              >
                                <CheckCircle2 className="w-3 h-3" />  {t('Aprobar')} </button>
                              <button
                                type="button"
                                onClick={() => handleCancelLink(lk.id)}
                                title={t('Cancelar link')}
                                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PASARELAS */}
      {tab === 'gateways' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
          <form onSubmit={handleSaveGateway} className="floating-container p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
               {t('Conectar Pasarela Omnicanal')} </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-500 mb-1">{t('Proveedor')}</label>
                <select
                  value={gwForm.provider}
                  onChange={(e) => {
                    const p = e.target.value;
                    setGwForm({
                      ...gwForm,
                      provider: p,
                      display_name:
                        p === 'WOMPI'
                          ? 'Wompi Colombia (PSE/Nequi/QR/Bre-B)'
                          : p === 'MERCADOPAGO'
                          ? 'Mercado Pago Checkout Pro'
                          : p === 'STRIPE'
                          ? 'Stripe Global'
                          : 'QR Directo / Bre-B / Nequi',
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <option value="WOMPI">{t('Wompi (Colombia · PSE, Nequi, QR, Bre-B, Tarjetas)')}</option>
                  <option value="MERCADOPAGO">{t('Mercado Pago (LATAM)')}</option>
                  <option value="STRIPE">{t('Stripe (Global · Tarjetas / Apple Pay)')}</option>
                  <option value="MANUAL_QR">{t('QR Directo / Bre-B / Transferencia')}</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">{t('Ambiente')}</label>
                <select
                  value={gwForm.environment}
                  onChange={(e) => setGwForm({ ...gwForm, environment: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <option value="SANDBOX">{t('Sandbox (Pruebas)')}</option>
                  <option value="PRODUCTION">{t('Producción (Real)')}</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">{t('Nombre visible')}</label>
              <input
                required
                value={gwForm.display_name}
                onChange={(e) => setGwForm({ ...gwForm, display_name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>

            {gwForm.provider !== 'MANUAL_QR' ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 mb-1">{t('Public Key')}</label>
                    <input
                      value={gwForm.public_key}
                      onChange={(e) => setGwForm({ ...gwForm, public_key: e.target.value })}
                      placeholder={t('pub_test_... / pk_...')}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">{t('Secret Key / Access Token')}</label>
                    <input
                      type="password"
                      value={gwForm.secret_key}
                      onChange={(e) => setGwForm({ ...gwForm, secret_key: e.target.value })}
                      placeholder={t('prv_... / APP_USR-...')}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 mb-1">{t('Webhook / Events Secret')}</label>
                    <input
                      type="password"
                      value={gwForm.webhook_secret}
                      onChange={(e) => setGwForm({ ...gwForm, webhook_secret: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  {gwForm.provider === 'WOMPI' && (
                    <div>
                      <label className="block text-slate-500 mb-1">{t('Integrity Secret (Wompi)')}</label>
                      <input
                        type="password"
                        value={gwForm.integrity_secret}
                        onChange={(e) => setGwForm({ ...gwForm, integrity_secret: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="space-y-2">
                <div>
                  <label className="block text-slate-500 mb-1">{t('Llave Bre-B / Nequi / Cuenta')}</label>
                  <input
                    value={gwForm.bre_b_key}
                    onChange={(e) => setGwForm({ ...gwForm, bre_b_key: e.target.value })}
                    placeholder={t('@minegocio o 3001234567')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">{t('Instrucciones para el cliente')}</label>
                  <textarea
                    rows={2}
                    value={gwForm.instructions}
                    onChange={(e) => setGwForm({ ...gwForm, instructions: e.target.value })}
                    placeholder={t('Escanea el QR o transfiere a la llave Bre-B y envía el comprobante.')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
              </div>
            )}

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={gwForm.is_default}
                onChange={(e) => setGwForm({ ...gwForm, is_default: e.target.checked })}
              />
               {t('Usar como pasarela predeterminada')} </label>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold"
            >
               {t('Guardar Pasarela (Cifrado Fernet)')} </button>
          </form>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('Pasarelas Activas')}</h3>
            {gateways.length === 0 ? (
              <div className="floating-container p-6 text-center text-slate-500">
                 {t('No hay pasarelas configuradas. Puedes crear links en modo QR Directo o conectar Wompi/Mercado Pago/Stripe.')} </div>
            ) : (
              gateways.map((g) => (
                <div key={g.id} className="floating-container p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 dark:text-white">{g.display_name}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300">
                          {g.provider} · {g.environment}
                        </span>
                        {g.is_default && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                             {t('Principal')} </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-[11px] text-slate-500 font-mono break-all">
                          {t('Webhook: {{v0}} {{v1}}', { v0: window.location.origin, v1: g.webhook_url })}</p>
                        <button
                          type="button"
                          onClick={() => {
                            const fullWebhook = `${window.location.origin}${g.webhook_url}`;
                            navigator.clipboard?.writeText(fullWebhook);
                            toast.success(t('URL de Webhook copiada'));
                          }}
                          className="text-[10.5px] font-semibold text-sky-600 dark:text-sky-400 hover:underline shrink-0 cursor-pointer"
                        >
                           {t('Copiar')} </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleTestGateway(g.id)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px]"
                      >
                         {t('Probar')} </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await apiClient.delete(`/payments/gateways/${g.id}`);
                          toast.info(t('Pasarela eliminada'));
                          loadData();
                        }}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: TRANSACCIONES */}
      {tab === 'transactions' && (
        <div className="floating-container overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase text-[10px]">
                <tr>
                  <th className="px-4 py-3 text-left">{t('Referencia TX')}</th>
                  <th className="px-4 py-3 text-left">{t('Pasarela / Método')}</th>
                  <th className="px-4 py-3 text-left">{t('Flujo')}</th>
                  <th className="px-4 py-3 text-right">{t('Monto')}</th>
                  <th className="px-4 py-3 text-center">{t('Estado')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {transactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                       {t('Aún no hay transacciones omnicanales registradas.')} </td>
                  </tr>
                ) : (
                  transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="px-4 py-3 font-mono">{tx.provider_tx_id || tx.id.slice(0, 8)}</td>
                      <td className="px-4 py-3">
                        {tx.provider} · {tx.payment_method_type || 'WEB'}
                      </td>
                      <td className="px-4 py-3">{tx.direction}</td>
                      <td className="px-4 py-3 text-right font-bold">
                        {formatMoney(tx.amount, settings, tx.currency)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL CREAR LINK */}
      {showCreateLink && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateLink}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 space-y-4 text-xs shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('Crear Link / QR de Pago')}</h3>
              <button type="button" onClick={() => setShowCreateLink(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-500 mb-1">{t('Tipo de operación')}</label>
                <select
                  value={linkForm.link_type}
                  onChange={(e) => setLinkForm({ ...linkForm, link_type: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="SALE_CART">{t('Venta de productos (crea Venta automática)')}</option>
                  <option value="CUSTOMER_DEBT">{t('Cobro de cartera / deuda')}</option>
                  <option value="SUPPLIER_PURCHASE">{t('Pago a proveedor (crea Compra automática)')}</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">{t('Pasarela')}</label>
                <select
                  value={linkForm.provider}
                  onChange={(e) => setLinkForm({ ...linkForm, provider: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="">{t('Predeterminada')}</option>
                  <option value="WOMPI">Wompi</option>
                  <option value="MERCADOPAGO">Mercado Pago</option>
                  <option value="STRIPE">Stripe</option>
                  <option value="MANUAL_QR">{t('QR Directo / Bre-B')}</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">{t('Producto del catálogo (opcional)')}</label>
              <div className="flex gap-2">
                <select
                  value={linkForm.product_id}
                  onChange={(e) => {
                    const p = products.find((x) => x.id === e.target.value);
                    setLinkForm({
                      ...linkForm,
                      product_id: e.target.value,
                      title: p ? p.name : linkForm.title,
                    });
                  }}
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  <option value="">{t('-- Monto libre / Sin producto específico --')}</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {t('{{v0}} · {{v1}} (Stock: {{v2}})', { v0: p.name, v1: formatMoney(p.selling_price, settings), v2: p.current_stock })}</option>
                  ))}
                </select>
                {linkForm.product_id && (
                  <input
                    type="number"
                    min={1}
                    value={linkForm.quantity}
                    onChange={(e) => setLinkForm({ ...linkForm, quantity: Number(e.target.value) })}
                    className="w-20 px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                    placeholder={t('Cant.')}
                  />
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-500 mb-1">{t('Concepto / Título')}</label>
                <input
                  required
                  value={linkForm.title}
                  onChange={(e) => setLinkForm({ ...linkForm, title: e.target.value })}
                  placeholder={t('Ej. Pedido #450')}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">{t('Monto (si es libre)')}</label>
                <input
                  type="number"
                  value={linkForm.total_manual}
                  onChange={(e) => setLinkForm({ ...linkForm, total_manual: e.target.value })}
                  placeholder={linkForm.product_id ? t('Automático del producto') : 'Ej. 150000'}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                value={linkForm.payer_name}
                onChange={(e) => setLinkForm({ ...linkForm, payer_name: e.target.value })}
                placeholder={t('Nombre pagador')}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                value={linkForm.payer_phone}
                onChange={(e) => setLinkForm({ ...linkForm, payer_phone: e.target.value })}
                placeholder={t('WhatsApp (+57...)')}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
              <input
                type="email"
                value={linkForm.payer_email}
                onChange={(e) => setLinkForm({ ...linkForm, payer_email: e.target.value })}
                placeholder={t('Correo')}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateLink(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700"
              >
                 {t('Cancelar')} </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-sky-600 text-white font-semibold hover:bg-sky-700">
                 {t('Generar Link y QR')} </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL QR */}
      {selectedQrLink && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 text-center space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{selectedQrLink.title}</h3>
            <p className="text-2xl font-extrabold text-sky-600">
              {formatMoney(selectedQrLink.total, settings, selectedQrLink.currency)}
            </p>
            <div className="flex justify-center">
              <QrCodeCanvas
                value={`${window.location.origin}/pay/${selectedQrLink.code}`}
                size={220}
                downloadable
                downloadFilename={`qr-pago-${selectedQrLink.code}.png`}
              />
            </div>
            <p className="text-xs font-mono text-slate-500 break-all">
              {window.location.origin}/pay/{selectedQrLink.code}
            </p>
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => copyLink(selectedQrLink.code)}
                className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" />  {t('Copiar')} </button>
              <button
                type="button"
                onClick={() => shareWhatsapp(selectedQrLink)}
                className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" />  {t('WhatsApp')} </button>
              <a
                href={`/pay/${selectedQrLink.code}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-2 rounded-xl bg-sky-600 text-white text-xs font-semibold flex items-center gap-1"
              >
                <ExternalLink className="w-3.5 h-3.5" />  {t('Abrir')} </a>
            </div>
            <button
              type="button"
              onClick={() => setSelectedQrLink(null)}
              className="text-xs text-slate-400 hover:text-slate-600"
            >
               {t('Cerrar')} </button>
          </div>
        </div>
      )}
    </div>
  );
}
