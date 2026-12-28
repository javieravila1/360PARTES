import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  CreditCard,
  ExternalLink,
  Globe,
  ImagePlus,
  LayoutTemplate,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  Palette,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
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

interface ThemePreset {
  key: string;
  label: string;
  primary_color: string;
  accent_color: string;
  background_color: string;
  surface_color: string;
  sidebar_color: string;
  dark_background_color: string;
  dark_surface_color: string;
}

interface SignupIntentData {
  intent_id: string;
  reference: string;
  status: 'PENDING_PAYMENT' | 'COMPLETED' | 'EXPIRED';
  plan_code: string;
  plan_name: string;
  billing_cycle: 'MONTHLY' | 'ANNUAL';
  expected_amount_cop: number;
  email: string;
  brand_name: string;
  slug: string;
  access_url: string;
  email_sent: boolean;
  wompi_tx_id: string | null;
  wompi_checkout_url: string | null;
  wompi_checkout_mode: string;
  support_whatsapp: string;
  expires_at: string | null;
  completed_at: string | null;
  verify_message?: string;
}

const SIGNUP_STEPS = [
  { id: 'plan', title: 'Plan' },
  { id: 'owner', title: 'Titular' },
  { id: 'business', title: 'Negocio' },
  { id: 'design', title: 'Diseño' },
  { id: 'payment', title: 'Pago' },
];

const FALLBACK_THEME_PRESETS: ThemePreset[] = [
  {
    key: 'industrial_steel',
    label: 'Acero Industrial',
    primary_color: '#0F4C81',
    accent_color: '#D97706',
    background_color: '#F4F5F7',
    surface_color: '#FFFFFF',
    sidebar_color: '#111827',
    dark_background_color: '#0B0F17',
    dark_surface_color: '#131A26',
  },
  {
    key: 'executive_cobalt',
    label: 'Cobalto Ejecutivo',
    primary_color: '#1D4ED8',
    accent_color: '#06B6D4',
    background_color: '#F4F8FF',
    surface_color: '#FFFFFF',
    sidebar_color: '#0B132B',
    dark_background_color: '#060B16',
    dark_surface_color: '#0F172A',
  },
  {
    key: 'emerald_precision',
    label: 'Esmeralda',
    primary_color: '#047857',
    accent_color: '#0284C7',
    background_color: '#F3F6F5',
    surface_color: '#FFFFFF',
    sidebar_color: '#0B1F1A',
    dark_background_color: '#07120F',
    dark_surface_color: '#0F221D',
  },
  {
    key: 'automotive_crimson',
    label: 'Carmesí',
    primary_color: '#BE123C',
    accent_color: '#F59E0B',
    background_color: '#F8F5F6',
    surface_color: '#FFFFFF',
    sidebar_color: '#1A0F14',
    dark_background_color: '#10080B',
    dark_surface_color: '#1B1015',
  },
  {
    key: 'graphite_amber',
    label: 'Grafito y Ámbar',
    primary_color: '#B45309',
    accent_color: '#0F766E',
    background_color: '#F5F5F4',
    surface_color: '#FFFFFF',
    sidebar_color: '#1C1917',
    dark_background_color: '#0C0A09',
    dark_surface_color: '#1C1917',
  },
];

const FONT_OPTIONS = [
  { key: 'albert', label: 'Albert Sans', stack: '"Albert Sans", sans-serif' },
  { key: 'inter', label: 'Inter', stack: '"Inter", sans-serif' },
  { key: 'jakarta', label: 'Plus Jakarta', stack: '"Plus Jakarta Sans", sans-serif' },
  { key: 'dm', label: 'DM Sans', stack: '"DM Sans", sans-serif' },
  { key: 'ibm', label: 'IBM Plex', stack: '"IBM Plex Sans", sans-serif' },
  { key: 'outfit', label: 'Outfit', stack: '"Outfit", sans-serif' },
  { key: 'space', label: 'Space Grotesk', stack: '"Space Grotesk", sans-serif' },
  { key: 'lora', label: 'Lora Editorial', stack: '"Lora", Georgia, serif' },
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
  if (!amount) return '$0';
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
  const [searchParams, setSearchParams] = useSearchParams();
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const initialPlanParam = (searchParams.get('plan') || '').trim().toUpperCase();
  const initialBusinessParam = (searchParams.get('negocio') || '').trim();
  const initialCycleParam =
    (searchParams.get('ciclo') || '').trim().toUpperCase() === 'ANNUAL' ? 'ANNUAL' : 'MONTHLY';
  const urlIntentId = (searchParams.get('intent') || '').trim();
  const urlWompiTxId = (searchParams.get('id') || '').trim();

  const [publicBrand, setPublicBrand] = useState<Partial<TenantBranding> | null>(null);
  // 0=Plan, 1=Titular, 2=Negocio, 3=Diseño, 4=Pago, 5=Listo
  const [step, setStep] = useState(0);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [plans, setPlans] = useState<PublicPlan[]>([]);
  const [industries, setIndustries] = useState<PublicIndustry[]>([]);
  const [themePresets, setThemePresets] = useState<ThemePreset[]>(FALLBACK_THEME_PRESETS);
  const [supportWhatsapp, setSupportWhatsapp] = useState('573103690094');
  const [rootDomain, setRootDomain] = useState(ROOT_DOMAIN);

  // Paso 1: Plan
  const [planCode, setPlanCode] = useState(initialPlanParam || 'PRO');
  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'ANNUAL'>(initialCycleParam);

  // Paso 2: Titular
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [currency, setCurrency] = useState('COP');

  // Paso 3: Negocio
  const [brandName, setBrandName] = useState(initialBusinessParam);
  const [brandSubtitle, setBrandSubtitle] = useState('');
  const [initialBusinessName, setInitialBusinessName] = useState(
    initialBusinessParam ? `${initialBusinessParam} · Sede Principal` : 'Sede Principal'
  );
  const [industryType, setIndustryType] = useState('REPUESTOS');
  const [city, setCity] = useState('');
  const [slug, setSlug] = useState(initialBusinessParam ? slugifyText(initialBusinessParam) : '');
  const [slugTouched, setSlugTouched] = useState(false);

  // Paso 4: Personalización profunda antes de iniciar sesión
  const [designSubTab, setDesignSubTab] = useState<'identity' | 'interface'>('identity');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [selectedPresetKey, setSelectedPresetKey] = useState<string>('executive_cobalt');
  const [primaryColor, setPrimaryColor] = useState('#1D4ED8');
  const [accentColor, setAccentColor] = useState('#06B6D4');
  const [sidebarColor, setSidebarColor] = useState('#0B132B');
  const [backgroundColor, setBackgroundColor] = useState('#F4F8FF');
  const [surfaceColor, setSurfaceColor] = useState('#FFFFFF');
  const [darkBackgroundColor, setDarkBackgroundColor] = useState('#060B16');
  const [darkSurfaceColor, setDarkSurfaceColor] = useState('#0F172A');
  const [themeMode, setThemeMode] = useState<'system' | 'light' | 'dark'>('system');
  const [fontFamily, setFontFamily] = useState('albert');
  const [sidebarIconStyle, setSidebarIconStyle] = useState<'minimal' | 'filled' | 'badges' | 'stickers'>('stickers');
  const [borderRadius, setBorderRadius] = useState<'sharp' | 'md' | 'rounded'>('rounded');
  const [loginLayout, setLoginLayout] = useState<'split' | 'split_reversed' | 'centered'>('split');
  const [loginTheme, setLoginTheme] = useState<'light' | 'dark' | 'brand'>('light');
  const [loginHeadline, setLoginHeadline] = useState('');
  const [itemLabelSingular, setItemLabelSingular] = useState('Repuesto');
  const [itemLabelPlural, setItemLabelPlural] = useState('Repuestos');

  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  const [slugState, setSlugState] = useState<{
    checking: boolean;
    available: boolean | null;
    reason?: string;
  }>({ checking: false, available: null });

  // Paso 5 (Pago) y 6 (Listo)
  const [creatingIntent, setCreatingIntent] = useState(false);
  const [intentData, setIntentData] = useState<SignupIntentData | null>(null);
  const [paymentInitiated, setPaymentInitiated] = useState(Boolean(urlIntentId));
  const [showManualTx, setShowManualTx] = useState(false);
  const [manualTxId, setManualTxId] = useState('');
  const [verifyingTx, setVerifyingTx] = useState(false);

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
        if (Array.isArray(res.data.theme_presets) && res.data.theme_presets.length > 0) {
          setThemePresets(res.data.theme_presets);
        }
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

  // Reanudar si regresa desde Wompi con ?intent=<uuid>&id=<tx_id>
  useEffect(() => {
    if (!urlIntentId) return;
    let active = true;
    setPaymentInitiated(true);
    const qs = urlWompiTxId ? `?wompi_tx_id=${encodeURIComponent(urlWompiTxId)}` : '';
    apiClient
      .get<SignupIntentData>(`/public/signup/intent/${encodeURIComponent(urlIntentId)}/status${qs}`)
      .then((res) => {
        if (!active || !res.data) return;
        setIntentData(res.data);
        setPlanCode(res.data.plan_code);
        setBillingCycle(res.data.billing_cycle);
        setStep(res.data.status === 'COMPLETED' ? 5 : 4);
        if (res.data.status === 'COMPLETED') {
          toast.success(t('¡Pago confirmado! Tus credenciales fueron enviadas al correo.'));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [urlIntentId, urlWompiTxId, t]);

  // Polling automático solo cuando está en Paso 5 (Pago) y el usuario ya inició pago o volvió de Wompi
  useEffect(() => {
    if (step !== 4 || !paymentInitiated || !intentData?.intent_id || intentData.status !== 'PENDING_PAYMENT') {
      return;
    }
    let cancelled = false;
    const timer = window.setInterval(() => {
      apiClient
        .get<SignupIntentData>(`/public/signup/intent/${encodeURIComponent(intentData.intent_id)}/status`)
        .then((res) => {
          if (cancelled || !res.data) return;
          setIntentData(res.data);
          if (res.data.status === 'COMPLETED') {
            setStep(5);
            toast.success(t('¡Pago confirmado! Hemos enviado tus credenciales a tu correo.'));
          }
        })
        .catch(() => {});
    }, 3000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [step, paymentInitiated, intentData?.intent_id, intentData?.status, t]);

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
    ? 'w-full px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition'
    : 'w-full px-3.5 py-2 rounded-xl bg-white border border-[#CBD5E1] text-sm text-[#0B1F3A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 transition';

  const labelClass = `block text-[10.5px] font-mono-num uppercase tracking-[0.11em] font-semibold mb-1 ${
    isDark ? 'text-slate-400' : 'text-[#475569]'
  }`;

  const whatsappHelpUrl = `https://wa.me/${supportWhatsapp.replace(/\D/g, '') || '573103690094'}?text=${encodeURIComponent(
    'Hola, estoy realizando mi suscripción en 360PARTES y quiero hacer una consulta.'
  )}`;

  const applyThemePreset = (preset: ThemePreset) => {
    setSelectedPresetKey(preset.key);
    setPrimaryColor(preset.primary_color);
    setAccentColor(preset.accent_color);
    setSidebarColor(preset.sidebar_color);
    setBackgroundColor(preset.background_color);
    setSurfaceColor(preset.surface_color);
    setDarkBackgroundColor(preset.dark_background_color);
    setDarkSurfaceColor(preset.dark_surface_color);
  };

  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      toast.warning(t('El logo supera el máximo permitido (3 MB).'));
      return;
    }
    setUploadingLogo(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await apiClient.post<{ url: string }>('/public/signup/upload-logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.url) {
        setLogoUrl(res.data.url);
        toast.success(t('Logo cargado correctamente'));
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo subir el logo.'));
    } finally {
      setUploadingLogo(false);
      if (logoInputRef.current) logoInputRef.current.value = '';
    }
  };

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
    if (targetStep === 3) {
      if (!acceptTerms || !acceptPrivacy) {
        toast.warning(
          t('Acepta los Términos de Servicio SaaS y la Política de Datos para pasar al pago.')
        );
        return false;
      }
      return true;
    }
    return true;
  };

  const handleProceedToPayment = async () => {
    if (!validateStep(3) || !selectedPlan) return;
    setCreatingIntent(true);
    try {
      const res = await apiClient.post<SignupIntentData>('/public/signup/intent', {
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
        branding: {
          brand_subtitle: brandSubtitle.trim() || null,
          logo_url: logoUrl,
          primary_color: primaryColor,
          accent_color: accentColor,
          sidebar_color: sidebarColor,
          background_color: backgroundColor,
          surface_color: surfaceColor,
          dark_background_color: darkBackgroundColor,
          dark_surface_color: darkSurfaceColor,
          theme_mode: themeMode,
          font_family: fontFamily,
          sidebar_icon_style: sidebarIconStyle,
          border_radius: borderRadius,
          login_layout: loginLayout,
          login_theme: loginTheme,
          login_headline: loginHeadline.trim() || null,
          item_label_singular: itemLabelSingular.trim() || null,
          item_label_plural: itemLabelPlural.trim() || null,
        },
        accept_terms: acceptTerms,
        accept_privacy: acceptPrivacy,
      });
      setIntentData(res.data);
      setPaymentInitiated(false);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('intent', res.data.intent_id);
      setSearchParams(nextParams, { replace: true });

      if (res.data.status === 'COMPLETED') {
        setStep(5);
        toast.success(t('¡Pago ya confirmado! Tus credenciales fueron enviadas a tu correo.'));
      } else {
        setStep(4);
      }
    } catch (err: any) {
      toast.error(
        err?.response?.data?.detail || t('No pudimos iniciar el proceso de pago. Verifica tus datos.')
      );
    } finally {
      setCreatingIntent(false);
    }
  };

  const handleNext = () => {
    if (step === 3) {
      void handleProceedToPayment();
      return;
    }
    if (!validateStep(step)) return;
    setStep((s) => Math.min(3, s + 1));
  };

  const handleStepClick = (idx: number) => {
    if (step === 5) return;
    if (idx === 4 && !intentData) {
      if (validateStep(0) && validateStep(1) && validateStep(2) && validateStep(3)) {
        void handleProceedToPayment();
      }
      return;
    }
    if (idx < step) {
      setStep(idx);
      return;
    }
    for (let i = step; i < idx; i += 1) {
      if (!validateStep(i)) return;
    }
    setStep(idx);
  };

  const handleVerifyPaymentNow = async (txOverride?: string) => {
    if (!intentData?.intent_id) return;
    setVerifyingTx(true);
    setPaymentInitiated(true);
    try {
      const txClean = (txOverride ?? manualTxId).trim();
      const qs = txClean ? `?wompi_tx_id=${encodeURIComponent(txClean)}` : '';
      const res = await apiClient.get<SignupIntentData>(
        `/public/signup/intent/${encodeURIComponent(intentData.intent_id)}/status${qs}`
      );
      setIntentData(res.data);
      if (res.data.status === 'COMPLETED') {
        setStep(5);
        toast.success(t('¡Pago verificado! Enviamos tus credenciales al correo electrónico.'));
      } else if (res.data.verify_message) {
        toast.info(res.data.verify_message);
      } else {
        toast.info(t('Aún no recibimos confirmación de Wompi. Si acabas de pagar, espera unos segundos.'));
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No pudimos verificar el estado del pago.'));
    } finally {
      setVerifyingTx(false);
    }
  };

  const copyText = (value: string, label: string) => {
    navigator.clipboard?.writeText(value).then(() => {
      toast.success(t('{{v0}} copiado al portapapeles', { v0: label }));
    });
  };

  const displayPrice = intentData
    ? intentData.expected_amount_cop
    : selectedPlan
      ? billingCycle === 'ANNUAL'
        ? selectedPlan.annual_price
        : selectedPlan.monthly_price
      : 0;

  const previewFontStack =
    FONT_OPTIONS.find((f) => f.key === fontFamily)?.stack || FONT_OPTIONS[0].stack;
  const previewRadiusClass =
    borderRadius === 'sharp' ? 'rounded-md' : borderRadius === 'md' ? 'rounded-xl' : 'rounded-2xl';
  const previewBtnRadius =
    borderRadius === 'sharp' ? 'rounded-md' : borderRadius === 'md' ? 'rounded-lg' : 'rounded-full';
  const previewBrandLabel = brandName.trim() || 'Tu Empresa';
  const previewSubLabel =
    brandSubtitle.trim() || (city.trim() ? `Gestión comercial · ${city.trim()}` : 'Gestión comercial en la nube');
  const previewSlugLabel = `${slugifyText(slug) || 'tuempresa'}.${rootDomain}/login`;

  return (
    <div
      style={{ backgroundColor: pageBgColor }}
      className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12"
    >
      {/* COLUMNA IZQUIERDA (lg:col-span-7 — IDENTIDAD + LIVE PREVIEW EN PASO DISEÑO) */}
      <div
        style={{ backgroundColor: isBrandTheme ? brandPrimary : isDark ? darkBg : lightBg }}
        className={`hidden lg:flex lg:col-span-7 flex-col justify-between p-12 xl:p-16 relative overflow-hidden ${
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
              className="w-11 h-11 object-contain rounded-xl transition-transform duration-200 group-hover:scale-105"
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
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-semibold transition ${
              isDarkHero
                ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
                : 'bg-white hover:bg-[#F4F8FF] border-[#C4D7F2] text-[#0B1F3A]'
            }`}
          >
            <ArrowLeft size={13} /> {t('Volver al inicio')}
          </Link>
        </div>

        {/* Contenido central: en Paso 3 (Diseño) muestra VISTA PREVIA EN VIVO de su plataforma */}
        <div className="relative z-10 max-w-xl space-y-5">
          {step === 3 ? (
            <>
              <div
                className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full border text-[11px] font-mono-num uppercase tracking-[0.14em] ${
                  isDarkHero
                    ? 'bg-white/10 border-white/20 text-white/90'
                    : 'bg-white border-[#D3E2F7] text-[#52555E]'
                }`}
              >
                <Sparkles size={12} style={{ color: primaryColor }} />
                {t('Vista previa en vivo de tu portal')}
              </div>

              <h1 className="text-3xl xl:text-4xl font-semibold tracking-[-0.035em] leading-[1.1]">
                {t('Así lucirá tu plataforma desde el primer ingreso.')}
              </h1>

              {/* MINI MOCKUP EN VIVO DEL LOGIN + SIDEBAR PERSONALIZADOS */}
              <div
                style={{ fontFamily: previewFontStack }}
                className="rounded-2xl overflow-hidden border border-[#C4D7F2] shadow-[0_24px_60px_-24px_rgba(11,31,58,0.32)] bg-white"
              >
                {/* Barra de navegador falsa */}
                <div className="px-3.5 py-2 bg-[#0F172A] text-slate-300 flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                  </div>
                  <div className="px-3 py-0.5 rounded-full bg-white/10 font-mono-num text-[10.5px] text-slate-200 truncate">
                    https://{previewSlugLabel}
                  </div>
                  <span className="text-[10px] text-slate-400 uppercase">{themeMode}</span>
                </div>

                {/* Preview del Login configurado */}
                <div
                  style={{
                    backgroundColor:
                      loginTheme === 'dark'
                        ? darkBackgroundColor
                        : loginTheme === 'brand'
                          ? primaryColor
                          : backgroundColor,
                    color: loginTheme === 'light' ? '#0B1F3A' : '#FFFFFF',
                  }}
                  className={`p-5 min-h-[250px] grid gap-4 items-center ${
                    loginLayout === 'centered' ? 'grid-cols-1 place-items-center' : 'grid-cols-12'
                  }`}
                >
                  {loginLayout !== 'centered' && (
                    <div
                      className={`col-span-6 space-y-2.5 ${
                        loginLayout === 'split_reversed' ? 'order-2' : 'order-1'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <img
                          src={logoUrl || '/logo.png'}
                          alt={previewBrandLabel}
                          className="w-8 h-8 rounded-lg object-contain bg-white/90 p-0.5"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{previewBrandLabel}</div>
                          <div className="text-[9.5px] opacity-75 truncate">{previewSubLabel}</div>
                        </div>
                      </div>
                      <div className="text-base font-semibold leading-tight tracking-tight pt-1">
                        {loginHeadline.trim() || `Control total de tus ${itemLabelPlural.toLowerCase()} y ventas.`}
                      </div>
                      <div className="flex items-center gap-1.5 pt-1">
                        <span
                          style={{ backgroundColor: sidebarColor }}
                          className="px-2 py-1 rounded-md text-[9.5px] text-white/90 font-medium"
                        >
                          Menú · {sidebarIconStyle}
                        </span>
                        <span
                          style={{ backgroundColor: accentColor }}
                          className="px-2 py-1 rounded-md text-[9.5px] text-white font-semibold"
                        >
                          Acento
                        </span>
                      </div>
                    </div>
                  )}

                  <div
                    style={{
                      backgroundColor: loginTheme === 'dark' ? darkSurfaceColor : surfaceColor,
                      color: loginTheme === 'dark' ? '#F1F5F9' : '#0B1F3A',
                    }}
                    className={`${
                      loginLayout === 'centered'
                        ? 'w-full max-w-[260px]'
                        : loginLayout === 'split_reversed'
                          ? 'col-span-6 order-1'
                          : 'col-span-6 order-2'
                    } ${previewRadiusClass} p-4 border border-slate-200/30 shadow-md space-y-2.5`}
                  >
                    <div className="flex items-center gap-2">
                      <img
                        src={logoUrl || '/logo.png'}
                        alt={previewBrandLabel}
                        className="w-6 h-6 rounded object-contain"
                      />
                      <div className="text-xs font-bold truncate">{previewBrandLabel}</div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="h-6 rounded-lg bg-slate-400/15 border border-slate-400/20" />
                      <div className="h-6 rounded-lg bg-slate-400/15 border border-slate-400/20" />
                    </div>
                    <div
                      style={{ backgroundColor: primaryColor }}
                      className={`h-7 ${previewBtnRadius} flex items-center justify-center text-[10.5px] font-semibold text-white`}
                    >
                      Ingresar a {previewBrandLabel}
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div
                className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full border text-[11px] font-mono-num uppercase tracking-[0.14em] ${
                  isDarkHero
                    ? 'bg-white/10 border-white/20 text-white/90'
                    : 'bg-white border-[#D3E2F7] text-[#52555E]'
                }`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: isBrandTheme ? brandAccent : brandPrimary }}
                />
                {t('Suscripción en línea · Personalización incluida')}
              </div>

              <h1 className="text-4xl xl:text-[3rem] font-semibold tracking-[-0.04em] leading-[1.08]">
                {t('Suscríbete, diseña tu plataforma y recibe tus credenciales al instante.')}
              </h1>

              <p
                className={`text-[15px] leading-[1.65] max-w-md ${
                  isDarkHero ? 'text-white/80' : 'text-[#52555E]'
                }`}
              >
                {t(
                  'Elige tu plan, configura tu marca y login propios y completa el pago seguro con Wompi. En segundos activamos tu portal listo para operar.'
                )}
              </p>

              {selectedPlan && (
                <div
                  className={`rounded-2xl border p-5 space-y-3 ${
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
              )}
            </>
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

      {/* COLUMNA DERECHA (lg:col-span-5 — TARJETA PROPORCIÓN CUADRADA CON ESQUINAS REDONDEADAS) */}
      <div
        style={{ backgroundColor: formPanelBg }}
        className="lg:col-span-5 relative flex flex-col items-center justify-center p-5 sm:p-8"
      >
        {/* Cabecera móvil */}
        <div className="w-full max-w-[490px] flex lg:hidden items-center justify-between mb-4">
          <Link to="/" className="flex items-center gap-2">
            <img src={logoSrc} alt={platformName} className="w-8 h-8 object-contain rounded-lg" />
            <span className={`font-bold text-sm ${cardTextClass}`}>{platformName}</span>
          </Link>
          <Link to="/login" style={{ color: brandPrimary }} className="text-xs font-semibold hover:underline">
            {t('Iniciar sesión')}
          </Link>
        </div>

        <div
          style={{
            backgroundColor: cardBg,
            borderColor: cardBorderColor,
          }}
          className={`relative w-full max-w-[490px] min-h-[535px] rounded-[24px] p-6 sm:p-7 border shadow-[0_24px_60px_-24px_rgba(11,31,58,0.28)] flex flex-col justify-between gap-5 animate-modal-in ${cardTextClass}`}
        >
          {/* Cabecera + Stepper 5 pasos (Plan -> Titular -> Negocio -> Diseño -> Pago) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={logoUrl || logoSrc}
                  alt={platformName}
                  className="w-10 h-10 object-contain shrink-0 rounded-xl"
                />
                <div className="min-w-0">
                  <div
                    style={{ color: brandPrimary }}
                    className="text-[10px] font-mono-num uppercase tracking-[0.15em] font-semibold truncate"
                  >
                    {platformName} · {t('Suscripción')}
                  </div>
                  <h2 className="text-xl font-semibold tracking-[-0.025em] leading-tight truncate">
                    {step === 3
                      ? t('Personaliza tu plataforma')
                      : step === 4
                        ? t('Completa tu pago')
                        : step === 5
                          ? t('¡Cuenta activada!')
                          : t('Crea tu cuenta')}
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

            <nav
              aria-label={t('Pasos del proceso')}
              className={`px-3 py-2.5 rounded-2xl border ${
                isDark ? 'bg-slate-900/70 border-slate-800' : 'bg-[#F8FAFC] border-[#E2E8F0]'
              }`}
            >
              <ol className="flex items-center justify-between gap-1">
                {SIGNUP_STEPS.map((st, idx) => {
                  const isCompleted = idx < step || step === 5;
                  const isActive = idx === step && step < 5;
                  const disabled = step === 5;
                  return (
                    <li key={st.id} className="flex items-center flex-1 last:flex-none min-w-0">
                      <button
                        type="button"
                        data-no-auto-icon="true"
                        disabled={disabled}
                        onClick={() => handleStepClick(idx)}
                        className={`flex items-center gap-1 text-left min-w-0 ${
                          disabled ? 'cursor-default' : 'cursor-pointer'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center font-mono-num text-[10px] font-bold transition ${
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
                          {isCompleted ? <Check size={11} strokeWidth={3} /> : idx + 1}
                        </span>
                        <span
                          className={`text-[11px] font-semibold truncate ${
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
                          className={`flex-1 mx-1 h-[2px] rounded-full overflow-hidden min-w-[6px] ${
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

          {/* Cuerpo según paso activo */}
          {loadingCatalog && step < 4 ? (
            <div className="flex-1 py-12 flex flex-col items-center justify-center gap-2.5 text-xs text-slate-500">
              <Loader2 size={22} className="animate-spin" style={{ color: brandPrimary }} />
              <span>{t('Cargando planes disponibles...')}</span>
            </div>
          ) : step === 5 && intentData ? (
            /* ==================== PANTALLA DE ÉXITO ==================== */
            <div className="flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-3.5">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/12 border border-emerald-500/25 text-emerald-600 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={22} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-mono-num uppercase tracking-wider text-emerald-600 font-semibold">
                      {t('Pago aprobado · Plataforma lista')}
                    </div>
                    <p className={`text-xs mt-1 leading-relaxed ${cardSubTextClass}`}>
                      {intentData.email_sent
                        ? t('Enviamos tus credenciales a tu correo y aplicamos tu diseño personalizado.')
                        : t('Tu cuenta ya está activa y personalizada. Si no ves el correo en 2 minutos, escríbenos por WhatsApp.')}
                    </p>
                  </div>
                </div>

                <div
                  className={`rounded-2xl border p-4 space-y-2 text-xs ${
                    isDark ? 'bg-slate-900/70 border-slate-700' : 'bg-[#F8FAFC] border-[#E2E8F0]'
                  }`}
                >
                  <div
                    style={{ color: brandPrimary }}
                    className="flex items-center gap-1.5 text-[11px] font-mono-num uppercase tracking-wider font-semibold"
                  >
                    <Mail size={13} /> {t('Datos de tu cuenta')}
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className={cardSubTextClass}>{t('Correo:')}</span>
                    <span className="font-semibold break-all text-right">{intentData.email}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className={cardSubTextClass}>{t('Plan:')}</span>
                    <span className="font-semibold text-right">{intentData.plan_name}</span>
                  </div>
                  <div className="pt-1.5 border-t border-current/10">
                    <div className={`text-[11px] ${cardSubTextClass}`}>{t('Tu portal propio:')}</div>
                    <a
                      href={intentData.access_url}
                      style={{ color: brandPrimary }}
                      className="font-mono-num font-semibold hover:underline break-all"
                    >
                      {intentData.access_url}
                    </a>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <a
                  href={intentData.access_url}
                  style={{ backgroundColor: brandPrimary }}
                  className="w-full py-3 px-4 rounded-full hover:brightness-110 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
                >
                  {t('Ir a Iniciar Sesión')} <ArrowRight size={15} />
                </a>
                <a
                  href={whatsappHelpUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 text-center text-[11.5px] font-medium text-emerald-700 hover:underline flex items-center justify-center gap-1.5"
                >
                  <MessageCircle size={13} /> {t('¿Necesitas ayuda? Escríbenos por WhatsApp')}
                </a>
              </div>
            </div>
          ) : step === 4 && intentData ? (
            /* ==================== PASO 5: PAGO (SIN SPINNER CONFUSO ANTES DEL CLIC) ==================== */
            <div className="flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-3.5">
                <div
                  className={`rounded-2xl border p-4 space-y-2.5 text-xs ${
                    isDark ? 'bg-slate-900/70 border-slate-700' : 'bg-[#F8FAFC] border-[#E2E8F0]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-semibold ${cardSubTextClass}`}>{intentData.plan_name}</span>
                    <span className="text-base font-bold font-mono-num">
                      {formatCop(intentData.expected_amount_cop)} COP
                    </span>
                  </div>

                  <div className="pt-2 border-t border-current/10 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={cardSubTextClass}>{t('Correo de pago y credenciales:')}</span>
                      <button
                        type="button"
                        data-no-auto-icon="true"
                        onClick={() => copyText(intentData.email, t('Correo'))}
                        style={{ color: brandPrimary }}
                        className="inline-flex items-center gap-1 font-mono-num font-semibold hover:underline cursor-pointer"
                      >
                        <span className="truncate max-w-[165px]">{intentData.email}</span>
                        <Copy size={11} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={cardSubTextClass}>{t('Portal reservado:')}</span>
                      <span className="font-mono-num font-semibold">
                        {intentData.slug}.{rootDomain}
                      </span>
                    </div>
                  </div>
                </div>

                {intentData.wompi_checkout_url ? (
                  <a
                    href={intentData.wompi_checkout_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setPaymentInitiated(true)}
                    style={{
                      backgroundColor: brandPrimary,
                      boxShadow: `0 12px 28px -10px color-mix(in srgb, ${brandPrimary} 65%, transparent)`,
                    }}
                    className="w-full py-3.5 px-5 rounded-full hover:brightness-110 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
                  >
                    <CreditCard size={16} />
                    <span>
                      {t('Pagar {{v0}} con Wompi', {
                        v0: formatCop(intentData.expected_amount_cop),
                      })}
                    </span>
                    <ExternalLink size={13} />
                  </a>
                ) : (
                  <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                    {t('Pasarela en mantenimiento. Contáctanos por WhatsApp para activar tu cuenta.')}
                  </div>
                )}

                {/* Barra inteligente: antes del clic instruye claramente; tras ir a Wompi muestra verificación en vivo */}
                {paymentInitiated ? (
                  <div
                    className={`rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs ${
                      isDark
                        ? 'bg-sky-950/30 border-sky-800/60 text-sky-200'
                        : 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E3A8A]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Loader2 size={14} className="animate-spin shrink-0" />
                      <span className="truncate">
                        {t('Verificando confirmación automática de Wompi...')}
                      </span>
                    </div>
                    <button
                      type="button"
                      data-no-auto-icon="true"
                      disabled={verifyingTx}
                      onClick={() => void handleVerifyPaymentNow()}
                      className="inline-flex items-center gap-1 font-semibold hover:underline shrink-0 cursor-pointer"
                    >
                      <RefreshCw size={12} className={verifyingTx ? 'animate-spin' : ''} />
                      {t('Verificar')}
                    </button>
                  </div>
                ) : (
                  <div
                    className={`rounded-2xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                      isDark
                        ? 'bg-slate-900/50 border-slate-800 text-slate-300'
                        : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    {t(
                      'Haz clic en el botón superior para pagar en Wompi (Nequi, PSE, Bancolombia o tarjeta). Al aprobarse, activaremos tu portal personalizado y te enviaremos tus credenciales automáticamente.'
                    )}
                  </div>
                )}

                <div
                  className={`rounded-2xl border px-3.5 py-2.5 text-xs ${
                    isDark ? 'bg-slate-900/40 border-slate-800' : 'bg-white border-[#E2E8F0]'
                  }`}
                >
                  <button
                    type="button"
                    data-no-auto-icon="true"
                    onClick={() => setShowManualTx((v) => !v)}
                    className={`w-full flex items-center justify-between font-medium cursor-pointer ${cardSubTextClass}`}
                  >
                    <span>{t('¿Ya pagaste y tienes el ID de transacción Wompi?')}</span>
                    <ChevronDown
                      size={13}
                      className={`transition-transform ${showManualTx ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {showManualTx && (
                    <div className="mt-2 pt-2 border-t border-current/10 flex items-center gap-2">
                      <input
                        type="text"
                        data-no-auto-icon="true"
                        value={manualTxId}
                        onChange={(e) => setManualTxId(e.target.value)}
                        className={`${inputClass} !py-1.5 !text-xs flex-1`}
                        placeholder="Ej. 1618381-1798393615-13267"
                      />
                      <button
                        type="button"
                        data-no-auto-icon="true"
                        disabled={verifyingTx || !manualTxId.trim()}
                        onClick={() => void handleVerifyPaymentNow(manualTxId)}
                        style={{ backgroundColor: brandPrimary }}
                        className="px-3.5 py-1.5 rounded-full text-white text-xs font-semibold disabled:opacity-50 cursor-pointer shrink-0"
                      >
                        {t('Validar')}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] pt-1">
                <button
                  type="button"
                  data-no-auto-icon="true"
                  onClick={() => setStep(3)}
                  className={`inline-flex items-center gap-1 font-semibold hover:underline cursor-pointer ${cardSubTextClass}`}
                >
                  <ArrowLeft size={13} /> {t('Ajustar diseño o datos')}
                </button>
                <span className={`inline-flex items-center gap-1 ${cardSubTextClass}`}>
                  <Lock size={11} className="text-emerald-600" /> {t('Pago seguro Wompi')}
                </span>
              </div>
            </div>
          ) : (
            /* ==================== PASOS 1, 2, 3 Y 4 DEL FORMULARIO ==================== */
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleNext();
              }}
              className="flex-1 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                {/* PASO 1: PLAN */}
                {step === 0 && (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-mono-num uppercase tracking-wider font-semibold ${cardSubTextClass}`}
                      >
                        {t('Elige tu plan')}
                      </span>
                      <div
                        className={`inline-flex rounded-full p-0.5 border ${
                          isDark ? 'bg-slate-900 border-slate-700' : 'bg-[#F1F5F9] border-[#E2E8F0]'
                        }`}
                      >
                        <button
                          type="button"
                          data-no-auto-icon="true"
                          onClick={() => setBillingCycle('MONTHLY')}
                          className={`px-3 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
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
                          className={`px-3 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer inline-flex items-center gap-1 ${
                            billingCycle === 'ANNUAL'
                              ? isDark
                                ? 'bg-slate-800 text-sky-400'
                                : 'bg-white text-[#1D4ED8] shadow-2xs'
                              : 'text-slate-500'
                          }`}
                        >
                          {t('Anual')}
                          <span className="text-[9.5px] px-1.5 rounded-full bg-emerald-500/15 text-emerald-600">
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
                            className={`w-full text-left rounded-2xl px-4 py-3 border transition cursor-pointer ${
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
                                  className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                                    isSelected
                                      ? 'text-white border-transparent'
                                      : isDark
                                        ? 'border-slate-600'
                                        : 'border-slate-300'
                                  }`}
                                  style={isSelected ? { backgroundColor: brandPrimary } : undefined}
                                >
                                  {isSelected && <Check size={10} strokeWidth={3} />}
                                </span>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="font-semibold text-[13.5px] leading-tight">
                                      {p.name}
                                    </span>
                                    {p.code === 'PRO' && (
                                      <span
                                        style={{ backgroundColor: brandPrimary }}
                                        className="px-2 py-0.5 rounded-full text-[9.5px] font-semibold text-white uppercase tracking-wide"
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
                                  {p.code === 'ENTERPRISE' && (
                                    <span className="text-[10px] font-normal uppercase tracking-wider text-sky-400 mr-1">
                                      {t('Desde')}
                                    </span>
                                  )}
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
                        {t('A este correo enviaremos tus credenciales al aprobarse el pago.')}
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
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2.5">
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

                    <div>
                      <label className={labelClass}>{t('Subtítulo o eslogan (opcional)')}</label>
                      <input
                        type="text"
                        data-no-auto-icon="true"
                        value={brandSubtitle}
                        onChange={(e) => setBrandSubtitle(e.target.value)}
                        className={inputClass}
                        placeholder="Ej. Repuestos originales y mayoristas"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className={labelClass}>{t('Sector')}</label>
                        <select
                          data-no-auto-icon="true"
                          value={industryType}
                          onChange={(e) => {
                            setIndustryType(e.target.value);
                            const found = industries.find((i) => i.key === e.target.value);
                            if (found) {
                              if (found.primary_color) setPrimaryColor(found.primary_color);
                              if (found.item_singular) setItemLabelSingular(found.item_singular);
                              if (found.item_plural) setItemLabelPlural(found.item_plural);
                            }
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
                        className={`flex items-center rounded-xl border overflow-hidden focus-within:ring-2 ${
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
                          className="flex-1 min-w-0 px-2 py-2 text-sm bg-transparent outline-none font-mono-num"
                          placeholder="miempresa"
                        />
                        <span
                          className={`px-2.5 py-2 border-l text-[11px] font-mono-num shrink-0 ${
                            isDark
                              ? 'bg-slate-800 border-slate-700 text-slate-400'
                              : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                          }`}
                        >
                          .{rootDomain}
                        </span>
                      </div>
                      <div className="mt-1 min-h-[15px] text-[11px] flex items-center gap-1">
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
                  </div>
                )}

                {/* PASO 4: PERSONALIZACIÓN PROFUNDA ANTES DE INICIAR SESIÓN */}
                {step === 3 && (
                  <div className="space-y-3">
                    {/* Sub-tabs compactos dentro del paso de diseño */}
                    <div
                      className={`grid grid-cols-2 gap-1 p-1 rounded-full border ${
                        isDark ? 'bg-slate-900 border-slate-800' : 'bg-[#F1F5F9] border-[#E2E8F0]'
                      }`}
                    >
                      <button
                        type="button"
                        data-no-auto-icon="true"
                        onClick={() => setDesignSubTab('identity')}
                        className={`py-1.5 px-3 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          designSubTab === 'identity'
                            ? isDark
                              ? 'bg-slate-800 text-white'
                              : 'bg-white text-[#0B1F3A] shadow-2xs'
                            : 'text-slate-500'
                        }`}
                      >
                        <Palette size={13} /> {t('Marca y Colores')}
                      </button>
                      <button
                        type="button"
                        data-no-auto-icon="true"
                        onClick={() => setDesignSubTab('interface')}
                        className={`py-1.5 px-3 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          designSubTab === 'interface'
                            ? isDark
                              ? 'bg-slate-800 text-white'
                              : 'bg-white text-[#0B1F3A] shadow-2xs'
                            : 'text-slate-500'
                        }`}
                      >
                        <LayoutTemplate size={13} /> {t('Login e Interfaz')}
                      </button>
                    </div>

                    {designSubTab === 'identity' ? (
                      <div className="space-y-3">
                        {/* Subir logo de empresa */}
                        <div
                          className={`rounded-2xl border p-3 flex items-center justify-between gap-3 ${
                            isDark ? 'bg-slate-900/50 border-slate-800' : 'bg-[#F8FAFC] border-[#E2E8F0]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={logoUrl || '/logo.png'}
                              alt="Logo"
                              className="w-10 h-10 rounded-xl object-contain bg-white border border-slate-200 p-1 shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold truncate">
                                {logoUrl ? t('Logo personalizado listo') : t('Logo de tu empresa')}
                              </div>
                              <div className={`text-[10.5px] truncate ${cardSubTextClass}`}>
                                {t('PNG, JPG o WebP (máx. 3 MB)')}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <input
                              ref={logoInputRef}
                              type="file"
                              accept="image/png,image/jpeg,image/webp,image/gif"
                              onChange={handleLogoFileChange}
                              className="hidden"
                            />
                            <button
                              type="button"
                              data-no-auto-icon="true"
                              disabled={uploadingLogo}
                              onClick={() => logoInputRef.current?.click()}
                              className={`px-3 py-1.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                                isDark
                                  ? 'border-slate-700 hover:bg-slate-800 text-white'
                                  : 'border-[#CBD5E1] bg-white hover:bg-slate-50 text-[#0B1F3A]'
                              }`}
                            >
                              {uploadingLogo ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : (
                                <ImagePlus size={12} />
                              )}
                              {logoUrl ? t('Cambiar') : t('Subir')}
                            </button>
                            {logoUrl && (
                              <button
                                type="button"
                                data-no-auto-icon="true"
                                onClick={() => setLogoUrl(null)}
                                className="p-1.5 rounded-full text-rose-500 hover:bg-rose-50 cursor-pointer"
                                title={t('Quitar logo')}
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Paletas predefinidas del sistema */}
                        <div>
                          <label className={labelClass}>{t('Paleta de marca')}</label>
                          <div className="grid grid-cols-5 gap-1.5">
                            {themePresets.slice(0, 5).map((preset) => {
                              const active = selectedPresetKey === preset.key;
                              return (
                                <button
                                  key={preset.key}
                                  type="button"
                                  data-no-auto-icon="true"
                                  onClick={() => applyThemePreset(preset)}
                                  title={preset.label}
                                  className={`p-2 rounded-xl border text-center transition cursor-pointer ${
                                    active
                                      ? 'border-[#1D4ED8] bg-[#EFF6FF]/70 shadow-2xs'
                                      : isDark
                                        ? 'border-slate-800 hover:border-slate-600'
                                        : 'border-[#E2E8F0] hover:border-[#93C5FD]'
                                  }`}
                                >
                                  <div className="flex items-center justify-center gap-1">
                                    <span
                                      className="w-4 h-4 rounded-full border border-white shadow-2xs"
                                      style={{ backgroundColor: preset.primary_color }}
                                    />
                                    <span
                                      className="w-3 h-3 rounded-full border border-white shadow-2xs"
                                      style={{ backgroundColor: preset.accent_color }}
                                    />
                                  </div>
                                  <div className="text-[9.5px] font-medium truncate mt-1">
                                    {preset.label.split(' ')[0]}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Colores a medida + Modo + Tipografía */}
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className={labelClass}>{t('Color primario / acento')}</label>
                            <div className="flex items-center gap-2">
                              <label className="flex-1 flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-[#CBD5E1] bg-white cursor-pointer">
                                <input
                                  type="color"
                                  value={primaryColor}
                                  onChange={(e) => {
                                    setSelectedPresetKey('custom');
                                    setPrimaryColor(e.target.value);
                                  }}
                                  className="w-5 h-5 rounded-full border-0 cursor-pointer bg-transparent"
                                />
                                <span className="text-[11px] font-mono-num text-[#0B1F3A]">
                                  {primaryColor.toUpperCase()}
                                </span>
                              </label>
                              <label className="flex-1 flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-[#CBD5E1] bg-white cursor-pointer">
                                <input
                                  type="color"
                                  value={accentColor}
                                  onChange={(e) => {
                                    setSelectedPresetKey('custom');
                                    setAccentColor(e.target.value);
                                  }}
                                  className="w-5 h-5 rounded-full border-0 cursor-pointer bg-transparent"
                                />
                                <span className="text-[11px] font-mono-num text-[#0B1F3A]">
                                  {accentColor.toUpperCase()}
                                </span>
                              </label>
                            </div>
                          </div>

                          <div>
                            <label className={labelClass}>{t('Tipografía')}</label>
                            <select
                              data-no-auto-icon="true"
                              value={fontFamily}
                              onChange={(e) => setFontFamily(e.target.value)}
                              className={inputClass}
                            >
                              {FONT_OPTIONS.map((f) => (
                                <option key={f.key} value={f.key}>
                                  {f.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className={labelClass}>{t('Modo visual predeterminado')}</label>
                          <div className="grid grid-cols-3 gap-1.5">
                            {(
                              [
                                { k: 'system', l: 'Automático' },
                                { k: 'light', l: 'Claro' },
                                { k: 'dark', l: 'Oscuro' },
                              ] as const
                            ).map((m) => (
                              <button
                                key={m.k}
                                type="button"
                                data-no-auto-icon="true"
                                onClick={() => setThemeMode(m.k)}
                                className={`py-1.5 rounded-full border text-xs font-semibold transition cursor-pointer ${
                                  themeMode === m.k
                                    ? 'text-white border-transparent'
                                    : isDark
                                      ? 'border-slate-700 text-slate-300'
                                      : 'border-[#DCE5F2] text-[#475569]'
                                }`}
                                style={themeMode === m.k ? { backgroundColor: primaryColor } : undefined}
                              >
                                {t(m.l)}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className={labelClass}>{t('Diseño del Login')}</label>
                            <select
                              data-no-auto-icon="true"
                              value={loginLayout}
                              onChange={(e) => setLoginLayout(e.target.value as any)}
                              className={inputClass}
                            >
                              <option value="split">{t('Dividido clásico')}</option>
                              <option value="split_reversed">{t('Dividido invertido')}</option>
                              <option value="centered">{t('Tarjeta centrada')}</option>
                            </select>
                          </div>
                          <div>
                            <label className={labelClass}>{t('Tema del Login')}</label>
                            <select
                              data-no-auto-icon="true"
                              value={loginTheme}
                              onChange={(e) => setLoginTheme(e.target.value as any)}
                              className={inputClass}
                            >
                              <option value="light">{t('Editorial Claro')}</option>
                              <option value="dark">{t('Oscuro Ejecutivo')}</option>
                              <option value="brand">{t('Color de Marca')}</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className={labelClass}>{t('Íconos del menú')}</label>
                            <select
                              data-no-auto-icon="true"
                              value={sidebarIconStyle}
                              onChange={(e) => setSidebarIconStyle(e.target.value as any)}
                              className={inputClass}
                            >
                              <option value="stickers">{t('Stickers Pro (Color)')}</option>
                              <option value="filled">{t('Color Relleno')}</option>
                              <option value="badges">{t('App Badges')}</option>
                              <option value="minimal">{t('Minimalista')}</option>
                            </select>
                          </div>
                          <div>
                            <label className={labelClass}>{t('Estilo de bordes')}</label>
                            <select
                              data-no-auto-icon="true"
                              value={borderRadius}
                              onChange={(e) => setBorderRadius(e.target.value as any)}
                              className={inputClass}
                            >
                              <option value="rounded">{t('Redondeado suave')}</option>
                              <option value="md">{t('Equilibrado')}</option>
                              <option value="sharp">{t('Preciso / Técnico')}</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className={labelClass}>{t('Frase de bienvenida en tu Login (opcional)')}</label>
                          <input
                            type="text"
                            data-no-auto-icon="true"
                            value={loginHeadline}
                            onChange={(e) => setLoginHeadline(e.target.value)}
                            className={inputClass}
                            placeholder={`Ej. Portal corporativo de ${previewBrandLabel}`}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className={labelClass}>{t('Artículo (singular)')}</label>
                            <input
                              type="text"
                              data-no-auto-icon="true"
                              value={itemLabelSingular}
                              onChange={(e) => setItemLabelSingular(e.target.value)}
                              className={inputClass}
                              placeholder="Producto / Repuesto"
                            />
                          </div>
                          <div>
                            <label className={labelClass}>{t('Artículos (plural)')}</label>
                            <input
                              type="text"
                              data-no-auto-icon="true"
                              value={itemLabelPlural}
                              onChange={(e) => setItemLabelPlural(e.target.value)}
                              className={inputClass}
                              placeholder="Productos / Repuestos"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Términos y Ley 1581 justo antes de pasar a Wompi */}
                    <div className="space-y-1.5 pt-1 text-[11.5px] border-t border-current/10">
                      <label className="flex items-start gap-2 cursor-pointer pt-1">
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
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between gap-3">
                  {step > 0 ? (
                    <button
                      type="button"
                      data-no-auto-icon="true"
                      onClick={() => setStep((s) => Math.max(0, s - 1))}
                      className={`px-4 py-2.5 rounded-full border font-semibold text-xs inline-flex items-center gap-1.5 transition cursor-pointer ${
                        isDark
                          ? 'border-slate-700 hover:bg-slate-800 text-slate-200'
                          : 'border-[#CBD5E1] hover:bg-slate-50 text-[#0B1F3A]'
                      }`}
                    >
                      <ArrowLeft size={14} /> {t('Anterior')}
                    </button>
                  ) : (
                    <span className={`text-[11px] inline-flex items-center gap-1 ${cardSubTextClass}`}>
                      <Lock size={11} className="text-emerald-600" /> {t('Pago seguro con Wompi')}
                    </span>
                  )}

                  <button
                    type="submit"
                    disabled={creatingIntent}
                    style={{
                      backgroundColor: brandPrimary,
                      boxShadow: `0 10px 24px -10px color-mix(in srgb, ${brandPrimary} 65%, transparent)`,
                    }}
                    className="px-6 py-2.5 rounded-full hover:brightness-110 text-white font-semibold text-sm inline-flex items-center gap-1.5 disabled:opacity-55 transition cursor-pointer"
                  >
                    {creatingIntent ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        {t('Preparando pago...')}
                      </>
                    ) : step === 3 ? (
                      <>
                        {t('Continuar al pago')} <ArrowRight size={15} />
                      </>
                    ) : (
                      <>
                        {t('Continuar')} <ArrowRight size={15} />
                      </>
                    )}
                  </button>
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
