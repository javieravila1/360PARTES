import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertTriangle, CreditCard, ExternalLink, MessageCircle, RefreshCw, ShieldCheck, X } from 'lucide-react';
import apiClient from '../api/client';
import { useAuthStore } from '../store/authStore';
import { useTranslation } from 'react-i18next';

interface PaymentChannels {
  wompi_url?: string;
  bre_b_key?: string;
  whatsapp?: string;
  bank_instructions?: string;
}

function RenewalModal({
  open,
  onClose,
  isLifetimeCore,
  amountCop,
  channels,
  brandName,
  userEmail,
}: {
  open: boolean;
  onClose: () => void;
  isLifetimeCore: boolean;
  amountCop: number;
  channels: PaymentChannels;
  brandName: string;
  userEmail?: string;
}) {
  const { t } = useTranslation();
  if (!open) return null;
  const waNum = (channels.whatsapp || '573103690094').replace(/\D/g, '') || '573103690094';
  const waText = encodeURIComponent(
    t('Hola, quiero renovar {{v0}} de 360PARTES para {{v1}}.', {
      v0: isLifetimeCore ? t('los módulos Add-on') : t('mi suscripción SaaS'),
      v1: brandName,
    }),
  );
  const waUrl = `https://wa.me/${waNum}?text=${waText}`;

  return (
    <div className="fixed inset-0 z-[90] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-sky-500" />
              {isLifetimeCore ? t('Renovar Módulos Add-on') : t('Renovar Suscripción 360PARTES')}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {amountCop > 0
                ? t('Valor mensual actual: ${{v0}} COP', { v0: amountCop.toLocaleString('es-CO') })
                : t('Elige tu método preferido para renovar tu servicio al instante.')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2.5 text-xs">
          {channels.wompi_url && (
            <div className="space-y-1.5">
              <a
                href={channels.wompi_url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold flex items-center justify-center gap-2 transition"
              >
                <CreditCard className="w-4 h-4" />  {t('Pagar en línea (Wompi / PSE / Nequi / Tarjeta)')} <ExternalLink className="w-3.5 h-3.5" />
              </a>
              {userEmail && (
                <p className="text-[11px] text-slate-500 text-center">
                   {t('Usa tu correo registrado')} <strong className="font-mono">{userEmail}</strong>  {t('en Wompi para activación automática al instante.')} </p>
              )}
            </div>
          )}

          {channels.bre_b_key && (
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
              <div className="text-[11px] font-semibold text-slate-500">{t('Llave Bre-B / Nequi / Transferencia')}</div>
              <div className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                {channels.bre_b_key}
              </div>
              {channels.bank_instructions && (
                <p className="text-[11px] text-slate-500">{channels.bank_instructions}</p>
              )}
            </div>
          )}

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center justify-center gap-2 transition"
          >
            <MessageCircle className="w-4 h-4" />  {t('Enviar comprobante / Renovar por WhatsApp')} </a>
        </div>

        <div className="text-[11px] text-slate-500 flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
          <span>{t('Tus datos siempre permanecen 100% seguros.')}</span>
          <Link to="/terminos" onClick={onClose} className="text-sky-600 dark:text-sky-400 font-semibold hover:underline">
             {t('Ver Términos')} </Link>
        </div>
      </div>
    </div>
  );
}

export default function SubscriptionBannerAndGate() {
  const { t } = useTranslation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userLoaded = useAuthStore((s) => s.userLoaded);
  const user = useAuthStore((s) => s.user);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const location = useLocation();

  const [dismissedBanner, setDismissedBanner] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [channels, setChannels] = useState<PaymentChannels>({});
  const [checking, setChecking] = useState(false);

  const billing = user?.tenant_config?.billing;
  const isSuperAdmin = Boolean(user?.is_superadmin);
  const needsWarning = Boolean(
    !isSuperAdmin &&
      billing &&
      (billing.is_lifetime_core ? billing.addons_warning : billing.core_warning),
  );
  const isSoftLocked = Boolean(
    !isSuperAdmin &&
      billing &&
      !billing.is_lifetime_core &&
      billing.core_locked,
  );

  useEffect(() => {
    if ((needsWarning || isSoftLocked || modalOpen) && isAuthenticated && userLoaded && !isSuperAdmin) {
      apiClient
        .get('/settings/billing-payment-info')
        .then((res) => {
          if (res.data?.payment_channels) setChannels(res.data.payment_channels);
        })
        .catch(() => {});
    }
  }, [needsWarning, isSoftLocked, modalOpen, isAuthenticated, userLoaded, isSuperAdmin]);

  if (!isAuthenticated || !userLoaded || !user || isSuperAdmin || !billing) return null;

  const isExemptPath =
    location.pathname.startsWith('/login') ||
    location.pathname.startsWith('/terminos') ||
    location.pathname.startsWith('/privacidad') ||
    location.pathname.startsWith('/pay/') ||
    location.pathname.startsWith('/my-system');

  const brandName = user.tenant_config?.branding?.brand_name || t('Mi Negocio');
  const amountCop = billing.is_lifetime_core
    ? billing.addons_monthly_price || 0
    : billing.plan_monthly_price || 0;

  // 1. Pantalla de bloqueo suave SOLO para cuentas SAAS_SUBSCRIPTION vencidas tras días de gracia
  if (isSoftLocked && !isExemptPath) {
    return (
      <>
        <div className="fixed inset-0 z-[85] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-5">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-7 sm:p-9 text-center space-y-5 shadow-2xl">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                 {t('Tu suscripción de 360PARTES requiere renovación')} </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                 {t('El período de vigencia y los días de gracia finalizaron.')} <strong>{t('Todos tus productos, clientes, facturas e historial siguen 100% intactos')}</strong>  {t('y se reactivarán al instante apenas confirmes tu renovación.')} </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="flex-1 py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />  {t('Renovar ahora')} </button>
              <button
                type="button"
                disabled={checking}
                onClick={async () => {
                  setChecking(true);
                  try {
                    await fetchMe();
                  } finally {
                    setChecking(false);
                  }
                }}
                className="py-3 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />  {t('Ya pagué')} </button>
            </div>
            <div className="flex items-center justify-center gap-4 text-xs text-slate-500 pt-2">
              <Link to="/my-system" className="hover:underline font-medium">
                 {t('Ver detalle de mi plan')} </Link>
              <span>·</span>
              <Link to="/terminos" className="hover:underline font-medium">
                 {t('Términos del servicio')} </Link>
            </div>
          </div>
        </div>
        <RenewalModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          isLifetimeCore={false}
          amountCop={amountCop}
          channels={channels}
          brandName={brandName}
          userEmail={user.email}
        />
      </>
    );
  }

  // 2. Banner de aviso 5 días antes / período de gracia (tanto para SaaS como para Add-ons de Licencia Perpetua)
  if (!needsWarning || dismissedBanner || isExemptPath) return null;

  const isAddonNotice = billing.is_lifetime_core;
  const status = isAddonNotice ? billing.addons_status : billing.core_status;
  const daysLeft = isAddonNotice ? billing.addons_days_remaining : billing.core_days_remaining;
  const graceLeft = isAddonNotice ? billing.addons_grace_days_left : billing.core_grace_days_left;

  const message =
    status === 'suspended' && isAddonNotice
      ? t('Tus módulos Add-on (DIAN/Factus, Pagos Online, Puente Contable) están pausados por renovación. Tu sistema base perpetuo sigue funcionando normalmente.')
      : status === 'grace'
        ? t('Período de gracia activo ({{v0}} días restantes) para renovar {{v1}}.', {
            v0: graceLeft,
            v1: isAddonNotice ? t('tus módulos Add-on') : t('tu suscripción SaaS'),
          })
        : t('{{v0}} en {{v1}} días. Renueva a tiempo para evitar interrupciones.', {
            v0: isAddonNotice ? t('Tus módulos Add-on vencen') : t('Tu suscripción SaaS vence'),
            v1: daysLeft,
          });

  return (
    <>
      <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[72] w-[min(94vw,760px)] rounded-2xl bg-amber-500/95 dark:bg-amber-950/95 text-slate-950 dark:text-amber-100 border border-amber-400/70 shadow-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs backdrop-blur-md">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {isAddonNotice ? (
            <ShieldCheck className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span className="font-semibold leading-snug">{message}</span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="px-3 py-1 rounded-lg bg-slate-950 text-white font-semibold hover:bg-slate-800 cursor-pointer"
          >
             {t('Renovar')} </button>
          <button
            type="button"
            onClick={() => setDismissedBanner(true)}
            className="p-1 rounded-lg hover:bg-black/10 cursor-pointer"
            title={t('Ocultar aviso temporalmente')}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <RenewalModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        isLifetimeCore={isAddonNotice}
        amountCop={amountCop}
        channels={channels}
        brandName={brandName}
      />
    </>
  );
}
