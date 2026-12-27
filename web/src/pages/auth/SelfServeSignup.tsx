import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  ExternalLink,
  FileText,
  Globe,
  Layers,
  Loader2,
  Mail,
  MessageCircle,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import apiClient from '../../api/client';
import PrivacyPolicyModal from '../../components/PrivacyPolicyModal';
import { ROOT_DOMAIN } from '../../utils/routes';
import { type TenantBranding } from '../../store/authStore';
import { resolveLoginDesign } from './Login';

interface PublicPlan {
  id: string;
  code: string;
  name: string;
  description: string;
  monthly_price: number;
  annual_price: number;
  currency: string;
  max_businesses: number | null;
  max_staff: number | null;
  max_products: number | null;
  ai_monthly_limit: number;
  payment_url: string | null;
  module_keys: string[];
  module_labels: string[];
}

interface PublicIndustry {
  key: string;
  label: string;
  primary_color: string;
  item_singular: string;
  item_plural: string;
  business_singular: string;
  business_plural: string;
}

interface SignupSuccessData {
  owner_id: string;
  email: string;
  brand_name: string;
  slug: string;
  access_url: string;
  plan_code: string;
  plan_name: string;
  billing_cycle: string;
  plan_status: string;
  plan_expires_at: string;
  payment_url: string | null;
  email_sent: boolean;
  support_whatsapp: string;
  message: string;
}

const SIGNUP_STEPS = [
  { id: 'plan', title: 'Plan' },
  { id: 'owner', title: 'Titular' },
  { id: 'business', title: 'Negocio' },
  { id: 'confirm', title: 'Activar' },
];

const COLOR_PRESETS = [
  { label: 'Azul Corporativo', hex: '#1D4ED8' },
  { label: 'Acero Industrial', hex: '#0F4C81' },
  { label: 'Esmeralda', hex: '#059669' },
  { label: 'Carmesí', hex: '#BE123C' },
  { label: 'Ámbar', hex: '#D97706' },
  { label: 'Índigo', hex: '#4338CA' },
];

function slugifyText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
}

function formatCop(amount: number, currency = 'COP'): string {
  if (!amount) return 'Gratis';
  try {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: currency || 'COP',
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `$${amount.toLocaleString('es-CO')} ${currency}`;
  }
}

export default function SelfServeSignup() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();

  const initialPlanParam = (searchParams.get('plan') || '').trim().toUpperCase();
  const initialBusinessParam = (searchParams.get('negocio') || '').trim();
  const initialCycleParam =
    (searchParams.get('ciclo') || '').trim().toUpperCase() === 'ANNUAL' ? 'ANNUAL' : 'MONTHLY';

  const [publicBrand, setPublicBrand] = useState<Partial<TenantBranding> | null>(null);
  const [step, setStep] = useState(0);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [plans, setPlans] = useState<PublicPlan[]>([]);
  const [industries, setIndustries] = useState<PublicIndustry[]>([]);
  const [trialDays, setTrialDays] = useState(14);
  const [supportWhatsapp, setSupportWhatsapp] = useState('573103690094');
  const [rootDomain, setRootDomain] = useState(ROOT_DOMAIN);

  // Estado del formulario paso a paso
  const [planCode, setPlanCode] = useState(initialPlanParam || 'PRO');
  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'ANNUAL'>(initialCycleParam);
  const [showWompiRef, setShowWompiRef] = useState(false);
  const [wompiReference, setWompiReference] = useState('');

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [currency, setCurrency] = useState('COP');

  const [brandName, setBrandName] = useState(initialBusinessParam);
  const [initialBusinessName, setInitialBusinessName] = useState(
    initialBusinessParam ? `${initialBusinessParam} · Sede Principal` : 'Sede Principal'
  );
  const [industryType, setIndustryType] = useState('REPUESTOS');
  const [city, setCity] = useState('');
  const [slug, setSlug] = useState(initialBusinessParam ? slugifyText(initialBusinessParam) : '');
  const [slugTouched, setSlugTouched] = useState(false);
  const [primaryColor, setPrimaryColor] = useState('#1D4ED8');

  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  const [slugState, setSlugState] = useState<{
    checking: boolean;
    available: boolean | null;
    reason?: string;
  }>({ checking: false, available: null });

  const [submitting, setSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<SignupSuccessData | null>(null);

  useEffect(() => {
    apiClient
      .get('/settings/public/branding')
      .then((res) => {
        if (res.data?.branding) setPublicBrand(res.data.branding);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    apiClient
      .get('/public/signup/plans')
      .then((res) => {
        if (!active || !res.data) return;
        const loadedPlans: PublicPlan[] = Array.isArray(res.data.plans) ? res.data.plans : [];
        setPlans(loadedPlans);
        setIndustries(Array.isArray(res.data.industries) ? res.data.industries : []);
        if (res.data.trial_days) setTrialDays(Number(res.data.trial_days));
        if (res.data.support_whatsapp) setSupportWhatsapp(String(res.data.support_whatsapp));
        if (res.data.root_domain) setRootDomain(String(res.data.root_domain));

        if (loadedPlans.length > 0) {
          const match = loadedPlans.find((p) => p.code.toUpperCase() === initialPlanParam);
          if (match) {
            setPlanCode(match.code);
          } else {
            const pro = loadedPlans.find((p) => p.code.toUpperCase() === 'PRO') || loadedPlans[0];
            setPlanCode(pro.code);
          }
        }
      })
      .catch(() => {
        toast.error(t('No pudimos cargar los planes disponibles. Intenta recargar la página.'));
      })
      .finally(() => {
        if (active) setLoadingCatalog(false);
      });
    return () => {
      active = false;
    };
  }, [initialPlanParam, t]);

  useEffect(() => {
    if (!slugTouched && brandName.trim()) {
      setSlug(slugifyText(brandName));
    }
  }, [brandName, slugTouched]);

  useEffect(() => {
    const clean = slugifyText(slug);
    if (!clean || clean.length < 3) {
      setSlugState({
        checking: false,
        available: clean.length === 0 ? null : false,
        reason: clean.length > 0 ? t('Mínimo 3 caracteres para el subdominio.') : undefined,
      });
      return;
    }
    setSlugState({ checking: true, available: null });
    const timer = window.setTimeout(() => {
      apiClient
        .get(`/public/signup/check-slug?slug=${encodeURIComponent(clean)}`)
        .then((res) => {
          setSlugState({
            checking: false,
            available: Boolean(res.data?.available),
            reason: res.data?.reason,
          });
        })
        .catch(() => {
          setSlugState({ checking: false, available: null });
        });
    }, 320);
    return () => window.clearTimeout(timer);
  }, [slug, t]);

  const selectedPlan = useMemo(
    () => plans.find((p) => p.code.toUpperCase() === planCode.toUpperCase()) || plans[0] || null,
    [plans, planCode]
  );

  // Heredar estética exacta del Login de la plataforma
  const design = resolveLoginDesign(publicBrand?.login_config);
  const platformName = publicBrand?.brand_name || '360PARTES';
  const platformSubtitle = publicBrand?.brand_subtitle || t('Cloud ERP · Gestión Comercial');
  const logoSrc = publicBrand?.logo_url || '/logo.png';
  const brandPrimary = publicBrand?.primary_color || '#1D4ED8';
  const brandAccent = publicBrand?.accent_color || '#D97706';

  const isDark = design.theme === 'dark';
  const isBrandTheme = design.theme === 'brand';
  const isDarkHero = isDark || isBrandTheme;
  const lightBg = publicBrand?.background_color || '#F4F8FF';
  const lightSurface = publicBrand?.surface_color || '#FFFFFF';
  const darkBg = publicBrand?.dark_background_color || '#060B16';
  const darkSurface = publicBrand?.dark_surface_color || '#0F172A';

  const pageBgColor = isDark ? darkBg : isBrandTheme ? brandPrimary : lightBg;
  const formPanelBg = isDark ? darkBg : lightBg;
  const cardBg = isDark ? darkSurface : lightSurface;
  const cardTextClass = isDark ? 'text-slate-100' : 'text-[#0B1F3A]';
  const cardSubTextClass = isDark ? 'text-slate-400' : 'text-[#52555E]';
  const cardBorderColor = isDark ? 'rgba(255,255,255,0.12)' : '#D3E2F7';
  const bgPhotoUrl = design.background_image_url || '/images/auth-bg.webp';

  const inputClass = isDark
    ? 'w-full px-3.5 py-2.5 rounded-lg bg-slate-900/90 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition'
    : 'w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#CBD5E1] text-sm text-[#0B1F3A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 transition';

  const labelClass = `block text-[11px] font-mono-num uppercase tracking-[0.11em] font-semibold mb-1.5 ${
    isDark ? 'text-slate-400' : 'text-[#475569]'
  }`;

  const whatsappHelpUrl = `https://wa.me/${supportWhatsapp.replace(/\D/g, '') || '573103690094'}?text=${encodeURIComponent(
    'Hola, estoy creando mi cuenta en 360PARTES y quiero hacer una consulta.'
  )}`;

  const validateStep = (targetStep: number): boolean => {
    if (targetStep === 0) {
      if (!selectedPlan) {
        toast.warning(t('Selecciona un plan para continuar.'));
        return false;
      }
      return true;
    }
    if (targetStep === 1) {
      if (firstName.trim().length < 2 || lastName.trim().length < 2) {
        toast.warning(t('Ingresa tu nombre y apellido completos.'));
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        toast.warning(t('Ingresa un correo electrónico válido (allí llegarán tus credenciales).'));
        return false;
      }
      if (phone.replace(/\D/g, '').length < 7) {
        toast.warning(t('Ingresa un número de teléfono o WhatsApp válido.'));
        return false;
      }
      return true;
    }
    if (targetStep === 2) {
      if (brandName.trim().length < 2) {
        toast.warning(t('Ingresa el nombre comercial de tu empresa o negocio.'));
        return false;
      }
      if (initialBusinessName.trim().length < 2) {
        toast.warning(t('Ingresa el nombre de tu primera sede (ej. Sede Principal).'));
        return false;
      }
      const clean = slugifyText(slug);
      if (clean.length < 3 || slugState.available === false) {
        toast.warning(slugState.reason || t('Elige un subdominio disponible para tu portal.'));
        return false;
      }
      return true;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(SIGNUP_STEPS.length - 1, s + 1));
  };

  const handleStepClick = (idx: number) => {
    if (idx < step) {
      setStep(idx);
      return;
    }
    for (let i = step; i < idx; i += 1) {
      if (!validateStep(i)) return;
    }
    setStep(idx);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < SIGNUP_STEPS.length - 1) {
      handleNext();
      return;
    }
    if (!acceptTerms || !acceptPrivacy) {
      toast.warning(
        t('Debes aceptar los Términos de Servicio SaaS y la Política de Datos para continuar.')
      );
      return;
    }
    if (!selectedPlan) return;

    setSubmitting(true);
    try {
      const res = await apiClient.post<SignupSuccessData>('/public/signup/register', {
        plan_code: selectedPlan.code,
        billing_cycle: billingCycle,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        brand_name: brandName.trim(),
        initial_business_name: initialBusinessName.trim(),
        slug: slugifyText(slug),
        industry_type: industryType,
        currency,
        city: city.trim() || null,
        primary_color: primaryColor,
        wompi_reference: wompiReference.trim() || null,
        accept_terms: acceptTerms,
        accept_privacy: acceptPrivacy,
      });
      setSuccessData(res.data);
      toast.success(t('¡Cuenta creada! Revisa tu correo electrónico para ver tus credenciales.'));
    } catch (err: any) {
      const msg =
        err?.response?.data?.detail || t('No pudimos completar el registro. Verifica tus datos.');
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const displayPrice = selectedPlan
    ? billingCycle === 'ANNUAL'
      ? selectedPlan.annual_price
      : selectedPlan.monthly_price
    : 0;

  return (
    <div
      style={{ backgroundColor: pageBgColor }}
      className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12"
    >
      {/* COLUMNA IZQUIERDA (lg:col-span-7 — IDÉNTICA A LOGIN.TSX) */}
      <div
        style={{ backgroundColor: isBrandTheme ? brandPrimary : isDark ? darkBg : lightBg }}
        className={`hidden lg:flex lg:col-span-7 flex-col justify-between p-14 xl:p-20 relative overflow-hidden ${
          isDarkHero ? 'text-white' : 'text-[#0B1F3A]'
        }`}
      >
        {design.background_style === 'photo' && (
          <>
            <img
              src={bgPhotoUrl}
              alt=""
              aria-hidden="true"
              style={{
                maskImage:
                  'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.82) 55%, rgba(0,0,0,0) 98%)',
                WebkitMaskImage:
                  'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.82) 55%, rgba(0,0,0,0) 98%)',
              }}
              className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover scale-105 blur-[4px] opacity-40"
            />
            <div
              aria-hidden="true"
              style={{
                background: isBrandTheme
                  ? `linear-gradient(to right, color-mix(in srgb, ${brandPrimary} 84%, transparent) 0%, color-mix(in srgb, ${brandPrimary} 78%, #071124) 70%, ${formPanelBg} 100%)`
                  : isDark
                    ? `linear-gradient(to right, rgba(6,11,22,0.72) 0%, rgba(11,21,40,0.78) 65%, ${darkBg} 100%)`
                    : `linear-gradient(to right, color-mix(in srgb, ${lightBg} 75%, transparent) 0%, color-mix(in srgb, ${lightBg} 82%, transparent) 65%, ${lightBg} 100%)`,
              }}
              className="pointer-events-none absolute inset-0"
            />
          </>
        )}

        {/* Marca superior */}
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src={logoSrc}
              alt={platformName}
              className="w-12 h-12 object-contain rounded-xl transition-transform duration-200 group-hover:scale-105"
            />
            <div>
              <div className="text-base font-bold tracking-[-0.02em] leading-none">{platformName}</div>
              <div
                className={`text-[10.5px] font-mono-num tracking-[0.14em] uppercase mt-1 ${
                  isDarkHero ? 'text-white/70' : 'text-[#6B707C]'
                }`}
              >
                {platformSubtitle}
              </div>
            </div>
          </Link>

          <Link
            to="/"
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border text-xs font-semibold transition ${
              isDarkHero
                ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
                : 'bg-white hover:bg-[#F4F8FF] border-[#C4D7F2] text-[#0B1F3A]'
            }`}
          >
            <ArrowLeft size={13} /> {t('Volver al inicio')}
          </Link>
        </div>

        {/* Composición editorial central + Resumen vivo del plan */}
        <div className="relative z-10 max-w-xl space-y-6">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-md border text-[11px] font-mono-num uppercase tracking-[0.14em] ${
              isDarkHero
                ? 'bg-white/10 border-white/20 text-white/90'
                : 'bg-white border-[#D3E2F7] text-[#52555E]'
            }`}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: isBrandTheme ? brandAccent : brandPrimary }}
            />
            {t('Alta inmediata · {{v0}} días de prueba incluidos', { v0: trialDays })}
          </div>

          <h1 className="text-4xl xl:text-[3.05rem] font-semibold tracking-[-0.04em] leading-[1.08]">
            {t('Empieza a operar hoy sin esperas ni trámites manuales.')}
          </h1>

          <p
            className={`text-[15.5px] leading-[1.68] max-w-md ${
              isDarkHero ? 'text-white/80' : 'text-[#52555E]'
            }`}
          >
            {t(
              'Elige tu plan, configura tu negocio y recibe tus credenciales privadas al instante en tu correo electrónico.'
            )}
          </p>

          {selectedPlan ? (
            <div
              className={`rounded-xl border p-5 space-y-3 ${
                isDarkHero
                  ? 'bg-white/[0.08] border-white/15 backdrop-blur-sm'
                  : 'bg-white border-[#D3E2F7] shadow-xs'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div
                    style={{ color: isDarkHero ? '#7DD3FC' : brandPrimary }}
                    className="text-[10.5px] font-mono-num uppercase tracking-[0.14em] font-semibold"
                  >
                    {t('Plan elegido')}
                  </div>
                  <div className="text-lg font-bold mt-0.5">{selectedPlan.name}</div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold font-mono-num">
                    {formatCop(displayPrice, selectedPlan.currency)}
                  </div>
                  <div className={`text-[11px] ${isDarkHero ? 'text-white/65' : 'text-[#6B707C]'}`}>
                    {billingCycle === 'ANNUAL' ? t('/ año (2 meses gratis)') : t('/ mes')}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-current/10 text-xs">
                <div>
                  <div className={`text-[10.5px] ${isDarkHero ? 'text-white/60' : 'text-[#6B707C]'}`}>
                    {t('Sedes')}
                  </div>
                  <div className="font-semibold">
                    {selectedPlan.max_businesses ? `Hasta ${selectedPlan.max_businesses}` : 'Ilimitadas'}
                  </div>
                </div>
                <div>
                  <div className={`text-[10.5px] ${isDarkHero ? 'text-white/60' : 'text-[#6B707C]'}`}>
                    {t('Equipo')}
                  </div>
                  <div className="font-semibold">
                    {selectedPlan.max_staff ? `Hasta ${selectedPlan.max_staff}` : 'Ilimitado'}
                  </div>
                </div>
                <div>
                  <div className={`text-[10.5px] ${isDarkHero ? 'text-white/60' : 'text-[#6B707C]'}`}>
                    {t('Módulos')}
                  </div>
                  <div className="font-semibold">{selectedPlan.module_keys.length} incluidos</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="pt-2 grid grid-cols-3 gap-3.5">
              {[
                { icon: Layers, code: '01', title: t('Multi-Bodega'), sub: t('Stock y lotes en vivo') },
                { icon: CreditCard, code: '02', title: t('Pagos y DIAN'), sub: t('Wompi, Bre-B, UBL 2.1') },
                { icon: FileText, code: '03', title: t('Respaldo Propio'), sub: t('SQL y CSV aislados') },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.code}
                    className={`p-4 rounded-xl border ${
                      isDarkHero
                        ? 'bg-white/[0.08] border-white/15 backdrop-blur-sm'
                        : 'bg-white border-[#D3E2F7]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        style={{ color: isDarkHero ? '#7DD3FC' : brandPrimary }}
                        className="text-[10.5px] font-mono-num font-semibold"
                      >
                        {item.code}
                      </span>
                      <Icon size={14} className={isDarkHero ? 'text-white/70' : 'text-[#52555E]'} />
                    </div>
                    <div className="text-xs font-semibold">{item.title}</div>
                    <div className={`text-[11px] mt-0.5 ${isDarkHero ? 'text-white/65' : 'text-[#6B707C]'}`}>
                      {item.sub}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pie técnico minimalista */}
        <div
          className={`relative z-10 flex items-center justify-between text-[11px] font-mono-num tracking-[0.12em] border-t pt-5 uppercase ${
            isDarkHero ? 'border-white/15 text-white/70' : 'border-[#D3E2F7] text-[#6B707C]'
          }`}
        >
          <span>{platformName} · CLOUD ERP</span>
          <a
            href={whatsappHelpUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:underline normal-case font-sans font-semibold text-xs text-emerald-600"
          >
            <MessageCircle size={13} /> {t('¿Asesoría opcional? WhatsApp')}
          </a>
        </div>
      </div>

      {/* COLUMNA DERECHA (lg:col-span-5 — TARJETA MÁS CUADRADA Y NÍTIDA) */}
      <div
        style={{ backgroundColor: formPanelBg }}
        className="lg:col-span-5 relative flex flex-col items-center justify-center p-5 sm:p-8"
      >
        {/* Cabecera móvil */}
        <div className="w-full max-w-[470px] flex lg:hidden items-center justify-between mb-4">
          <Link to="/" className="flex items-center gap-2">
            <img src={logoSrc} alt={platformName} className="w-8 h-8 object-contain rounded-lg" />
            <span className={`font-bold text-sm ${cardTextClass}`}>{platformName}</span>
          </Link>
          <Link to="/login" style={{ color: brandPrimary }} className="text-xs font-semibold hover:underline">
            {t('Iniciar sesión')}
          </Link>
        </div>

        {/* TARJETA CUADRADA (~470px x ~520px, esquinas limpias rounded-xl) */}
        <div
          style={{
            backgroundColor: cardBg,
            borderColor: cardBorderColor,
          }}
          className={`relative w-full max-w-[470px] min-h-[520px] rounded-xl p-6 sm:p-7 border shadow-[0_20px_50px_-24px_rgba(11,31,58,0.24)] flex flex-col justify-between gap-5 animate-modal-in ${cardTextClass}`}
        >
          {successData ? (
            /* ==================== PANTALLA DE ÉXITO ==================== */
            <div className="flex-1 flex flex-col justify-between gap-5 py-1">
              <div className="space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-emerald-500/12 border border-emerald-500/25 text-emerald-600 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={24} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-mono-num uppercase tracking-[0.14em] text-emerald-600 font-semibold">
                      {t('Cuenta activada')}
                    </div>
                    <h2 className="text-xl font-semibold tracking-[-0.02em] mt-0.5">
                      {t('¡Bienvenido a 360PARTES!')}
                    </h2>
                    <p className={`text-xs mt-1 leading-relaxed ${cardSubTextClass}`}>
                      {successData.message}
                    </p>
                  </div>
                </div>

                <div
                  className={`rounded-lg border p-4 space-y-2.5 text-xs ${
                    isDark ? 'bg-slate-900/70 border-slate-700' : 'bg-[#F8FAFC] border-[#E2E8F0]'
                  }`}
                >
                  <div
                    style={{ color: brandPrimary }}
                    className="flex items-center gap-1.5 text-[11px] font-mono-num uppercase tracking-wider font-semibold"
                  >
                    <Mail size={13} /> {t('Credenciales enviadas por correo')}
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between gap-2">
                      <span className={cardSubTextClass}>{t('Correo:')}</span>
                      <span className="font-semibold break-all text-right">{successData.email}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className={cardSubTextClass}>{t('Plan:')}</span>
                      <span className="font-semibold text-right">
                        {successData.plan_name} (
                        {successData.plan_status === 'active'
                          ? t('Activo')
                          : t('Prueba {{v0}} días', { v0: trialDays })}
                        )
                      </span>
                    </div>
                    <div className="pt-1.5 border-t border-current/10">
                      <div className={`text-[11px] ${cardSubTextClass}`}>{t('Tu portal propio:')}</div>
                      <a
                        href={successData.access_url}
                        style={{ color: brandPrimary }}
                        className="font-mono-num font-semibold hover:underline break-all"
                      >
                        {successData.access_url}
                      </a>
                    </div>
                  </div>
                </div>

                <p className={`text-[11.5px] leading-relaxed ${cardSubTextClass}`}>
                  {t(
                    'Revisa tu bandeja principal (o carpeta de Spam). En tu primer ingreso te pediremos establecer tu contraseña definitiva.'
                  )}
                </p>
              </div>

              <div className="space-y-2.5">
                <a
                  href={successData.access_url}
                  style={{ backgroundColor: brandPrimary }}
                  className="w-full py-3 px-4 rounded-lg hover:brightness-110 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
                >
                  {t('Ir a Iniciar Sesión')} <ArrowRight size={15} />
                </a>

                {successData.plan_status !== 'active' && successData.payment_url && (
                  <a
                    href={successData.payment_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full py-2.5 px-4 rounded-lg border font-semibold text-xs flex items-center justify-center gap-2 transition ${
                      isDark
                        ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
                        : 'border-[#CBD5E1] hover:bg-slate-50 text-[#0B1F3A]'
                    }`}
                  >
                    <CreditCard size={14} /> {t('Activar suscripción en Wompi')}
                    <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>
          ) : (
            /* ==================== FORMULARIO PASO A PASO ==================== */
            <>
              {/* Cabecera + Stepper nítido (sin fondo oscuro forzado) */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={logoSrc}
                      alt={platformName}
                      className="w-10 h-10 object-contain shrink-0 rounded-lg"
                    />
                    <div className="min-w-0">
                      <div
                        style={{ color: brandPrimary }}
                        className="text-[10px] font-mono-num uppercase tracking-[0.15em] font-semibold truncate"
                      >
                        {platformName} · {t('Suscripción')}
                      </div>
                      <h2 className="text-xl font-semibold tracking-[-0.025em] leading-tight truncate">
                        {t('Crea tu cuenta')}
                      </h2>
                    </div>
                  </div>
                  <Link
                    to="/login"
                    style={{ color: brandPrimary }}
                    className="text-xs font-semibold hover:underline shrink-0"
                  >
                    {t('Iniciar sesión')}
                  </Link>
                </div>

                {/* Stepper limpio y arquitectónico adaptado al tema real de la tarjeta */}
                <nav
                  aria-label={t('Pasos del proceso')}
                  className={`px-3 py-2.5 rounded-lg border ${
                    isDark
                      ? 'bg-slate-900/70 border-slate-800'
                      : 'bg-[#F8FAFC] border-[#E2E8F0]'
                  }`}
                >
                  <ol className="flex items-center justify-between gap-1">
                    {SIGNUP_STEPS.map((st, idx) => {
                      const isCompleted = idx < step;
                      const isActive = idx === step;
                      return (
                        <li key={st.id} className="flex items-center flex-1 last:flex-none min-w-0">
                          <button
                            type="button"
                            data-no-auto-icon="true"
                            onClick={() => handleStepClick(idx)}
                            className="flex items-center gap-1.5 text-left min-w-0 cursor-pointer group"
                          >
                            <span
                              className={`w-6 h-6 rounded-md shrink-0 flex items-center justify-center font-mono-num text-[11px] font-bold transition ${
                                isCompleted
                                  ? 'bg-emerald-600 text-white'
                                  : isActive
                                    ? 'text-white shadow-xs'
                                    : isDark
                                      ? 'bg-slate-800 text-slate-400 border border-slate-700'
                                      : 'bg-white text-[#64748B] border border-[#CBD5E1]'
                              }`}
                              style={isActive ? { backgroundColor: brandPrimary } : undefined}
                            >
                              {isCompleted ? <Check size={12} strokeWidth={3} /> : idx + 1}
                            </span>
                            <span
                              className={`text-[11.5px] font-semibold truncate ${
                                isActive
                                  ? isDark
                                    ? 'text-white'
                                    : 'text-[#0B1F3A]'
                                  : isCompleted
                                    ? 'text-emerald-600'
                                    : isDark
                                      ? 'text-slate-400'
                                      : 'text-[#64748B]'
                              }`}
                            >
                              {t(st.title)}
                            </span>
                          </button>

                          {idx < SIGNUP_STEPS.length - 1 && (
                            <div
                              className={`flex-1 mx-1.5 h-[2px] rounded-full overflow-hidden min-w-[10px] ${
                                isDark ? 'bg-slate-800' : 'bg-[#E2E8F0]'
                              }`}
                            >
                              <div
                                className="h-full transition-all duration-300"
                                style={{
                                  width: isCompleted ? '100%' : isActive ? '50%' : '0%',
                                  backgroundColor: isCompleted ? '#059669' : brandPrimary,
                                }}
                              />
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </nav>
              </div>

              {/* Cuerpo del paso activo */}
              {loadingCatalog ? (
                <div className="flex-1 py-12 flex flex-col items-center justify-center gap-2.5 text-xs text-slate-500">
                  <Loader2 size={22} className="animate-spin" style={{ color: brandPrimary }} />
                  <span>{t('Cargando planes disponibles...')}</span>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between gap-5">
                  <div className="space-y-3.5">
                    {/* PASO 1: PLANES */}
                    {step === 0 && (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span className={`text-[11px] font-mono-num uppercase tracking-wider font-semibold ${cardSubTextClass}`}>
                            {t('Elige tu plan')}
                          </span>
                          <div
                            className={`inline-flex rounded-lg p-0.5 border ${
                              isDark ? 'bg-slate-900 border-slate-700' : 'bg-[#F1F5F9] border-[#E2E8F0]'
                            }`}
                          >
                            <button
                              type="button"
                              data-no-auto-icon="true"
                              onClick={() => setBillingCycle('MONTHLY')}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                                billingCycle === 'MONTHLY'
                                  ? isDark
                                    ? 'bg-slate-800 text-white'
                                    : 'bg-white text-[#0B1F3A] shadow-2xs'
                                  : 'text-slate-500'
                              }`}
                            >
                              {t('Mensual')}
                            </button>
                            <button
                              type="button"
                              data-no-auto-icon="true"
                              onClick={() => setBillingCycle('ANNUAL')}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition cursor-pointer inline-flex items-center gap-1 ${
                                billingCycle === 'ANNUAL'
                                  ? isDark
                                    ? 'bg-slate-800 text-sky-400'
                                    : 'bg-white text-[#1D4ED8] shadow-2xs'
                                  : 'text-slate-500'
                              }`}
                            >
                              {t('Anual')}
                              <span className="text-[9.5px] px-1 py-0.2 rounded bg-emerald-500/15 text-emerald-600">
                                -17%
                              </span>
                            </button>
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          {plans.map((p) => {
                            const isSelected = selectedPlan?.code === p.code;
                            const priceVal =
                              billingCycle === 'ANNUAL' ? p.annual_price : p.monthly_price;
                            return (
                              <button
                                key={p.id}
                                type="button"
                                data-no-auto-icon="true"
                                onClick={() => setPlanCode(p.code)}
                                style={
                                  isSelected
                                    ? {
                                        borderColor: brandPrimary,
                                        backgroundColor: isDark
                                          ? 'rgba(29,78,216,0.14)'
                                          : 'rgba(29,78,216,0.05)',
                                      }
                                    : undefined
                                }
                                className={`w-full text-left rounded-lg px-3.5 py-3 border transition cursor-pointer ${
                                  isSelected
                                    ? 'shadow-2xs'
                                    : isDark
                                      ? 'border-slate-700/90 hover:border-slate-500 bg-slate-900/40'
                                      : 'border-[#DCE5F2] hover:border-[#93C5FD] bg-white'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-3">
                                  <div className="flex items-start gap-2.5 min-w-0">
                                    <span
                                      className={`mt-0.5 w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 ${
                                        isSelected
                                          ? 'text-white border-transparent'
                                          : isDark
                                            ? 'border-slate-600'
                                            : 'border-slate-300'
                                      }`}
                                      style={isSelected ? { backgroundColor: brandPrimary } : undefined}
                                    >
                                      {isSelected && <Check size={11} strokeWidth={3} />}
                                    </span>
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-semibold text-[13.5px] leading-tight">
                                          {p.name}
                                        </span>
                                        {p.code === 'PRO' && (
                                          <span
                                            style={{ backgroundColor: brandPrimary }}
                                            className="px-1.5 py-0.5 rounded text-[9.5px] font-semibold text-white uppercase tracking-wide"
                                          >
                                            {t('Popular')}
                                          </span>
                                        )}
                                      </div>
                                      <div className={`text-[11px] mt-0.5 ${cardSubTextClass}`}>
                                        {p.max_businesses ? `${p.max_businesses} sedes` : 'Sedes ilim.'} ·{' '}
                                        {p.max_staff ? `${p.max_staff} encargados` : 'Equipo ilim.'} ·{' '}
                                        {p.module_keys.length} módulos
                                      </div>
                                    </div>
                                  </div>
                                  <div className="text-right shrink-0">
                                    <div className="text-sm font-bold font-mono-num">
                                      {formatCop(priceVal, p.currency)}
                                    </div>
                                    <div className={`text-[10px] ${cardSubTextClass}`}>
                                      {billingCycle === 'ANNUAL' ? t('/ año') : t('/ mes')}
                                    </div>
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        {/* Bloque opcional colapsable de pago Wompi */}
                        <div
                          className={`rounded-lg border px-3.5 py-2.5 text-xs ${
                            isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-[#F8FAFC] border-[#E2E8F0]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              data-no-auto-icon="true"
                              onClick={() => setShowWompiRef((v) => !v)}
                              className={`inline-flex items-center gap-1.5 font-medium cursor-pointer ${cardSubTextClass}`}
                            >
                              <ChevronDown
                                size={13}
                                className={`transition-transform ${showWompiRef ? 'rotate-180' : ''}`}
                              />
                              <span>{t('¿Ya pagaste por Wompi?')}</span>
                            </button>
                            {selectedPlan?.payment_url && (
                              <a
                                href={selectedPlan.payment_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: brandPrimary }}
                                className="inline-flex items-center gap-1 font-semibold hover:underline"
                              >
                                <CreditCard size={12} /> {t('Pagar ahora')}
                                <ExternalLink size={11} />
                              </a>
                            )}
                          </div>
                          {showWompiRef && (
                            <div className="mt-2.5 pt-2.5 border-t border-current/10">
                              <input
                                type="text"
                                data-no-auto-icon="true"
                                value={wompiReference}
                                onChange={(e) => setWompiReference(e.target.value)}
                                className={`${inputClass} !py-2 !text-xs`}
                                placeholder={t('Referencia o ID de transacción Wompi (opcional)')}
                              />
                            </div>
                          )}
                        </div>
                      </>
                    )}

                    {/* PASO 2: TITULAR */}
                    {step === 1 && (
                      <div className="space-y-3.5">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className={labelClass}>{t('Nombres')} *</label>
                            <input
                              type="text"
                              data-no-auto-icon="true"
                              value={firstName}
                              onChange={(e) => setFirstName(e.target.value)}
                              className={inputClass}
                              placeholder="Carlos Andrés"
                              autoComplete="given-name"
                            />
                          </div>
                          <div>
                            <label className={labelClass}>{t('Apellidos')} *</label>
                            <input
                              type="text"
                              data-no-auto-icon="true"
                              value={lastName}
                              onChange={(e) => setLastName(e.target.value)}
                              className={inputClass}
                              placeholder="Ramírez Gómez"
                              autoComplete="family-name"
                            />
                          </div>
                        </div>

                        <div>
                          <label className={labelClass}>{t('Correo electrónico')} *</label>
                          <input
                            type="email"
                            data-no-auto-icon="true"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className={inputClass}
                            placeholder="gerencia@tuempresa.com"
                            autoComplete="email"
                          />
                          <p className={`text-[11px] mt-1 ${cardSubTextClass}`}>
                            {t('Aquí te enviaremos tu usuario, portal y clave temporal.')}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className={labelClass}>{t('Teléfono / WhatsApp')} *</label>
                            <input
                              type="tel"
                              data-no-auto-icon="true"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              className={inputClass}
                              placeholder="+57 300 000 0000"
                              autoComplete="tel"
                            />
                          </div>
                          <div>
                            <label className={labelClass}>{t('Moneda')}</label>
                            <select
                              data-no-auto-icon="true"
                              value={currency}
                              onChange={(e) => setCurrency(e.target.value)}
                              className={inputClass}
                            >
                              <option value="COP">COP · Peso CO</option>
                              <option value="USD">USD · Dólar</option>
                              <option value="MXN">MXN · Peso MX</option>
                              <option value="PEN">PEN · Sol PE</option>
                              <option value="CLP">CLP · Peso CL</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PASO 3: NEGOCIO Y SUBDOMINIO */}
                    {step === 2 && (
                      <div className="space-y-3.5">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className={labelClass}>{t('Empresa')} *</label>
                            <input
                              type="text"
                              data-no-auto-icon="true"
                              value={brandName}
                              onChange={(e) => setBrandName(e.target.value)}
                              className={inputClass}
                              placeholder="AutoPartes Caribe"
                            />
                          </div>
                          <div>
                            <label className={labelClass}>{t('Primera sede')} *</label>
                            <input
                              type="text"
                              data-no-auto-icon="true"
                              value={initialBusinessName}
                              onChange={(e) => setInitialBusinessName(e.target.value)}
                              className={inputClass}
                              placeholder="Sede Principal"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className={labelClass}>{t('Sector')}</label>
                            <select
                              data-no-auto-icon="true"
                              value={industryType}
                              onChange={(e) => {
                                setIndustryType(e.target.value);
                                const found = industries.find((i) => i.key === e.target.value);
                                if (found?.primary_color) setPrimaryColor(found.primary_color);
                              }}
                              className={inputClass}
                            >
                              {industries.length > 0 ? (
                                industries.map((ind) => (
                                  <option key={ind.key} value={ind.key}>
                                    {ind.label}
                                  </option>
                                ))
                              ) : (
                                <>
                                  <option value="REPUESTOS">Repuestos Automotrices</option>
                                  <option value="GENERAL">Comercio General</option>
                                </>
                              )}
                            </select>
                          </div>
                          <div>
                            <label className={labelClass}>{t('Ciudad')}</label>
                            <input
                              type="text"
                              data-no-auto-icon="true"
                              value={city}
                              onChange={(e) => setCity(e.target.value)}
                              className={inputClass}
                              placeholder="Barranquilla"
                            />
                          </div>
                        </div>

                        <div>
                          <label className={labelClass}>{t('Subdominio propio')} *</label>
                          <div
                            className={`flex items-center rounded-lg border overflow-hidden focus-within:ring-2 ${
                              isDark
                                ? 'bg-slate-900 border-slate-700 focus-within:border-sky-500 focus-within:ring-sky-500/20'
                                : 'bg-white border-[#CBD5E1] focus-within:border-[#1D4ED8] focus-within:ring-[#1D4ED8]/15'
                            }`}
                          >
                            <span className="pl-3 text-slate-400">
                              <Globe size={14} />
                            </span>
                            <input
                              type="text"
                              data-no-auto-icon="true"
                              value={slug}
                              onChange={(e) => {
                                setSlugTouched(true);
                                setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                              }}
                              className="flex-1 min-w-0 px-2.5 py-2.5 text-sm bg-transparent outline-none font-mono-num"
                              placeholder="miempresa"
                            />
                            <span
                              className={`px-2.5 py-2.5 border-l text-[11px] font-mono-num shrink-0 ${
                                isDark
                                  ? 'bg-slate-800 border-slate-700 text-slate-400'
                                  : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                              }`}
                            >
                              .{rootDomain}
                            </span>
                          </div>
                          <div className="mt-1 min-h-[16px] text-[11px] flex items-center gap-1">
                            {slugState.checking && (
                              <span className="text-slate-500 inline-flex items-center gap-1">
                                <Loader2 size={11} className="animate-spin" /> {t('Verificando...')}
                              </span>
                            )}
                            {!slugState.checking && slugState.available === true && (
                              <span className="text-emerald-600 font-medium inline-flex items-center gap-1">
                                <CheckCircle2 size={12} /> {t('Disponible')}
                              </span>
                            )}
                            {!slugState.checking && slugState.available === false && (
                              <span className="text-rose-600 font-medium inline-flex items-center gap-1">
                                <XCircle size={12} /> {slugState.reason || t('No disponible')}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <span className={labelClass + ' !mb-0'}>{t('Color de marca')}</span>
                          <div className="flex items-center gap-1.5">
                            {COLOR_PRESETS.map((c) => (
                              <button
                                key={c.hex}
                                type="button"
                                data-no-auto-icon="true"
                                onClick={() => setPrimaryColor(c.hex)}
                                title={c.label}
                                className={`w-6 h-6 rounded-md border flex items-center justify-center transition cursor-pointer ${
                                  primaryColor.toLowerCase() === c.hex.toLowerCase()
                                    ? 'border-[#0B1F3A] scale-110 ring-2 ring-offset-1 ring-slate-300'
                                    : 'border-white/70 hover:scale-105'
                                }`}
                                style={{ backgroundColor: c.hex }}
                              >
                                {primaryColor.toLowerCase() === c.hex.toLowerCase() && (
                                  <Check size={12} className="text-white" strokeWidth={3} />
                                )}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PASO 4: RESUMEN Y CONFIRMACIÓN */}
                    {step === 3 && (
                      <div className="space-y-3.5">
                        <div
                          className={`rounded-lg border p-3.5 grid grid-cols-2 gap-2.5 text-xs ${
                            isDark ? 'bg-slate-900/70 border-slate-700' : 'bg-[#F8FAFC] border-[#E2E8F0]'
                          }`}
                        >
                          <div>
                            <div className={`text-[10.5px] ${cardSubTextClass}`}>{t('Plan')}</div>
                            <div className="font-semibold truncate">{selectedPlan?.name}</div>
                          </div>
                          <div>
                            <div className={`text-[10.5px] ${cardSubTextClass}`}>{t('Valor')}</div>
                            <div className="font-semibold font-mono-num">
                              {formatCop(displayPrice, selectedPlan?.currency)}/
                              {billingCycle === 'ANNUAL' ? t('año') : t('mes')}
                            </div>
                          </div>
                          <div>
                            <div className={`text-[10.5px] ${cardSubTextClass}`}>{t('Titular')}</div>
                            <div className="font-semibold truncate">
                              {firstName} {lastName}
                            </div>
                          </div>
                          <div>
                            <div className={`text-[10.5px] ${cardSubTextClass}`}>{t('Empresa')}</div>
                            <div className="font-semibold truncate">{brandName}</div>
                          </div>
                          <div className="col-span-2 pt-2 border-t border-current/10">
                            <div className={`text-[10.5px] ${cardSubTextClass}`}>
                              {t('Envío de credenciales y portal')}
                            </div>
                            <div className="font-semibold break-all">{email}</div>
                            <div
                              style={{ color: brandPrimary }}
                              className="font-mono-num text-[11px] font-semibold mt-0.5"
                            >
                              https://{slugifyText(slug)}.{rootDomain}/login
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2 text-xs">
                          <label className="flex items-start gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={acceptTerms}
                              onChange={(e) => setAcceptTerms(e.target.checked)}
                              className="mt-0.5 rounded border-slate-300"
                            />
                            <span className={cardSubTextClass}>
                              {t('Acepto los')}{' '}
                              <Link
                                to="/terminos"
                                target="_blank"
                                style={{ color: brandPrimary }}
                                className="font-semibold hover:underline"
                              >
                                {t('Términos de Servicio SaaS')}
                              </Link>
                              .
                            </span>
                          </label>
                          <label className="flex items-start gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={acceptPrivacy}
                              onChange={(e) => setAcceptPrivacy(e.target.checked)}
                              className="mt-0.5 rounded border-slate-300"
                            />
                            <span className={cardSubTextClass}>
                              {t('Acepto la')}{' '}
                              <button
                                type="button"
                                data-no-auto-icon="true"
                                onClick={() => setShowPrivacyModal(true)}
                                style={{ color: brandPrimary }}
                                className="font-semibold hover:underline cursor-pointer"
                              >
                                {t('Política de Datos (Ley 1581)')}
                              </button>
                              .
                            </span>
                          </label>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Navegación y pie de tarjeta */}
                  <div className="space-y-3.5 pt-2">
                    <div className="flex items-center justify-between gap-3">
                      {step > 0 ? (
                        <button
                          type="button"
                          data-no-auto-icon="true"
                          onClick={() => setStep((s) => Math.max(0, s - 1))}
                          className={`px-4 py-2.5 rounded-lg border font-semibold text-xs inline-flex items-center gap-1.5 transition cursor-pointer ${
                            isDark
                              ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
                              : 'border-[#CBD5E1] hover:bg-slate-50 text-[#0B1F3A]'
                          }`}
                        >
                          <ArrowLeft size={14} /> {t('Anterior')}
                        </button>
                      ) : (
                        <span className={`text-[11px] ${cardSubTextClass}`}>
                          {t('{{v0}} días de prueba gratis', { v0: trialDays })}
                        </span>
                      )}

                      {step < SIGNUP_STEPS.length - 1 ? (
                        <button
                          type="button"
                          data-no-auto-icon="true"
                          onClick={handleNext}
                          style={{ backgroundColor: brandPrimary }}
                          className="px-5 py-2.5 rounded-lg hover:brightness-110 text-white font-semibold text-sm inline-flex items-center gap-1.5 transition cursor-pointer"
                        >
                          {t('Continuar')} <ArrowRight size={15} />
                        </button>
                      ) : (
                        <button
                          type="submit"
                          disabled={submitting || !acceptTerms || !acceptPrivacy}
                          style={{ backgroundColor: brandPrimary }}
                          className="px-5 py-2.5 rounded-lg hover:brightness-110 text-white font-semibold text-sm inline-flex items-center gap-1.5 disabled:opacity-55 transition cursor-pointer"
                        >
                          {submitting ? (
                            <>
                              <Loader2 size={14} className="animate-spin" />
                              {t('Creando...')}
                            </>
                          ) : (
                            <>
                              {t('Crear cuenta')} <ArrowRight size={15} />
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <div
                      className={`pt-3 border-t flex items-center justify-between gap-2 text-[11px] ${
                        isDark ? 'border-white/10 text-slate-400' : 'border-[#ECEAE4] text-[#6B707C]'
                      }`}
                    >
                      <button
                        type="button"
                        data-no-auto-icon="true"
                        onClick={() => setShowPrivacyModal(true)}
                        style={{ color: brandPrimary }}
                        className="inline-flex items-center gap-1 hover:underline font-medium cursor-pointer"
                      >
                        <ShieldCheck size={12} className="text-emerald-500 shrink-0" />
                        <span>{t('Política de Datos')}</span>
                      </button>
                      <Link to="/terminos" style={{ color: brandPrimary }} className="hover:underline font-medium">
                        {t('Términos SaaS')}
                      </Link>
                    </div>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      </div>

      <PrivacyPolicyModal
        open={showPrivacyModal}
        brandName={platformName}
        onClose={() => setShowPrivacyModal(false)}
        onAccept={() => {
          setAcceptPrivacy(true);
          setShowPrivacyModal(false);
        }}
      />
    </div>
  );
}
