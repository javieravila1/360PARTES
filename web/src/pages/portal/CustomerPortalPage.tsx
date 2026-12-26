import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  ClipboardList,
  CreditCard,
  Download,
  FileCode2,
  Gift,
  KeyRound,
  LogOut,
  Mail,
  Receipt,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../../api/client';
import { formatMoney } from '../../utils/formatting';
import { useI18nStore } from '../../i18n/translations';
import { ProcessStepper } from '../../components/ProcessStepper';

const PORTAL_TOKEN_KEY = '360partes_b2b_portal_token';

export default function CustomerPortalPage() {
  const { slug: routeSlug } = useParams<{ slug?: string }>();
  const lang = useI18nStore((s) => s.lang);
  const toggleLang = useI18nStore((s) => s.toggleLang);
  const t = useI18nStore((s) => s.t);

  const [portalBranding, setPortalBranding] = useState<any>(null);
  const [portalDisabledMsg, setPortalDisabledMsg] = useState<string | null>(null);
  const [token, setToken] = useState<string>(() => sessionStorage.getItem(PORTAL_TOKEN_KEY) || '');
  const [account, setAccount] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // OTP Login state
  const [step, setStep] = useState<'identifier' | 'pin'>('identifier');
  const [identifier, setIdentifier] = useState('');
  const [pin, setPin] = useState('');
  const [maskedEmail, setMaskedEmail] = useState('');

  // Dashboard tabs
  const [tab, setTab] = useState<'invoices' | 'orders' | 'debts'>('invoices');
  const [payingDebtId, setPayingDebtId] = useState<string | null>(null);

  useEffect(() => {
    const qs = routeSlug ? `?slug=${encodeURIComponent(routeSlug)}` : '';
    apiClient
      .get(`/portal/info${qs}`)
      .then((res) => {
        setPortalDisabledMsg(null);
        setPortalBranding(res.data?.branding || null);
        if (res.data?.branding?.brand_name) {
          document.title = `${res.data.branding.brand_name} · ${t('portal.title', 'Portal B2B')}`;
        }
      })
      .catch((err) => {
        if (err?.response?.status === 403) {
          setPortalDisabledMsg(
            err?.response?.data?.detail ||
              t('El Portal de Clientes B2B no está habilitado para este negocio.')
          );
        }
      });
  }, [routeSlug, t]);

  const loadAccount = async (tok: string) => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/portal/me', {
        headers: { Authorization: `Bearer ${tok}` },
      });
      setAccount(data);
    } catch {
      sessionStorage.removeItem(PORTAL_TOKEN_KEY);
      setToken('');
      setAccount(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadAccount(token);
  }, [token]);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    setLoading(true);
    try {
      const { data } = await apiClient.post('/portal/request-otp', {
        slug: routeSlug || undefined,
        identifier: identifier.trim(),
      });
      setMaskedEmail(data.masked_email || '');
      setStep('pin');
      toast.success(data.message || t('Código enviado a tu correo.'));
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo enviar el código.'));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim().length !== 6) {
      toast.warning(t('Ingresa el código de 6 dígitos.'));
      return;
    }
    setLoading(true);
    try {
      const { data } = await apiClient.post('/portal/verify-otp', {
        slug: routeSlug || undefined,
        identifier: identifier.trim(),
        pin: pin.trim(),
      });
      sessionStorage.setItem(PORTAL_TOKEN_KEY, data.access_token);
      setToken(data.access_token);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('Código inválido o expirado.'));
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadXml = async (saleId: string, fullNumber: string) => {
    try {
      const res = await apiClient.get(`/portal/invoices/${saleId}/xml`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob',
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${fullNumber || 'factura'}.xml`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error(t('No se pudo descargar el XML DIAN.'));
    }
  };

  const handlePayDebtOnline = async (debtId: string) => {
    setPayingDebtId(debtId);
    try {
      const { data } = await apiClient.post(
        `/portal/debts/${debtId}/pay-link`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (data?.checkout_path) {
        window.location.href = data.checkout_path;
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo iniciar el pago en línea.'));
    } finally {
      setPayingDebtId(null);
    }
  };

  const brand = account?.branding || portalBranding;
  const primary = brand?.primary_color || '#0F4C81';
  const brandName = brand?.brand_name || '360PARTES';

  if (portalDisabledMsg) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg p-7 text-center space-y-3">
          <ShieldCheck className="w-10 h-10 mx-auto text-amber-500" />
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">{t('Portal B2B no habilitado')}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{portalDisabledMsg}</p>
        </div>
      </div>
    );
  }

  if (!token || !account) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-lg p-6 sm:p-8 space-y-5">
          <ProcessStepper
            compact
            currentStep={step === 'identifier' ? 0 : 1}
            steps={[
              { id: 'id', title: t('Identificación') },
              { id: 'otp', title: t('Código OTP') },
              { id: 'portal', title: t('Mi Cuenta') },
            ]}
          />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {brand?.logo_url ? (
                <img src={brand.logo_url} alt={brandName} className="h-10 w-10 rounded-xl object-contain" />
              ) : (
                <div
                  className="h-10 w-10 rounded-xl text-white font-extrabold flex items-center justify-center text-sm"
                  style={{ backgroundColor: primary }}
                >
                  {brandName.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: primary }}>
                  {brandName}
                </div>
                <h1 className="text-lg font-bold text-slate-900 dark:text-white">
                  {t('portal.title', 'Portal de Clientes B2B')}
                </h1>
              </div>
            </div>
            <button
              type="button"
              onClick={toggleLang}
              className="px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
            >
              {lang.toUpperCase()}
            </button>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            {t(
              'portal.subtitle',
              'Consulta tus facturas, XML DIAN, puntos acumulados, estado de órdenes y paga tus saldos en línea.'
            )}
          </p>

          {step === 'identifier' ? (
            <form onSubmit={handleRequestOtp} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {lang === 'en' ? t('Email or Tax ID / Document') : t('Correo electrónico o Documento / NIT')}
                </label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={t('cliente@empresa.com o 900123456')}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm outline-none focus:border-sky-500"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                style={{ backgroundColor: primary }}
                className="w-full py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {loading ? '...' : t('portal.request_pin', 'Enviar código de acceso')}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-3.5">
              <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/20 text-xs text-sky-700 dark:text-sky-300">
                {lang === 'en'
                  ? t('Enter the 6-digit code sent to {{v0}}.', { v0: maskedEmail || 'your registered email' })
                  : t('Ingresa el código de 6 dígitos enviado a {{v0}}.', { v0: maskedEmail || 'tu correo registrado' })}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                   {t('PIN (6 dígitos)')} </label>
                <div className="relative">
                  <KeyRound size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    inputMode="numeric"
                    maxLength={6}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-center font-mono text-lg tracking-[0.4em]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                style={{ backgroundColor: primary }}
                className="w-full py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                {loading ? '...' : t('portal.verify_pin', 'Ingresar a mi cuenta')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep('identifier');
                  setPin('');
                }}
                className="w-full text-xs text-slate-500 hover:underline cursor-pointer"
              >
                {lang === 'en' ? t('Use another email / ID') : t('Usar otro correo o documento')}
              </button>
            </form>
          )}

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck size={13} className="text-emerald-500" />
            <span>{t('Acceso verificado por código único · 360PARTES')}</span>
          </div>
        </div>
      </div>
    );
  }

  const totalDebt = (account.debts || []).reduce((acc: number, d: any) => acc + Number(d.balance || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {brand?.logo_url && <img src={brand.logo_url} alt="" className="h-8 w-8 rounded-lg object-contain" />}
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">{t('{{v0}} · Portal B2B', { v0: brandName })}</div>
              <div className="text-[11px] text-slate-500 truncate">{account.customer.name}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
            >
              {lang.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={() => {
                sessionStorage.removeItem(PORTAL_TOKEN_KEY);
                setToken('');
                setAccount(null);
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <LogOut size={13} /> {t('portal.logout', 'Salir')}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* KPIs del cliente */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-violet-500/15 text-violet-600 flex items-center justify-center">
              <Gift size={20} />
            </div>
            <div>
              <div className="text-xs text-slate-500">{lang === 'en' ? t('Loyalty Points') : t('Puntos acumulados')}</div>
              <div className="text-xl font-extrabold font-mono-num">{t('{{v0}} pts', { v0: account.customer.loyalty_points })}</div>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-600 flex items-center justify-center">
              <Receipt size={20} />
            </div>
            <div>
              <div className="text-xs text-slate-500">{lang === 'en' ? t('Invoices') : t('Facturas registradas')}</div>
              <div className="text-xl font-extrabold font-mono-num">{(account.invoices || []).length}</div>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center">
              <Wallet size={20} />
            </div>
            <div>
              <div className="text-xs text-slate-500">{lang === 'en' ? t('Pending Balance') : t('Saldo pendiente')}</div>
              <div className="text-xl font-extrabold font-mono-num text-amber-600">
                {formatMoney(totalDebt, account.settings)}
              </div>
            </div>
          </div>
        </div>

        {/* Pestañas */}
        <div className="flex flex-wrap gap-2">
          {([
            ['invoices', lang === 'en' ? 'Invoices & XML' : 'Facturas y XML DIAN', Receipt],
            ['orders', lang === 'en' ? 'Quotes & Orders' : 'Órdenes y Cotizaciones', ClipboardList],
            ['debts', lang === 'en' ? 'Balances to Pay' : 'Saldos por Pagar', CreditCard],
          ] as const).map(([k, lbl, Icon]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              style={tab === k ? { backgroundColor: primary } : undefined}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border cursor-pointer ${
                tab === k
                  ? 'text-white border-transparent'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <Icon size={14} /> {lbl}
            </button>
          ))}
        </div>

        {/* Contenido Facturas */}
        {tab === 'invoices' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase">
                  <th className="px-4 py-3">{t('Factura')}</th>
                  <th className="px-4 py-3">{t('Fecha')}</th>
                  <th className="px-4 py-3">{t('Pago')}</th>
                  <th className="px-4 py-3">{t('Total')}</th>
                  <th className="px-4 py-3 text-right">{t('DIAN / XML')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                {(account.invoices || []).length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-400">{t('Sin facturas registradas.')}</td></tr>
                ) : (
                  account.invoices.map((inv: any) => (
                    <tr key={inv.id}>
                      <td className="px-4 py-3 font-mono font-bold">{inv.fiscal?.full_number || inv.invoice_number}</td>
                      <td className="px-4 py-3 text-slate-500">{String(inv.date || '').slice(0, 10)}</td>
                      <td className="px-4 py-3">{inv.payment_method}</td>
                      <td className="px-4 py-3 font-mono-num font-bold">{formatMoney(inv.total, account.settings)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {inv.fiscal?.has_xml && (
                            <button
                              type="button"
                              onClick={() => handleDownloadXml(inv.id, inv.fiscal.full_number)}
                              className="px-2.5 py-1 rounded-lg bg-sky-500/12 text-sky-600 font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <FileCode2 size={13} />  {t('XML DIAN')} </button>
                          )}
                          {inv.fiscal?.pdf_url && (
                            <a
                              href={inv.fiscal.pdf_url}
                              target="_blank"
                              rel="noreferrer"
                              className="px-2.5 py-1 rounded-lg bg-emerald-500/12 text-emerald-600 font-semibold inline-flex items-center gap-1"
                            >
                              <Download size={13} /> PDF
                            </a>
                          )}
                          {!inv.fiscal && <span className="text-slate-400">POS</span>}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Contenido Órdenes y Cotizaciones */}
        {tab === 'orders' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {(account.orders || []).length === 0 ? (
              <div className="md:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-slate-400">
                 {t('No tienes órdenes o cotizaciones activas.')} </div>
            ) : (
              account.orders.map((o: any) => (
                <div key={o.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-extrabold text-sky-600">{o.doc_number}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300 font-bold">
                      {o.status}
                    </span>
                  </div>
                  <div className="text-slate-500">{o.notes || o.doc_type}</div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-slate-800">
                    <span className="text-slate-400">{String(o.created_at || '').slice(0, 10)}</span>
                    <span className="font-mono-num font-bold text-sm">{formatMoney(o.total, account.settings)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Contenido Saldos / Cartera */}
        {tab === 'debts' && (
          <div className="space-y-3">
            {(account.debts || []).length === 0 ? (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-xs text-emerald-600 font-semibold">
                 {t('¡Estás al día! No tienes saldos pendientes.')} </div>
            ) : (
              account.debts.map((d: any) => (
                <div key={d.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-sm">{d.concept}</div>
                    <div className="text-slate-500 mt-0.5">
                       {t('Vence:')} {d.due_date || t('Sin fecha')}  {t('· Abonado:')} {formatMoney(d.paid_amount, account.settings)}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-[10.5px] text-slate-500">{t('Saldo pendiente')}</div>
                      <div className="text-base font-extrabold font-mono-num text-amber-600">
                        {formatMoney(d.balance, account.settings)}
                      </div>
                    </div>
                    {account.can_pay_online && (
                      <button
                        type="button"
                        disabled={payingDebtId === d.id}
                        onClick={() => handlePayDebtOnline(d.id)}
                        style={{ backgroundColor: primary }}
                        className="px-4 py-2 rounded-xl text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <CreditCard size={14} /> {payingDebtId === d.id ? '...' : t('Pagar Online')}
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
