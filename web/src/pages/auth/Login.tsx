import { useForm } from 'react-hook-form';
import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { getTenantSubdomain, ROOT_DOMAIN, sanitizeNextUrl } from '../../utils/routes';
import apiClient from '../../api/client';
import { clearOriginAuthCache, useAuthStore } from '../../store/authStore';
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

const loginSchema = z.object({
  email: z.string().email('Correo inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [publicBrand, setPublicBrand] = useState<{
    brand_name?: string;
    brand_subtitle?: string;
    logo_url?: string | null;
    primary_color?: string;
  } | null>(null);

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextUrl = sanitizeNextUrl(searchParams.get('next'));
  const setAuthenticated = useAuthStore((state) => state.setAuthenticated);
  const fetchMe = useAuthStore((state) => state.fetchMe);

  const tenantSubdomain = getTenantSubdomain();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = tenantSubdomain || params.get('org') || params.get('tenant');
    if (slug) {
      apiClient
        .get(`/settings/public/branding?slug=${encodeURIComponent(slug)}`)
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
    }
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

      await apiClient.post('/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      setAuthenticated(true);
      const me = await fetchMe();
      toast.success('Sesión iniciada correctamente');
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

      // SuperAdmin siempre opera en el dominio raíz (360partes.cloud), nunca en el subdominio de un cliente
      const host = window.location.hostname.toLowerCase();
      const isProdDomain = host === ROOT_DOMAIN || host.endsWith(`.${ROOT_DOMAIN}`);
      if (me?.is_superadmin && isProdDomain && host !== ROOT_DOMAIN) {
        clearOriginAuthCache();
        window.location.replace(`https://${ROOT_DOMAIN}${targetPath}`);
        return;
      }

      // Redirigir automáticamente al subdominio propio del dueño (ej. pruebadom.360partes.cloud)
      const ownerSlug = !me?.is_superadmin ? me?.tenant_config?.slug?.trim().toLowerCase() : null;
      if (ownerSlug && isProdDomain && host !== `${ownerSlug}.${ROOT_DOMAIN}`) {
        clearOriginAuthCache();
        window.location.replace(`https://${ownerSlug}.${ROOT_DOMAIN}${targetPath}`);
        return;
      }

      navigate(targetPath, { replace: true });
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al iniciar sesión');
    }
  };

  const brandName = publicBrand?.brand_name || (tenantSubdomain ? tenantSubdomain.toUpperCase() : '360PARTES');
  const brandSubtitle = publicBrand?.brand_subtitle || 'Cloud ERP · Gestión Comercial';
  const logoSrc = publicBrand?.logo_url || '/logo.png';
  const primaryAccent = publicBrand?.primary_color || '#1D4ED8';

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-[#F4F8FF] text-[#0B1F3A]">
      {/* Panel izquierdo con fotografía comercial difuminada y fusión natural hacia el formulario */}
      <div className="hidden lg:flex lg:col-span-7 flex-col justify-between p-14 xl:p-20 relative overflow-hidden bg-[#F4F8FF]">
        <img
          src="/images/auth-bg.webp"
          alt=""
          aria-hidden="true"
          style={{
            maskImage: 'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.82) 55%, rgba(0,0,0,0) 98%)',
            WebkitMaskImage: 'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.82) 55%, rgba(0,0,0,0) 98%)',
          }}
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover scale-105 blur-[4px] opacity-45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#EAF2FF]/75 via-[#EFF6FF]/78 to-[#F4F8FF]"
        />

        {/* Marca superior */}
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src={logoSrc}
              alt={brandName}
              className="w-12 h-12 object-contain transition-transform duration-200 group-hover:scale-105"
            />
            <div>
              <div className="text-base font-bold tracking-[-0.02em] text-[#0B1F3A] leading-none">
                {brandName}
              </div>
              <div className="text-[10.5px] text-[#6B707C] font-mono-num tracking-[0.14em] uppercase mt-1">
                {brandSubtitle}
              </div>
            </div>
          </Link>

          {tenantSubdomain ? (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[#C4D7F2] text-xs font-semibold text-[#1D4ED8]">
              {tenantSubdomain}.{ROOT_DOMAIN}
            </span>
          ) : (
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#F4F8FF] border border-[#C4D7F2] text-xs font-semibold text-[#0B1F3A] transition"
            >
              <ArrowLeft size={13} /> Volver al inicio
            </Link>
          )}
        </div>

        {/* Composición tipográfica central */}
        <div className="relative z-10 max-w-xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#D3E2F7] text-[11px] font-mono-num uppercase tracking-[0.14em] text-[#52555E]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]" />
            Operación Multi-Sucursal
          </div>

          <h1 className="text-4xl xl:text-[3.3rem] font-semibold tracking-[-0.04em] leading-[1.06] text-[#0B1F3A]">
            Control preciso de tus{' '}
            <span className="font-display font-bold text-[#1D4ED8]">
              inventarios, ventas y equipos.
            </span>
          </h1>

          <p className="text-[15.5px] text-[#52555E] leading-[1.68] max-w-md">
            Centraliza múltiples sedes en una plataforma única: trazabilidad por lotes, pagos
            online omnicanales, facturación DIAN o Factus y auditoría completa.
          </p>

          <div className="pt-2 grid grid-cols-3 gap-3.5">
            {[
              { icon: Layers, code: '01', title: 'Multi-Bodega', sub: 'Stock y lotes en vivo' },
              { icon: CreditCard, code: '02', title: 'Pagos y DIAN', sub: 'Wompi, Bre-B, UBL 2.1' },
              { icon: FileText, code: '03', title: 'Auditoría 360', sub: 'Historial antes/después' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.code}
                  className="p-4 rounded-2xl bg-white border border-[#D3E2F7]"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10.5px] font-mono-num text-[#1D4ED8] font-semibold">
                      {item.code}
                    </span>
                    <Icon size={14} className="text-[#52555E]" />
                  </div>
                  <div className="text-xs font-semibold text-[#0B1F3A]">{item.title}</div>
                  <div className="text-[11px] text-[#6B707C] mt-0.5">{item.sub}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pie técnico minimalista */}
        <div className="relative z-10 flex items-center justify-between text-[11px] font-mono-num tracking-[0.12em] text-[#6B707C] border-t border-[#D3E2F7] pt-5 uppercase">
          <span>360PARTES · CLOUD ERP</span>
          <span className="flex items-center gap-2 text-[#0B1F3A]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#15803D]" />
            Web y Android sincronizados
          </span>
        </div>
      </div>

      {/* Panel derecho — Tarjeta limpia sobre marfil */}
      <div className="lg:col-span-5 relative flex items-center justify-center p-6 sm:p-10 bg-[#F4F8FF]">
        <Link
          to="/"
          className="lg:hidden absolute top-5 left-5 px-3.5 py-2 rounded-full bg-white border border-[#D3E2F7] text-xs font-semibold text-[#0B1F3A] inline-flex items-center gap-1.5"
        >
          <ArrowLeft size={14} /> Inicio
        </Link>

        <div className="relative w-full max-w-[420px] rounded-[24px] p-7 sm:p-9 bg-white border border-[#D3E2F7] shadow-[0_20px_50px_-24px_rgba(17,18,20,0.12)] space-y-6 animate-modal-in">
          <div className="flex items-center gap-3.5">
            <img src={logoSrc} alt={brandName} className="w-12 h-12 object-contain shrink-0" />
            <div>
              <div className="text-[10.5px] font-mono-num uppercase tracking-[0.16em] text-[#1D4ED8] font-semibold">
                Acceso al sistema
              </div>
              <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[#0B1F3A] leading-tight">
                Iniciar sesión
              </h2>
            </div>
          </div>

          <p className="text-sm text-[#52555E] -mt-2">
            Ingresa tus credenciales corporativas para operar tus sedes.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono-num uppercase tracking-[0.12em] text-[#52555E] font-semibold mb-1.5">
                Correo electrónico
              </label>
              <input
                {...register('email')}
                type="email"
                autoComplete="email"
                className="editorial-input"
                placeholder="usuario@empresa.com"
              />
              {errors.email && (
                <p className="text-rose-600 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-mono-num uppercase tracking-[0.12em] text-[#52555E] font-semibold">
                  Contraseña
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-[#1D4ED8] hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="editorial-input pr-11"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B707C] hover:text-[#0B1F3A] transition cursor-pointer"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-rose-600 text-xs mt-1">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              style={publicBrand?.primary_color ? { backgroundColor: primaryAccent } : undefined}
              className="w-full py-3.5 rounded-full bg-[#1D4ED8] hover:brightness-110 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_12px_28px_-10px_rgba(29,78,216,0.55)] active:scale-[0.99] disabled:opacity-60 transition cursor-pointer"
            >
              {isSubmitting ? 'Verificando acceso...' : 'Ingresar a la plataforma'}
              {!isSubmitting && <ArrowRight size={15} />}
            </button>
          </form>

          <div className="pt-4 border-t border-[#ECEAE4] flex flex-col gap-2 text-[11.5px] text-[#6B707C]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <button
                type="button"
                onClick={() => setShowPrivacyModal(true)}
                className="inline-flex items-center gap-1.5 text-[#1D4ED8] hover:underline font-medium transition cursor-pointer w-fit"
              >
                <ShieldCheck size={13} className="text-[#15803D] shrink-0" />
                <span>Política de Datos (Ley 1581)</span>
              </button>
              <Link
                to="/terminos"
                className="text-[#1D4ED8] hover:underline font-medium transition"
              >
                Términos de Servicio SaaS
              </Link>
            </div>
            <div className="flex items-center justify-between text-[#7C808B] text-[11px]">
              <span>La autorización se solicita únicamente en tu primer ingreso.</span>
              <span className="font-mono-num">v2026</span>
            </div>
          </div>
        </div>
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
