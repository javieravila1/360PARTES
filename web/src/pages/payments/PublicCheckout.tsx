import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Clock, CreditCard, ExternalLink, Lock, ShieldCheck, XCircle } from 'lucide-react';
import apiClient from '../../api/client';
import QrCodeCanvas from '../../components/QrCodeCanvas';
import { formatMoney } from '../../utils/formatting';
import { useTranslation } from 'react-i18next';

export default function PublicCheckout() {
  const { t } = useTranslation();
  const { code } = useParams<{ code: string }>();
  const [data, setData] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!code) return;
    try {
      const res = await apiClient.get(`/payments/public/${encodeURIComponent(code)}`);
      setData(res.data);
      setError(null);
      if (res.data?.branding?.brand_name) {
        document.title = `Pago Seguro · ${res.data.branding.brand_name}`;
      }
    } catch (e: any) {
      setError(e?.response?.data?.detail || 'Enlace de pago no encontrado o vencido.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, [code]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-200 flex items-center justify-center text-sm">
         {t('Cargando pasarela de pago segura...')} </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-200 flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-3xl bg-slate-900 border border-slate-800 p-8 text-center space-y-3">
          <XCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h1 className="text-lg font-bold">{t('Enlace no disponible')}</h1>
          <p className="text-sm text-slate-400">{error}</p>
        </div>
      </div>
    );
  }

  const brand = data.branding || {};
  const primary = brand.primary_color || '#0284c7';
  const isPaid = data.status === 'PAID';
  const isActive = data.status === 'ACTIVE';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="max-w-lg w-full rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl overflow-hidden">
        {/* Cabecera White-Label */}
        <div
          className="p-6 text-white flex items-center justify-between gap-4"
          style={{ background: `linear-gradient(135deg, ${primary}, #0f172a)` }}
        >
          <div className="flex items-center gap-3">
            {brand.logo_url ? (
              <img
                src={brand.logo_url}
                alt={brand.brand_name}
                className="w-12 h-12 rounded-2xl object-contain bg-white/95 p-1.5 shadow"
              />
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center font-black text-lg">
                {(brand.brand_name || 'P').slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="text-lg font-bold leading-tight">{brand.brand_name || data.business?.name}</h1>
              <p className="text-xs text-white/80">{brand.brand_subtitle || data.business?.name}</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-mono font-semibold">
            {data.code}
          </span>
        </div>

        <div className="p-6 space-y-5">
          {/* Estado */}
          {isPaid ? (
            <div className="rounded-2xl bg-emerald-950/60 border border-emerald-700/60 p-4 flex items-center gap-3">
              <CheckCircle2 className="w-7 h-7 text-emerald-400 shrink-0" />
              <div>
                <p className="font-bold text-emerald-300 text-sm">{t('¡Pago aprobado y registrado!')}</p>
                <p className="text-xs text-emerald-200/80">
                  {t('Tu comprobante quedó registrado automáticamente en {{v0}}.', { v0: data.business?.name })}</p>
              </div>
            </div>
          ) : !isActive ? (
            <div className="rounded-2xl bg-amber-950/50 border border-amber-700/60 p-4 flex items-center gap-3">
              <Clock className="w-6 h-6 text-amber-400 shrink-0" />
              <div className="text-xs">
                <p className="font-bold text-amber-300">{t('Estado: {{v0}}', { v0: data.status })}</p>
                <p className="text-amber-200/80">{t('Este enlace ya no se encuentra activo para pagos.')}</p>
              </div>
            </div>
          ) : null}

          {/* Resumen */}
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-white">{data.title}</h2>
                {data.description && <p className="text-xs text-slate-400">{data.description}</p>}
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">{t('Total a pagar')}</p>
                <p className="text-2xl font-black text-sky-400">
                  {formatMoney(data.total, undefined, data.currency)}
                </p>
              </div>
            </div>

            {Array.isArray(data.items) && data.items.length > 0 && (
              <div className="rounded-2xl bg-slate-950/60 border border-slate-800 p-3.5 space-y-2 text-xs">
                {data.items.map((it: any, idx: number) => (
                  <div key={idx} className="flex justify-between gap-2">
                    <span className="text-slate-300">
                      {it.quantity} × {it.name}
                    </span>
                    <span className="font-semibold text-white">
                      {formatMoney(Number(it.quantity) * Number(it.unit_price), undefined, data.currency)}
                    </span>
                  </div>
                ))}
                {Number(data.tax) > 0 && (
                  <div className="flex justify-between pt-2 border-t border-slate-800 text-slate-400">
                    <span>{t('Impuestos')}</span>
                    <span>{formatMoney(data.tax, undefined, data.currency)}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Acción de pago */}
          {isActive && (
            <div className="space-y-4">
              {data.provider !== 'MANUAL_QR' && data.provider_checkout_url ? (
                <a
                  href={data.provider_checkout_url}
                  className="w-full py-3.5 rounded-2xl text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition hover:brightness-110"
                  style={{ backgroundColor: primary }}
                >
                  <CreditCard className="w-4 h-4" />  {t('Pagar ahora con')} {data.provider}
                  <ExternalLink className="w-4 h-4" />
                </a>
              ) : (
                <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4 text-center space-y-3">
                  <p className="text-xs text-slate-300">
                    {data.manual_instructions ||
                      t('Escanea este código QR o transfiere usando la llave Bre-B / Nequi indicada:')}
                  </p>
                  {data.bre_b_key && (
                    <div className="inline-block px-4 py-1.5 rounded-xl bg-sky-950 border border-sky-700 font-mono text-sm font-bold text-sky-300">
                      {t('Llave: {{v0}}', { v0: data.bre_b_key })}</div>
                  )}
                  <div className="flex justify-center">
                    <QrCodeCanvas
                      value={data.qr_code_data || window.location.href}
                      size={210}
                      logoUrl={data.business?.logo || brand.logo_url || '/logo.png'}
                      brandName={brand.brand_name || data.business?.name || '360PARTES'}
                      primaryColor={primary}
                      accentColor={brand.accent_color || primary}
                      withLogo
                      qrStyle="rounded"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {(data.enabled_methods || []).map((m: string) => (
                  <span
                    key={m}
                    className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-semibold"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-emerald-500" />  {t('Conexión cifrada TLS')} </span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-500" /> {data.business?.tax_id || data.business?.name}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
