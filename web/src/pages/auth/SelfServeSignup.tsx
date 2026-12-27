import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Globe,
  Loader2,
  Mail,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
  XCircle,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import apiClient from '../../api/client';
import ProcessStepper, { type ProcessStepItem } from '../../components/ProcessStepper';
import PrivacyPolicyModal from '../../components/PrivacyPolicyModal';
import { ROOT_DOMAIN } from '../../utils/routes';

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

const SIGNUP_STEPS: ProcessStepItem[] = [
  { id: 'plan', title: 'Plan', description: 'Suscripción' },
  { id: 'owner', title: 'Titular', description: 'Tus datos' },
  { id: 'business', title: 'Negocio', description: 'Marca y portal' },
  { id: 'confirm', title: 'Activar', description: 'Credenciales' },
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

  // Validación en vivo de subdominio
  const [slugState, setSlugState] = useState<{
    checking: boolean;
    available: boolean | null;
    reason?: string;
  }>({ checking: false, available: null });

  const [submitting, setSubmitting] = useState(false);
  const [successData, setSuccessData] = useState<SignupSuccessData | null>(null);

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

  // Sugerir subdominio automáticamente mientras el usuario no lo haya editado manualmente
  useEffect(() => {
    if (!slugTouched && brandName.trim()) {
      setSlug(slugifyText(brandName));
    }
  }, [brandName, slugTouched]);

  // Verificación debounced del subdominio en tiempo real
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
    }, 350);
    return () => window.clearTimeout(timer);
  }, [slug, t]);

  const selectedPlan = useMemo(
    () => plans.find((p) => p.code.toUpperCase() === planCode.toUpperCase()) || plans[0] || null,
    [plans, planCode]
  );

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
      const msg = err?.response?.data?.detail || t('No pudimos completar el registro. Verifica tus datos.');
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
      style={{ backgroundColor: '#F4F8FF' }}
      className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 text-[#0B1F3A]"
    >
      {/* COLUMNA IZQUIERDA EDITORIAL (MISMA LÓGICA VISUAL QUE LOGIN.TSX) */}
      <div
        style={{ backgroundColor: '#F4F8FF' }}
        className="hidden lg:flex lg:col-span-5 flex-col justify-between p-12 xl:p-16 relative overflow-hidden"
      >
        <img
          src="/images/auth-bg.webp"
          alt=""
          aria-hidden="true"
          style={{
            maskImage: 'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.8) 58%, rgba(0,0,0,0) 98%)',
            WebkitMaskImage:
              'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.8) 58%, rgba(0,0,0,0) 98%)',
          }}
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover scale-105 blur-[4px] opacity-35"
        />
        <div
          aria-hidden="true"
          style={{
            background:
              'linear-gradient(to right, rgba(244,248,255,0.78) 0%, rgba(244,248,255,0.86) 65%, #F4F8FF 100%)',
          }}
          className="pointer-events-none absolute inset-0"
        />

        {/* Marca superior */}
        <div className="relative z-10 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/logo.png"
              alt="360PARTES"
              className="w-11 h-11 object-contain rounded-xl transition-transform duration-200 group-hover:scale-105"
            />
            <div>
              <div className="text-base font-bold tracking-[-0.02em] leading-none">360PARTES</div>
              <div className="text-[10.5px] font-mono-num tracking-[0.14em] uppercase mt-1 text-[#6B707C]">
                {t('Cloud ERP · Alta Inmediata')}
              </div>
            </div>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#C4D7F2] bg-white hover:bg-[#F4F8FF] text-xs font-semibold text-[#0B1F3A] transition"
          >
            <ArrowLeft size={13} /> {t('Inicio')}
          </Link>
        </div>

        {/* Contenido editorial + Resumen vivo del plan */}
        <div className="relative z-10 space-y-6 my-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#D3E2F7] bg-white text-[11px] font-mono-num uppercase tracking-[0.14em] text-[#52555E]">
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: primaryColor }} />
            {t('Activa tu negocio en 2 minutos')}
          </div>

          <h1 className="text-3xl xl:text-4xl font-semibold tracking-[-0.03em] leading-[1.12] text-[#0B1F3A]">
            {t('Empieza a operar hoy sin esperas ni trámites manuales.')}
          </h1>

          <p className="text-sm text-[#52555E] leading-relaxed">
            {t(
              'Elige tu plan, configura el nombre y subdominio de tu negocio y recibe tus credenciales privadas al instante en tu correo.'
            )}
          </p>

          {/* Tarjeta viva del plan seleccionado */}
          {selectedPlan && (
            <div className="rounded-2xl bg-white/95 border border-[#D3E2F7] p-5 shadow-[0_14px_34px_-18px_rgba(11,31,58,0.25)] space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10.5px] font-mono-num uppercase tracking-[0.14em] text-[#1D4ED8] font-semibold">
                    {t('Plan seleccionado')}
                  </div>
                  <div className="text-lg font-bold text-[#0B1F3A] mt-0.5">{selectedPlan.name}</div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold font-mono-num text-[#0B1F3A]">
                    {formatCop(displayPrice, selectedPlan.currency)}
                  </div>
                  <div className="text-[11px] text-[#6B707C]">
                    {billingCycle === 'ANNUAL' ? t('/ año (2 meses gratis)') : t('/ mes')}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-[11.5px] text-[#334155]">
                <span className="px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#1D4ED8] font-medium">
                  {selectedPlan.max_businesses
                    ? t('Hasta {{v0}} sedes', { v0: selectedPlan.max_businesses })
                    : t('Sedes ilimitadas')}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#1D4ED8] font-medium">
                  {selectedPlan.max_staff
                    ? t('Hasta {{v0}} encargados', { v0: selectedPlan.max_staff })
                    : t('Encargados ilimitados')}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                  {t('{{v0}} días de prueba incluidos', { v0: trialDays })}
                </span>
              </div>

              {selectedPlan.module_labels.length > 0 && (
                <ul className="grid grid-cols-1 gap-1.5 pt-2 border-t border-[#ECEAE4] text-xs text-[#475569]">
                  {selectedPlan.module_labels.slice(0, 5).map((label) => (
                    <li key={label} className="flex items-center gap-2">
                      <Check size={13} className="text-emerald-600 shrink-0" />
                      <span className="truncate">{label}</span>
                    </li>
                  ))}
                  {selectedPlan.module_labels.length > 5 && (
                    <li className="text-[11px] text-[#1D4ED8] font-medium pl-5">
                      +{selectedPlan.module_labels.length - 5} {t('módulos adicionales incluidos')}
                    </li>
                  )}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Pie izquierdo con acceso opcional a soporte */}
        <div className="relative z-10 flex items-center justify-between text-xs text-[#6B707C] pt-4 border-t border-[#D3E2F7]/70">
          <span>{t('¿Prefieres hablar con un asesor después?')}</span>
          <a
            href={whatsappHelpUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:underline"
          >
            <MessageCircle size={14} /> WhatsApp
          </a>
        </div>
      </div>

      {/* COLUMNA DERECHA: TARJETA DEL FORMULARIO PASO A PASO (HERMANA DE LOGIN.TSX) */}
      <div className="lg:col-span-7 flex flex-col items-center justify-center p-5 sm:p-8 lg:p-12">
        {/* Cabecera móvil */}
        <div className="w-full max-w-[600px] flex lg:hidden items-center justify-between mb-5">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/logo.png" alt="360PARTES" className="w-9 h-9 object-contain rounded-lg" />
            <span className="font-bold text-sm text-[#0B1F3A]">360PARTES</span>
          </Link>
          <Link to="/login" className="text-xs font-semibold text-[#1D4ED8] hover:underline">
            {t('Ya tengo cuenta')}
          </Link>
        </div>

        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderColor: 'color-mix(in srgb, #1D4ED8 18%, #D3E2F7)',
          }}
          className="relative w-full max-w-[600px] rounded-[24px] p-6 sm:p-8 border shadow-[0_24px_60px_-24px_rgba(11,31,58,0.28)] space-y-6 animate-modal-in text-[#0B1F3A]"
        >
          {successData ? (
            /* ==================== PANTALLA DE ÉXITO ==================== */
            <div className="space-y-6 py-2">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                  <CheckCircle2 size={26} />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-mono-num uppercase tracking-[0.14em] text-emerald-600 font-semibold">
                    {t('Cuenta activada correctamente')}
                  </div>
                  <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[#0B1F3A] mt-0.5">
                    {t('¡Bienvenido a 360PARTES!')}
                  </h2>
                  <p className="text-sm text-[#52555E] mt-1">{successData.message}</p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F4F8FF] border border-[#D3E2F7] p-5 space-y-3 text-sm">
                <div className="flex items-center gap-2 text-xs font-mono-num uppercase tracking-wider text-[#1D4ED8] font-semibold">
                  <Mail size={14} /> {t('Credenciales enviadas por correo')}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="text-[#6B707C]">{t('Correo de acceso')}</div>
                    <div className="font-semibold text-[#0B1F3A] break-all">{successData.email}</div>
                  </div>
                  <div>
                    <div className="text-[#6B707C]">{t('Plan contratado')}</div>
                    <div className="font-semibold text-[#0B1F3A]">
                      {successData.plan_name} ({successData.plan_status === 'active' ? t('Activo') : t('Prueba {{v0}} días', { v0: trialDays })})
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <div className="text-[#6B707C]">{t('Tu portal corporativo propio')}</div>
                    <a
                      href={successData.access_url}
                      className="font-mono-num font-semibold text-[#1D4ED8] hover:underline break-all"
                    >
                      {successData.access_url}
                    </a>
                  </div>
                </div>
                <p className="text-[11.5px] text-[#52555E] pt-2 border-t border-[#D3E2F7]">
                  {t(
                    'Revisa tu bandeja principal (o carpeta de Spam/Promociones). Al iniciar sesión por primera vez podrás establecer tu contraseña definitiva.'
                  )}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={successData.access_url}
                  style={{
                    backgroundColor: primaryColor,
                    boxShadow: `0 12px 28px -10px color-mix(in srgb, ${primaryColor} 65%, transparent)`,
                  }}
                  className="flex-1 py-3.5 px-5 rounded-full hover:brightness-110 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
                >
                  {t('Ir a Iniciar Sesión')} <ArrowRight size={15} />
                </a>

                {successData.plan_status !== 'active' && successData.payment_url && (
                  <a
                    href={successData.payment_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3.5 px-5 rounded-full border border-[#C4D7F2] bg-white hover:bg-[#F4F8FF] text-[#0B1F3A] font-semibold text-sm flex items-center justify-center gap-2 transition"
                  >
                    <CreditCard size={15} /> {t('Pagar con Wompi')}
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>

              <div className="pt-3 border-t border-[#ECEAE4] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B707C]">
                <span>{t('¿Necesitas soporte para importar tu inventario?')}</span>
                <a
                  href={whatsappHelpUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:underline"
                >
                  <MessageCircle size={14} /> {t('Escribir por WhatsApp')}
                </a>
              </div>
            </div>
          ) : (
            /* ==================== WIZARD PASO A PASO ==================== */
            <>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src="/logo.png"
                    alt="360PARTES"
                    className="w-11 h-11 object-contain shrink-0 rounded-xl"
                  />
                  <div className="min-w-0">
                    <div
                      style={{ color: primaryColor }}
                      className="text-[10.5px] font-mono-num uppercase tracking-[0.16em] font-semibold truncate"
                    >
                      {t('360PARTES · Suscripción y Alta')}
                    </div>
                    <h2 className="text-2xl font-semibold tracking-[-0.03em] leading-tight truncate">
                      {t('Crea tu cuenta empresarial')}
                    </h2>
                  </div>
                </div>
                <Link
                  to="/login"
                  style={{ color: primaryColor }}
                  className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold hover:underline shrink-0"
                >
                  {t('Iniciar sesión')}
                </Link>
              </div>

              <ProcessStepper
                steps={SIGNUP_STEPS}
                currentStep={step}
                onStepClick={handleStepClick}
              />

              {loadingCatalog ? (
                <div className="py-16 flex flex-col items-center justify-center gap-3 text-slate-500 text-sm">
                  <Loader2 size={24} className="animate-spin text-[#1D4ED8]" />
                  <span>{t('Cargando planes disponibles...')}</span>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* PASO 1: PLAN Y CICLO DE SUSCRIPCIÓN */}
                  {step === 0 && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#52555E]">
                          {t('1. Elige tu plan y modalidad')}
                        </span>
                        <div className="inline-flex rounded-full bg-[#F1F5F9] p-1 border border-[#E2E8F0]">
                          <button
                            type="button"
                            data-no-auto-icon="true"
                            onClick={() => setBillingCycle('MONTHLY')}
                            className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                              billingCycle === 'MONTHLY'
                                ? 'bg-white text-[#0B1F3A] shadow-xs'
                                : 'text-[#64748B]'
                            }`}
                          >
                            {t('Mensual')}
                          </button>
                          <button
                            type="button"
                            data-no-auto-icon="true"
                            onClick={() => setBillingCycle('ANNUAL')}
                            className={`px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer flex items-center gap-1 ${
                              billingCycle === 'ANNUAL'
                                ? 'bg-white text-[#1D4ED8] shadow-xs'
                                : 'text-[#64748B]'
                            }`}
                          >
                            {t('Anual')}
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                              -17%
                            </span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3">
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
                              className={`w-full text-left rounded-2xl p-4 border-2 transition-all cursor-pointer ${
                                isSelected
                                  ? 'border-[#1D4ED8] bg-[#EFF6FF]/65 shadow-sm'
                                  : 'border-[#E2E8F0] hover:border-[#93C5FD] bg-white'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-sm text-[#0B1F3A]">{p.name}</span>
                                    {p.code === 'PRO' && (
                                      <span className="px-2 py-0.5 rounded-full bg-[#1D4ED8] text-white text-[10px] font-semibold">
                                        {t('Recomendado')}
                                      </span>
                                    )}
                                  </div>
                                  {p.description && (
                                    <p className="text-xs text-[#64748B] mt-0.5 line-clamp-2">
                                      {p.description}
                                    </p>
                                  )}
                                  <div className="flex flex-wrap gap-2 mt-2 text-[11px] text-[#475569]">
                                    <span>
                                      • {p.max_businesses ? `${p.max_businesses} ${t('sedes')}` : t('Sedes ilimitadas')}
                                    </span>
                                    <span>
                                      • {p.max_staff ? `${p.max_staff} ${t('encargados')}` : t('Encargados ilimitados')}
                                    </span>
                                    <span>• {p.module_keys.length} {t('módulos')}</span>
                                  </div>
                                </div>
                                <div className="text-right shrink-0">
                                  <div className="text-base font-bold font-mono-num text-[#0B1F3A]">
                                    {formatCop(priceVal, p.currency)}
                                  </div>
                                  <div className="text-[10.5px] text-[#64748B]">
                                    {billingCycle === 'ANNUAL' ? t('al año') : t('al mes')}
                                  </div>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Opciones de suscripción Wompi o Prueba Inmediata */}
                      <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 space-y-2.5 text-xs">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2 font-semibold text-[#0B1F3A]">
                            <Sparkles size={14} className="text-[#1D4ED8]" />
                            <span>
                              {t('Incluye {{v0}} días de acceso inmediato para configurar tu negocio', {
                                v0: trialDays,
                              })}
                            </span>
                          </div>
                          {selectedPlan?.payment_url && (
                            <a
                              href={selectedPlan.payment_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] hover:underline"
                            >
                              <CreditCard size={13} /> {t('Pagar de una vez con Wompi')}
                              <ExternalLink size={11} />
                            </a>
                          )}
                        </div>
                        <p className="text-[#64748B] leading-relaxed">
                          {t(
                            'Si pagas en Wompi usando el mismo correo que registrarás en el siguiente paso, tu suscripción se activará automáticamente. También puedes empezar gratis ahora y pagar cuando desees desde Mi Plan.'
                          )}
                        </p>
                        <div>
                          <label className="block text-[10.5px] font-mono-num uppercase tracking-wider text-[#64748B] mb-1">
                            {t('Referencia o ID de pago Wompi (opcional, solo si ya pagaste)')}
                          </label>
                          <input
                            type="text"
                            value={wompiReference}
                            onChange={(e) => setWompiReference(e.target.value)}
                            className="editorial-input !py-2 !text-xs"
                            placeholder="Ej. 15113-1710000000-12345"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PASO 2: DATOS DEL TITULAR */}
                  {step === 1 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#52555E]">
                        <UserIcon size={14} className="text-[#1D4ED8]" />
                        <span>{t('2. Datos del propietario (para enviar tus credenciales)')}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[11px] font-mono-num uppercase tracking-[0.12em] font-semibold mb-1.5 text-[#52555E]">
                            {t('Nombres')} *
                          </label>
                          <input
                            type="text"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            className="editorial-input"
                            placeholder="Ej. Carlos Andrés"
                            autoComplete="given-name"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-mono-num uppercase tracking-[0.12em] font-semibold mb-1.5 text-[#52555E]">
                            {t('Apellidos')} *
                          </label>
                          <input
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            className="editorial-input"
                            placeholder="Ej. Ramírez Gómez"
                            autoComplete="family-name"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono-num uppercase tracking-[0.12em] font-semibold mb-1.5 text-[#52555E]">
                          {t('Correo electrónico corporativo')} *
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="editorial-input"
                          placeholder="gerencia@tuempresa.com"
                          autoComplete="email"
                        />
                        <p className="text-[11px] text-[#64748B] mt-1">
                          {t('A este correo enviaremos tu usuario, enlace propio y contraseña temporal.')}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[11px] font-mono-num uppercase tracking-[0.12em] font-semibold mb-1.5 text-[#52555E]">
                            {t('Teléfono / WhatsApp')} *
                          </label>
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="editorial-input"
                            placeholder="+57 300 000 0000"
                            autoComplete="tel"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-mono-num uppercase tracking-[0.12em] font-semibold mb-1.5 text-[#52555E]">
                            {t('Moneda principal')}
                          </label>
                          <select
                            value={currency}
                            onChange={(e) => setCurrency(e.target.value)}
                            className="editorial-input"
                          >
                            <option value="COP">COP · Peso Colombiano</option>
                            <option value="USD">USD · Dólar Estadounidense</option>
                            <option value="MXN">MXN · Peso Mexicano</option>
                            <option value="PEN">PEN · Sol Peruano</option>
                            <option value="CLP">CLP · Peso Chileno</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PASO 3: CONFIGURACIÓN DEL NEGOCIO Y SUBDOMINIO */}
                  {step === 2 && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#52555E]">
                        <Building2 size={14} className="text-[#1D4ED8]" />
                        <span>{t('3. Identidad de tu negocio y subdominio')}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[11px] font-mono-num uppercase tracking-[0.12em] font-semibold mb-1.5 text-[#52555E]">
                            {t('Nombre comercial de la empresa')} *
                          </label>
                          <input
                            type="text"
                            value={brandName}
                            onChange={(e) => setBrandName(e.target.value)}
                            className="editorial-input"
                            placeholder="Ej. AutoPartes del Caribe"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-mono-num uppercase tracking-[0.12em] font-semibold mb-1.5 text-[#52555E]">
                            {t('Nombre de la primera sede')} *
                          </label>
                          <input
                            type="text"
                            value={initialBusinessName}
                            onChange={(e) => setInitialBusinessName(e.target.value)}
                            className="editorial-input"
                            placeholder="Ej. Sede Principal"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-[11px] font-mono-num uppercase tracking-[0.12em] font-semibold mb-1.5 text-[#52555E]">
                            {t('Sector / Industria')}
                          </label>
                          <select
                            value={industryType}
                            onChange={(e) => {
                              setIndustryType(e.target.value);
                              const found = industries.find((i) => i.key === e.target.value);
                              if (found?.primary_color) setPrimaryColor(found.primary_color);
                            }}
                            className="editorial-input"
                          >
                            {industries.length > 0 ? (
                              industries.map((ind) => (
                                <option key={ind.key} value={ind.key}>
                                  {ind.label}
                                </option>
                              ))
                            ) : (
                              <>
                                <option value="REPUESTOS">Repuestos Automotrices / Motos</option>
                                <option value="GENERAL">Comercio General / Retail</option>
                              </>
                            )}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-mono-num uppercase tracking-[0.12em] font-semibold mb-1.5 text-[#52555E]">
                            {t('Ciudad')}
                          </label>
                          <input
                            type="text"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="editorial-input"
                            placeholder="Ej. Barranquilla, Bogotá, Medellín..."
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono-num uppercase tracking-[0.12em] font-semibold mb-1.5 text-[#52555E]">
                          {t('Dirección web propia de tu portal')} *
                        </label>
                        <div className="flex items-center rounded-xl border border-[#CBD5E1] bg-white focus-within:border-[#1D4ED8] focus-within:ring-2 focus-within:ring-[#1D4ED8]/15 overflow-hidden">
                          <span className="pl-3 text-[#64748B]">
                            <Globe size={15} />
                          </span>
                          <input
                            type="text"
                            value={slug}
                            onChange={(e) => {
                              setSlugTouched(true);
                              setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''));
                            }}
                            className="flex-1 min-w-0 px-2.5 py-2.5 text-sm bg-transparent outline-none font-mono-num text-[#0B1F3A]"
                            placeholder="miempresa"
                          />
                          <span className="px-3 py-2.5 bg-[#F8FAFC] border-l border-[#E2E8F0] text-xs font-mono-num text-[#64748B] shrink-0">
                            .{rootDomain}
                          </span>
                        </div>
                        <div className="mt-1.5 min-h-[18px] text-xs flex items-center gap-1.5">
                          {slugState.checking && (
                            <span className="text-slate-500 inline-flex items-center gap-1">
                              <Loader2 size={12} className="animate-spin" /> {t('Verificando disponibilidad...')}
                            </span>
                          )}
                          {!slugState.checking && slugState.available === true && (
                            <span className="text-emerald-600 font-medium inline-flex items-center gap-1">
                              <CheckCircle2 size={13} />
                              {t('Disponible: https://{{v0}}.{{v1}}', {
                                v0: slugifyText(slug),
                                v1: rootDomain,
                              })}
                            </span>
                          )}
                          {!slugState.checking && slugState.available === false && (
                            <span className="text-rose-600 font-medium inline-flex items-center gap-1">
                              <XCircle size={13} /> {slugState.reason || t('Subdominio no disponible')}
                            </span>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono-num uppercase tracking-[0.12em] font-semibold mb-1.5 text-[#52555E]">
                          {t('Color corporativo inicial')}
                        </label>
                        <div className="flex flex-wrap items-center gap-2">
                          {COLOR_PRESETS.map((c) => (
                            <button
                              key={c.hex}
                              type="button"
                              data-no-auto-icon="true"
                              onClick={() => setPrimaryColor(c.hex)}
                              title={c.label}
                              className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition cursor-pointer ${
                                primaryColor.toLowerCase() === c.hex.toLowerCase()
                                  ? 'border-[#0B1F3A] scale-110'
                                  : 'border-white shadow-xs hover:scale-105'
                              }`}
                              style={{ backgroundColor: c.hex }}
                            >
                              {primaryColor.toLowerCase() === c.hex.toLowerCase() && (
                                <Check size={14} className="text-white" strokeWidth={3} />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PASO 4: CONFIRMACIÓN, TÉRMINOS Y ENVÍO DE CREDENCIALES */}
                  {step === 3 && (
                    <div className="space-y-4">
                      <div className="text-xs font-semibold uppercase tracking-wider text-[#52555E]">
                        {t('4. Revisa tu registro y recibe tus credenciales')}
                      </div>

                      <div className="rounded-2xl bg-[#F4F8FF] border border-[#D3E2F7] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div>
                          <div className="text-[#64748B]">{t('Plan y ciclo')}</div>
                          <div className="font-semibold text-[#0B1F3A]">
                            {selectedPlan?.name} ·{' '}
                            {formatCop(displayPrice, selectedPlan?.currency)}/
                            {billingCycle === 'ANNUAL' ? t('año') : t('mes')}
                          </div>
                        </div>
                        <div>
                          <div className="text-[#64748B]">{t('Titular')}</div>
                          <div className="font-semibold text-[#0B1F3A]">
                            {firstName} {lastName}
                          </div>
                        </div>
                        <div>
                          <div className="text-[#64748B]">{t('Correo de credenciales')}</div>
                          <div className="font-semibold text-[#0B1F3A] break-all">{email}</div>
                        </div>
                        <div>
                          <div className="text-[#64748B]">{t('Empresa y sede inicial')}</div>
                          <div className="font-semibold text-[#0B1F3A]">
                            {brandName} ({initialBusinessName})
                          </div>
                        </div>
                        <div className="sm:col-span-2">
                          <div className="text-[#64748B]">{t('Portal propio')}</div>
                          <div className="font-mono-num font-semibold text-[#1D4ED8]">
                            https://{slugifyText(slug)}.{rootDomain}/login
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl bg-amber-50/80 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900 leading-relaxed">
                        {t(
                          'Al confirmar, crearemos tu entorno aislado y enviaremos una contraseña temporal segura a tu correo electrónico. En tu primer ingreso podrás definir tu contraseña personal.'
                        )}
                      </div>

                      <div className="space-y-2.5 text-xs text-[#334155]">
                        <label className="flex items-start gap-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={acceptTerms}
                            onChange={(e) => setAcceptTerms(e.target.checked)}
                            className="mt-0.5 rounded border-slate-300 text-[#1D4ED8]"
                          />
                          <span>
                            {t('Acepto los')}{' '}
                            <Link
                              to="/terminos"
                              target="_blank"
                              className="text-[#1D4ED8] font-semibold hover:underline"
                            >
                              {t('Términos de Servicio SaaS de 360PARTES')}
                            </Link>
                            .
                          </span>
                        </label>
                        <label className="flex items-start gap-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={acceptPrivacy}
                            onChange={(e) => setAcceptPrivacy(e.target.checked)}
                            className="mt-0.5 rounded border-slate-300 text-[#1D4ED8]"
                          />
                          <span>
                            {t('Autorizo el tratamiento de datos conforme a la')}{' '}
                            <button
                              type="button"
                              data-no-auto-icon="true"
                              onClick={() => setShowPrivacyModal(true)}
                              className="text-[#1D4ED8] font-semibold hover:underline cursor-pointer"
                            >
                              {t('Política de Privacidad (Ley 1581)')}
                            </button>
                            .
                          </span>
                        </label>
                      </div>
                    </div>
                  )}

                  {/* BOTONERA DE NAVEGACIÓN ENTRE PASOS */}
                  <div className="pt-2 flex items-center justify-between gap-3">
                    {step > 0 ? (
                      <button
                        type="button"
                        data-no-auto-icon="true"
                        onClick={() => setStep((s) => Math.max(0, s - 1))}
                        className="px-5 py-3 rounded-full border border-[#CBD5E1] hover:bg-slate-50 text-[#0B1F3A] font-semibold text-sm inline-flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <ArrowLeft size={15} /> {t('Anterior')}
                      </button>
                    ) : (
                      <Link
                        to="/login"
                        className="text-xs font-semibold text-[#64748B] hover:text-[#0B1F3A] transition"
                      >
                        {t('¿Ya tienes cuenta? Inicia sesión')}
                      </Link>
                    )}

                    {step < SIGNUP_STEPS.length - 1 ? (
                      <button
                        type="button"
                        data-no-auto-icon="true"
                        onClick={handleNext}
                        style={{
                          backgroundColor: primaryColor,
                          boxShadow: `0 12px 28px -10px color-mix(in srgb, ${primaryColor} 65%, transparent)`,
                        }}
                        className="px-6 py-3 rounded-full hover:brightness-110 text-white font-semibold text-sm inline-flex items-center gap-2 transition cursor-pointer"
                      >
                        {t('Continuar')} <ArrowRight size={15} />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={submitting || !acceptTerms || !acceptPrivacy}
                        style={{
                          backgroundColor: primaryColor,
                          boxShadow: `0 12px 28px -10px color-mix(in srgb, ${primaryColor} 65%, transparent)`,
                        }}
                        className="px-6 py-3.5 rounded-full hover:brightness-110 text-white font-semibold text-sm inline-flex items-center gap-2 disabled:opacity-55 transition cursor-pointer"
                      >
                        {submitting ? (
                          <>
                            <Loader2 size={15} className="animate-spin" />
                            {t('Creando cuenta...')}
                          </>
                        ) : (
                          <>
                            {t('Crear cuenta y enviar credenciales')}
                            <ArrowRight size={15} />
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </form>
              )}

              {/* Pie legal hermano de Login.tsx */}
              <div className="pt-4 border-t border-[#ECEAE4] flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#6B707C]">
                <button
                  type="button"
                  data-no-auto-icon="true"
                  onClick={() => setShowPrivacyModal(true)}
                  className="inline-flex items-center gap-1.5 text-[#1D4ED8] hover:underline font-medium cursor-pointer"
                >
                  <ShieldCheck size={13} className="text-emerald-500 shrink-0" />
                  <span>{t('Política de Datos (Ley 1581)')}</span>
                </button>
                <a
                  href={whatsappHelpUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#64748B] hover:text-emerald-700 transition"
                >
                  <MessageCircle size={13} /> {t('¿Dudas? WhatsApp opcional')}
                </a>
              </div>
            </>
          )}
        </div>
      </div>

      <PrivacyPolicyModal
        open={showPrivacyModal}
        brandName="360PARTES"
        onClose={() => setShowPrivacyModal(false)}
        onAccept={() => {
          setAcceptPrivacy(true);
          setShowPrivacyModal(false);
        }}
      />
    </div>
  );
}
