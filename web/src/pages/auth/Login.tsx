import { useForm } from 'react-hook-form';
import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { getTenantSubdomain, ROOT_DOMAIN, sanitizeNextUrl } from '../../utils/routes';
import apiClient from '../../api/client';
import {
  useAuthStore,
  type LoginDesignConfig,
  type TenantBranding,
} from '../../store/authStore';
import { toast } from 'react-toastify';
import {
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  ArrowLeft,
  CreditCard,
  FileText,
  Layers,
} from 'lucide-react';
import PrivacyPolicyModal from '../../components/PrivacyPolicyModal';
import { useTranslation } from 'react-i18next';

const loginSchema = z.object({
  email: z.string().email('Correo inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
});

type LoginForm = z.infer<typeof loginSchema>;

export const DEFAULT_LOGIN_DESIGN: Required<LoginDesignConfig> = {
  layout: 'split',
  theme: 'light',
  background_style: 'photo',
  background_image_url: null,
  badge_text: 'Operación Multi-Sucursal',
  headline: 'Control preciso de tus inventarios, ventas y equipos.',
  description:
    'Centraliza múltiples sedes en una plataforma única: trazabilidad por lotes, pagos online omnicanales, facturación DIAN o Factus y auditoría completa.',
  form_title: 'Iniciar sesión',
  form_subtitle: 'Ingresa tus credenciales corporativas para operar tus sedes.',
  button_text: 'Ingresar a la plataforma',
  show_feature_cards: true,
};

export function resolveLoginDesign(cfg?: LoginDesignConfig | null): Required<LoginDesignConfig> {
  return {
    layout: cfg?.layout || DEFAULT_LOGIN_DESIGN.layout,
    theme: cfg?.theme || DEFAULT_LOGIN_DESIGN.theme,
    background_style: cfg?.background_style || DEFAULT_LOGIN_DESIGN.background_style,
    background_image_url: cfg?.background_image_url || null,
    badge_text: cfg?.badge_text || DEFAULT_LOGIN_DESIGN.badge_text,
    headline: cfg?.headline || DEFAULT_LOGIN_DESIGN.headline,
    description: cfg?.description || DEFAULT_LOGIN_DESIGN.description,
    form_title: cfg?.form_title || DEFAULT_LOGIN_DESIGN.form_title,
    form_subtitle: cfg?.form_subtitle || DEFAULT_LOGIN_DESIGN.form_subtitle,
    button_text: cfg?.button_text || DEFAULT_LOGIN_DESIGN.button_text,
    show_feature_cards:
      cfg?.show_feature_cards !== undefined
        ? Boolean(cfg.show_feature_cards)
        : DEFAULT_LOGIN_DESIGN.show_feature_cards,
  };
}

export default function Login() {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [publicBrand, setPublicBrand] = useState<Partial<TenantBranding> | null>(null);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextUrl = sanitizeNextUrl(searchParams.get('next'));
  const setAuthenticated = useAuthStore((state) => state.setAuthenticated);
  const fetchMe = useAuthStore((state) => state.fetchMe);

  const tenantSubdomain = getTenantSubdomain();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = tenantSubdomain || params.get('org') || params.get('tenant') || '';
    const ownerId = params.get('owner') || '';
    const query = slug
      ? `?slug=${encodeURIComponent(slug)}`
      : ownerId
        ? `?owner_id=${encodeURIComponent(ownerId)}`
        : '';

    apiClient
      .get(`/settings/public/branding${query}`)
      .then((res) => {
        if (res.data?.branding) {
          setPublicBrand(res.data.branding);
          if (res.data.found && res.data.branding.brand_name) {
            document.title = `Iniciar Sesión · ${res.data.branding.brand_name}`;
          }
          if (res.data.branding.logo_url) {
            const link: HTMLLinkElement =
              document.querySelector("link[rel*='icon']") || document.createElement('link');
            link.rel = 'icon';
            link.href = res.data.branding.logo_url;
            if (!link.parentNode) document.head.appendChild(link);
          }
        }
      })
      .catch(() => {});
  }, [tenantSubdomain]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    try {
      const formData = new URLSearchParams();
      formData.append('username', data.email.trim());
      formData.append('password', data.password.trim());

      const loginRes = await apiClient.post<{
        access_token: string;
        token_type: string;
        handoff_code?: string | null;
        handoff_origin?: string | null;
      }>('/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });

      // Si el usuario pertenece a otro subdominio/host, transferir sesión mediante código efímero
      // sin sobrescribir la sesión ni localStorage del origen actual (permite SuperAdmin + Dueño en paralelo).
      if (loginRes.data?.handoff_code && loginRes.data?.handoff_origin) {
        const qs = new URLSearchParams({ code: loginRes.data.handoff_code });
        if (nextUrl) qs.set('next', nextUrl);
        window.location.replace(`${loginRes.data.handoff_origin}/auth-handoff?${qs.toString()}`);
        return;
      }

      setAuthenticated(true);
      const me = await fetchMe();
      toast.success(t('Sesión iniciada correctamente'));
      const safeNextUrl =
        nextUrl && (!nextUrl.startsWith('/superadmin') || me?.is_superadmin)
          ? nextUrl
          : null;
      const targetPath =
        safeNextUrl ||
        (me?.is_superadmin
          ? '/superadmin'
          : me?.is_staff_only
            ? '/availability'
            : '/businesses');

      navigate(targetPath, { replace: true });
    } catch (error: any) {
      toast.error(error.response?.data?.detail || t('Error al iniciar sesión'));
    }
  };

  const design = resolveLoginDesign(publicBrand?.login_config);
  const brandName =
    publicBrand?.brand_name || (tenantSubdomain ? tenantSubdomain.toUpperCase() : '360PARTES');
  const brandSubtitle = publicBrand?.brand_subtitle || t('Cloud ERP · Gestión Comercial');
  const logoSrc = publicBrand?.logo_url || '/logo.png';
  const primaryColor = publicBrand?.primary_color || '#1D4ED8';
  const accentColor = publicBrand?.accent_color || '#D97706';

  const isDark = design.theme === 'dark';
  const isBrandTheme = design.theme === 'brand';
  const isDarkHero = isDark || isBrandTheme;
  const isCentered = design.layout === 'centered';
  const isReversed = design.layout === 'split_reversed';

  const lightBg = publicBrand?.background_color || '#F4F8FF';
  const lightSurface = publicBrand?.surface_color || '#FFFFFF';
  const darkBg = publicBrand?.dark_background_color || '#060B16';
  const darkSurface = publicBrand?.dark_surface_color || '#0F172A';

  const pageBgColor = isDark ? darkBg : isBrandTheme ? primaryColor : lightBg;
  const formPanelBg = isDark ? darkBg : lightBg;
  const cardBg = isDark ? darkSurface : lightSurface;
  const cardTextClass = isDark ? 'text-slate-100' : 'text-[#0B1F3A]';
  const cardSubTextClass = isDark ? 'text-slate-400' : 'text-[#52555E]';
  const cardBorderStyle = isDark
    ? 'rgba(255, 255, 255, 0.12)'
    : `color-mix(in srgb, ${primaryColor} 18%, #D3E2F7)`;

  const bgPhotoUrl = design.background_image_url || '/images/auth-bg.webp';

  const heroBackgroundStyle: React.CSSProperties =
    design.background_style === 'gradient'
      ? {
          backgroundColor: isDarkHero ? darkBg : lightBg,
          backgroundImage: isBrandTheme
            ? `radial-gradient(900px 560px at 12% 10%, color-mix(in srgb, ${accentColor} 38%, transparent), transparent 65%), linear-gradient(135deg, ${primaryColor} 0%, color-mix(in srgb, ${primaryColor} 55%, #071124) 100%)`
            : isDark
              ? `radial-gradient(850px 540px at 15% 12%, color-mix(in srgb, ${primaryColor} 42%, transparent), transparent 65%), radial-gradient(700px 520px at 88% 85%, color-mix(in srgb, ${accentColor} 22%, transparent), transparent 65%), linear-gradient(155deg, ${darkBg} 0%, #0B1528 100%)`
              : `radial-gradient(850px 540px at 15% 12%, color-mix(in srgb, ${primaryColor} 22%, transparent), transparent 65%), radial-gradient(700px 520px at 88% 85%, color-mix(in srgb, ${accentColor} 18%, transparent), transparent 65%), ${lightBg}`,
        }
      : design.background_style === 'solid'
        ? {
            backgroundColor: isBrandTheme ? primaryColor : isDark ? darkBg : lightBg,
          }
        : {
            backgroundColor: isBrandTheme ? primaryColor : isDark ? darkBg : lightBg,
          };

  const renderFormCard = () => (
    <div
      style={{
        backgroundColor: cardBg,
        borderColor: cardBorderStyle,
      }}
      className={`relative w-full max-w-[430px] rounded-[24px] p-7 sm:p-9 border shadow-[0_24px_60px_-24px_rgba(11,31,58,0.28)] space-y-6 animate-modal-in ${cardTextClass}`}
    >
      <div className="flex items-center gap-3.5">
        <img src={logoSrc} alt={brandName} className="w-12 h-12 object-contain shrink-0 rounded-xl" />
        <div className="min-w-0">
          <div
            style={{ color: primaryColor }}
            className="text-[10.5px] font-mono-num uppercase tracking-[0.16em] font-semibold truncate"
          >
            {t('{{v0}} · Acceso', { v0: brandName })}</div>
          <h2 className="text-2xl font-semibold tracking-[-0.03em] leading-tight truncate">
            {design.form_title}
          </h2>
        </div>
      </div>

      <p className={`text-sm -mt-2 ${cardSubTextClass}`}>{design.form_subtitle}</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label
            className={`block text-[11px] font-mono-num uppercase tracking-[0.12em] font-semibold mb-1.5 ${cardSubTextClass}`}
          >
             {t('Correo electrónico')} </label>
          <input
            {...register('email')}
            type="email"
            autoComplete="email"
            className={isDark ? 'input-field' : 'editorial-input'}
            placeholder="usuario@empresa.com"
          />
          {errors.email && <p className="text-rose-500 text-xs mt-1">{t(errors.email.message || "")}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              className={`block text-[11px] font-mono-num uppercase tracking-[0.12em] font-semibold ${cardSubTextClass}`}
            >
               {t('Contraseña')} </label>
            <Link
              to="/forgot-password"
              style={{ color: primaryColor }}
              className="text-xs font-semibold hover:underline"
            >
               {t('¿Olvidaste tu contraseña?')} </Link>
          </div>
          <div className="relative">
            <input
              {...register('password')}
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              className={`${isDark ? 'input-field' : 'editorial-input'} pr-11`}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className={`absolute right-3 top-1/2 -translate-y-1/2 transition cursor-pointer ${
                isDark ? 'text-slate-400 hover:text-white' : 'text-[#6B707C] hover:text-[#0B1F3A]'
              }`}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
          {errors.password && <p className="text-rose-500 text-xs mt-1">{t(errors.password.message || "")}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          style={{
            backgroundColor: primaryColor,
            boxShadow: `0 12px 28px -10px color-mix(in srgb, ${primaryColor} 65%, transparent)`,
          }}
          className="w-full py-3.5 rounded-full hover:brightness-110 text-white font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-60 transition cursor-pointer"
        >
          {isSubmitting ? t('Verificando acceso...') : design.button_text}
          {!isSubmitting && <ArrowRight size={15} />}
        </button>

        {!tenantSubdomain && (
          <div className={`text-center text-xs pt-1 ${cardSubTextClass}`}>
            {t('¿Aún no tienes cuenta?')}{' '}
            <Link
              to="/registro"
              style={{ color: primaryColor }}
              className="font-semibold hover:underline"
            >
              {t('Suscríbete y crea tu negocio')}
            </Link>
          </div>
        )}
      </form>

      <div
        className={`pt-4 border-t flex flex-col gap-2 text-[11.5px] ${
          isDark ? 'border-white/10 text-slate-400' : 'border-[#ECEAE4] text-[#6B707C]'
        }`}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <button
            type="button"
            onClick={() => setShowPrivacyModal(true)}
            style={{ color: primaryColor }}
            className="inline-flex items-center gap-1.5 hover:underline font-medium transition cursor-pointer w-fit"
          >
            <ShieldCheck size={13} className="text-emerald-500 shrink-0" />
            <span>{t('Política de Datos (Ley 1581)')}</span>
          </button>
          <Link to="/terminos" style={{ color: primaryColor }} className="hover:underline font-medium transition">
             {t('Términos de Servicio SaaS')} </Link>
        </div>
      </div>
    </div>
  );

  // LAYOUT CENTRADO MINIMALISTA
  if (isCentered) {
    return (
      <div
        style={heroBackgroundStyle}
        className={`min-h-screen w-full relative overflow-hidden flex flex-col justify-between p-6 sm:p-10 ${
          isDarkHero ? 'text-white' : 'text-[#0B1F3A]'
        }`}
      >
        {design.background_style === 'photo' && (
          <>
            <img
              src={bgPhotoUrl}
              alt=""
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover scale-105 blur-[4px] opacity-35"
            />
            <div
              aria-hidden="true"
              style={{
                background: isBrandTheme
                  ? `linear-gradient(145deg, color-mix(in srgb, ${primaryColor} 82%, transparent), color-mix(in srgb, ${primaryColor} 65%, #071124))`
                  : isDark
                    ? 'linear-gradient(145deg, rgba(6,11,22,0.82), rgba(11,21,40,0.88))'
                    : 'linear-gradient(145deg, rgba(244,248,255,0.82), rgba(234,242,255,0.88))',
              }}
              className="pointer-events-none absolute inset-0"
            />
          </>
        )}

        {/* Topbar minimalista */}
        <div className="relative z-10 w-full max-w-5xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src={logoSrc} alt={brandName} className="w-10 h-10 object-contain rounded-lg" />
            <div>
              <div className="text-sm font-bold leading-none">{brandName}</div>
              <div className={`text-[10px] font-mono-num uppercase tracking-[0.14em] mt-1 ${isDarkHero ? 'text-white/70' : 'text-slate-500'}`}>
                {brandSubtitle}
              </div>
            </div>
          </Link>
          {tenantSubdomain ? (
            <span
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
                isDarkHero
                  ? 'bg-white/10 border-white/20 text-white'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              {tenantSubdomain}.{ROOT_DOMAIN}
            </span>
          ) : (
            <Link
              to="/"
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                isDarkHero
                  ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
              }`}
            >
              <ArrowLeft size={13} />  {t('Inicio')} </Link>
          )}
        </div>

        {/* Centro */}
        <div className="relative z-10 flex flex-col items-center justify-center my-8 space-y-5">
          <div className="text-center max-w-lg space-y-2">
            <span
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono-num uppercase tracking-[0.14em] border ${
                isDarkHero
                  ? 'bg-white/10 border-white/20 text-white/90'
                  : 'bg-white/90 border-slate-200 text-slate-600'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }} />
              {design.badge_text}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{design.headline}</h1>
          </div>
          {renderFormCard()}
        </div>

        {/* Footer */}
        <div
          className={`relative z-10 w-full max-w-5xl mx-auto flex items-center justify-between text-[11px] font-mono-num uppercase tracking-[0.12em] ${
            isDarkHero ? 'text-white/65' : 'text-slate-500'
          }`}
        >
          <span>{t('{{v0}} · CLOUD ERP', { v0: brandName })}</span>
          <span>{t('Web · Escritorio · Android')}</span>
        </div>

        <PrivacyPolicyModal
          open={showPrivacyModal}
          brandName={brandName}
          onClose={() => setShowPrivacyModal(false)}
          onAccept={() => setShowPrivacyModal(false)}
        />
      </div>
    );
  }

  // LAYOUT DIVIDIDO (CLÁSICO O INVERTIDO)
  const heroColumn = (
    <div
      style={heroBackgroundStyle}
      className={`hidden lg:flex lg:col-span-7 flex-col justify-between p-14 xl:p-20 relative overflow-hidden ${
        isDarkHero ? 'text-white' : 'text-[#0B1F3A]'
      } ${isReversed ? 'lg:order-2' : 'lg:order-1'}`}
    >
      {design.background_style === 'photo' && (
        <>
          <img
            src={bgPhotoUrl}
            alt=""
            aria-hidden="true"
            style={{
              maskImage: isReversed
                ? 'linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,0.82) 55%, rgba(0,0,0,0) 98%)'
                : 'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.82) 55%, rgba(0,0,0,0) 98%)',
              WebkitMaskImage: isReversed
                ? 'linear-gradient(to left, rgba(0,0,0,1) 0%, rgba(0,0,0,0.82) 55%, rgba(0,0,0,0) 98%)'
                : 'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.82) 55%, rgba(0,0,0,0) 98%)',
            }}
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover scale-105 blur-[4px] opacity-40"
          />
          <div
            aria-hidden="true"
            style={{
              background: isBrandTheme
                ? `linear-gradient(${isReversed ? 'to left' : 'to right'}, color-mix(in srgb, ${primaryColor} 84%, transparent) 0%, color-mix(in srgb, ${primaryColor} 78%, #071124) 70%, ${formPanelBg} 100%)`
                : isDark
                  ? `linear-gradient(${isReversed ? 'to left' : 'to right'}, rgba(6,11,22,0.72) 0%, rgba(11,21,40,0.78) 65%, ${darkBg} 100%)`
                  : `linear-gradient(${isReversed ? 'to left' : 'to right'}, color-mix(in srgb, ${lightBg} 75%, transparent) 0%, color-mix(in srgb, ${lightBg} 82%, transparent) 65%, ${lightBg} 100%)`,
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
            alt={brandName}
            className="w-12 h-12 object-contain rounded-xl transition-transform duration-200 group-hover:scale-105"
          />
          <div>
            <div className="text-base font-bold tracking-[-0.02em] leading-none">{brandName}</div>
            <div
              className={`text-[10.5px] font-mono-num tracking-[0.14em] uppercase mt-1 ${
                isDarkHero ? 'text-white/70' : 'text-[#6B707C]'
              }`}
            >
              {brandSubtitle}
            </div>
          </div>
        </Link>

        {tenantSubdomain ? (
          <span
            style={!isDarkHero ? { color: primaryColor } : undefined}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
              isDarkHero
                ? 'bg-white/10 border-white/20 text-white'
                : 'bg-white border-[#C4D7F2]'
            }`}
          >
            {tenantSubdomain}.{ROOT_DOMAIN}
          </span>
        ) : (
          <Link
            to="/"
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full border text-xs font-semibold transition ${
              isDarkHero
                ? 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
                : 'bg-white hover:bg-[#F4F8FF] border-[#C4D7F2] text-[#0B1F3A]'
            }`}
          >
            <ArrowLeft size={13} />  {t('Volver al inicio')} </Link>
        )}
      </div>

      {/* Composición tipográfica central */}
      <div className="relative z-10 max-w-xl space-y-6">
        <div
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[11px] font-mono-num uppercase tracking-[0.14em] ${
            isDarkHero
              ? 'bg-white/10 border-white/20 text-white/90'
              : 'bg-white border-[#D3E2F7] text-[#52555E]'
          }`}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: isBrandTheme ? accentColor : primaryColor }}
          />
          {design.badge_text}
        </div>

        <h1 className="text-4xl xl:text-[3.2rem] font-semibold tracking-[-0.04em] leading-[1.08]">
          {design.headline}
        </h1>

        <p
          className={`text-[15.5px] leading-[1.68] max-w-md ${
            isDarkHero ? 'text-white/80' : 'text-[#52555E]'
          }`}
        >
          {design.description}
        </p>

        {design.show_feature_cards && (
          <div className="pt-2 grid grid-cols-3 gap-3.5">
            {[
              { icon: Layers, code: '01', title: t('Multi-Bodega'), sub: t('Stock y lotes en vivo') },
              { icon: CreditCard, code: '02', title: t('Pagos y DIAN'), sub: t('Wompi, Bre-B, UBL 2.1') },
              { icon: FileText, code: '03', title: t('Auditoría 360'), sub: t('Historial antes/después') },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.code}
                  className={`p-4 rounded-2xl border ${
                    isDarkHero
                      ? 'bg-white/[0.08] border-white/15 backdrop-blur-sm'
                      : 'bg-white border-[#D3E2F7]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      style={{ color: isDarkHero ? '#7DD3FC' : primaryColor }}
                      className="text-[10.5px] font-mono-num font-semibold"
                    >
                      {item.code}
                    </span>
                    <Icon size={14} className={isDarkHero ? 'text-white/70' : 'text-[#52555E]'} />
                  </div>
                  <div className="text-xs font-semibold">{item.title}</div>
                  <div
                    className={`text-[11px] mt-0.5 ${
                      isDarkHero ? 'text-white/65' : 'text-[#6B707C]'
                    }`}
                  >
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
          isDarkHero
            ? 'border-white/15 text-white/70'
            : 'border-[#D3E2F7] text-[#6B707C]'
        }`}
      >
        <span>{t('{{v0}} · CLOUD ERP', { v0: brandName })}</span>
        <span className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
           {t('Web, Escritorio y Android sincronizados')} </span>
      </div>
    </div>
  );

  const formColumn = (
    <div
      style={{ backgroundColor: formPanelBg }}
      className={`lg:col-span-5 relative flex items-center justify-center p-6 sm:p-10 ${
        isReversed ? 'lg:order-1' : 'lg:order-2'
      }`}
    >
      <Link
        to="/"
        className={`lg:hidden absolute top-5 left-5 px-3.5 py-2 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 ${
          isDark
            ? 'bg-slate-900 border-white/15 text-white'
            : 'bg-white border-[#D3E2F7] text-[#0B1F3A]'
        }`}
      >
        <ArrowLeft size={14} />  {t('Inicio')} </Link>
      {renderFormCard()}
    </div>
  );

  return (
    <div
      style={{ backgroundColor: pageBgColor }}
      className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12"
    >
      {heroColumn}
      {formColumn}

      <PrivacyPolicyModal
        open={showPrivacyModal}
        brandName={brandName}
        onClose={() => setShowPrivacyModal(false)}
        onAccept={() => setShowPrivacyModal(false)}
      />
    </div>
  );
}
