import { useForm } from 'react-hook-form';
import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../../api/client';
import { useAuthStore } from '../../store/authStore';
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
  Sparkles,
} from 'lucide-react';
import PrivacyPolicyModal from '../../components/PrivacyPolicyModal';

const loginSchema = z.object({
  email: z.string().email('Correo inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [publicBrand, setPublicBrand] = useState<{
    brand_name?: string;
    brand_subtitle?: string;
    logo_url?: string | null;
    primary_color?: string;
  } | null>(null);

  const navigate = useNavigate();
  const setAuthenticated = useAuthStore((state) => state.setAuthenticated);
  const fetchMe = useAuthStore((state) => state.fetchMe);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('org') || params.get('tenant');
    if (slug) {
      apiClient
        .get(`/settings/public/branding?slug=${encodeURIComponent(slug)}`)
        .then((res) => {
          if (res.data?.branding) setPublicBrand(res.data.branding);
        })
        .catch(() => {});
    }
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    if (!acceptedPrivacy) {
      toast.warning('Debes aceptar la Política de Tratamiento de Datos Personales para iniciar sesión.');
      setShowPrivacyModal(true);
      return;
    }
    try {
      const formData = new URLSearchParams();
      formData.append('username', data.email.trim());
      formData.append('password', data.password.trim());

      await apiClient.post('/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      setAuthenticated(true);
      await apiClient.post('/auth/accept-privacy').catch(() => {});
      const me = await fetchMe();
      toast.success('Sesión iniciada correctamente');
      if (me?.is_superadmin) {
        navigate('/superadmin', { replace: true });
      } else if (me?.is_staff_only) {
        navigate('/availability', { replace: true });
      } else {
        navigate('/businesses', { replace: true });
      }
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al iniciar sesión');
    }
  };

  const brandName = publicBrand?.brand_name || '360PARTES';
  const brandSubtitle = publicBrand?.brand_subtitle || 'Cloud ERP · Gestión Comercial';
  const logoSrc = publicBrand?.logo_url || '/logo.png';

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-[#030911] text-slate-100 grid grid-cols-1 lg:grid-cols-12">
      {/* Fondo unificado estilo Landing 3D a lo largo de AMBOS lados */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 inset-x-[-20%] h-[300px] perspective-grid-ceiling opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-130px] inset-x-[-20%] h-[420px] perspective-grid-floor opacity-80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[55%] top-[48%] -translate-x-1/2 -translate-y-1/2 w-[900px] h-[540px] rounded-full blur-[135px] animate-aurora-breathe"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(14, 165, 233, 0.26) 0%, rgba(6, 182, 212, 0.14) 42%, transparent 74%)',
        }}
      />

      {/* ===================== PANEL IZQUIERDO EDITORIAL ===================== */}
      <div className="hidden lg:flex lg:col-span-7 flex-col justify-between p-14 xl:p-20 relative z-10 border-r border-white/[0.07]">
        {/* Marca superior con Logo real de la App */}
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3.5 group">
            <img
              src={logoSrc}
              alt={brandName}
              className="w-14 h-14 object-contain drop-shadow-[0_0_24px_rgba(34,211,238,0.55)] transition-transform duration-300 group-hover:scale-105"
            />
            <div>
              <div className="text-lg font-semibold tracking-tight text-white leading-none">
                {brandName}
              </div>
              <div className="text-[10.5px] text-cyan-300/80 font-mono-num tracking-[0.16em] uppercase mt-1">
                {brandSubtitle}
              </div>
            </div>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.05] hover:bg-white/[0.11] border border-white/[0.10] text-xs font-medium text-slate-200 backdrop-blur-md transition"
          >
            <ArrowLeft size={13} /> Volver al inicio
          </Link>
        </div>

        {/* Composición tipográfica central + Tiles 3D flotantes */}
        <div className="max-w-xl space-y-7 relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-400/[0.08] border border-cyan-300/20 text-[11px] font-mono-num uppercase tracking-[0.18em] text-cyan-200">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-pulse" />
            Operación Multi-Sucursal en Vivo
          </div>

          <h1 className="text-4xl xl:text-[3.35rem] font-medium tracking-[-0.035em] leading-[1.07] text-white">
            Control preciso de tus{' '}
            <span className="font-serif-editorial italic font-normal text-[1.1em] bg-gradient-to-b from-white via-cyan-100 to-cyan-300 bg-clip-text text-transparent">
              inventarios, ventas y equipos.
            </span>
          </h1>

          <p className="text-[15px] text-slate-300/80 leading-[1.68] max-w-md">
            Centraliza múltiples sedes en una plataforma única: trazabilidad por lotes, pagos
            online omnicanales, facturación DIAN/Factus y auditoría en tiempo real.
          </p>

          {/* 3 bloques glass elegantes */}
          <div className="pt-2 grid grid-cols-3 gap-3.5">
            {[
              { icon: Layers, code: '01', title: 'Multi-Bodega', sub: 'Stock y lotes en vivo' },
              { icon: CreditCard, code: '02', title: 'Pagos & DIAN', sub: 'Wompi, Bre-B, UBL 2.1' },
              { icon: FileText, code: '03', title: 'Auditoría 360', sub: 'Historial antes/después' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.code}
                  className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] backdrop-blur-md"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10.5px] font-mono-num text-cyan-300">{item.code}</span>
                    <Icon size={14} className="text-cyan-300/80" />
                  </div>
                  <div className="text-xs font-semibold text-white">{item.title}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{item.sub}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pie técnico minimalista */}
        <div className="flex items-center justify-between text-[11px] font-mono-num tracking-[0.12em] text-slate-400 border-t border-white/[0.08] pt-5 uppercase">
          <span>360PARTES · CLOUD ERP</span>
          <span className="flex items-center gap-2 text-cyan-200/85">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            Web &amp; Android Sincronizados
          </span>
        </div>
      </div>

      {/* ===================== PANEL DERECHO DE ACCESO (MISMO ESTILO LANDING) ===================== */}
      <div className="lg:col-span-5 relative z-10 flex items-center justify-center p-6 sm:p-10">
        {/* Tile 3D decorativo superior derecho */}
        <div
          aria-hidden="true"
          className="hidden sm:flex absolute top-10 right-10 pointer-events-none opacity-65"
        >
          <div className="glass-3d-tile animate-tile-c w-12 h-12 rounded-2xl flex items-center justify-center">
            <Sparkles size={18} className="text-cyan-200" />
          </div>
        </div>

        {/* Botón volver en móvil */}
        <Link
          to="/"
          className="lg:hidden absolute top-5 left-5 px-3.5 py-2 rounded-full bg-white/[0.06] border border-white/[0.12] text-xs font-medium text-slate-200 inline-flex items-center gap-1.5 backdrop-blur-md"
        >
          <ArrowLeft size={14} /> Inicio
        </Link>

        {/* Tarjeta Liquid Glass oscura con brillo superior especular */}
        <div className="relative w-full max-w-[430px] rounded-[28px] p-7 sm:p-9 bg-[#071321]/78 backdrop-blur-2xl border border-cyan-200/[0.15] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_32px_90px_-24px_rgba(0,0,0,0.9),0_0_60px_-25px_rgba(34,211,238,0.28)] space-y-6 animate-modal-in">
          {/* Logo visible en cabecera de tarjeta sin fondo blanco */}
          <div className="flex items-center gap-3.5">
            <img
              src={logoSrc}
              alt={brandName}
              className="w-14 h-14 object-contain drop-shadow-[0_0_20px_rgba(34,211,238,0.5)] shrink-0"
            />
            <div>
              <div className="text-[10.5px] font-mono-num uppercase tracking-[0.18em] text-cyan-300/90">
                Acceso al sistema
              </div>
              <h2 className="text-2xl font-semibold tracking-tight text-white leading-tight">
                Iniciar sesión
              </h2>
            </div>
          </div>

          <p className="text-sm text-slate-400 -mt-2">
            Ingresa tus credenciales corporativas para operar tus sedes.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono-num uppercase tracking-[0.14em] text-slate-300/90 mb-1.5">
                Correo electrónico
              </label>
              <input
                {...register('email')}
                type="email"
                autoComplete="email"
                className="landing-dark-input"
                placeholder="usuario@empresa.com"
              />
              {errors.email && (
                <p className="text-rose-400 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-mono-num uppercase tracking-[0.14em] text-slate-300/90">
                  Contraseña
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-cyan-300 hover:text-cyan-200 transition"
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="landing-dark-input pr-11"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-200 transition cursor-pointer"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-rose-400 text-xs mt-1">{errors.password.message}</p>
              )}
            </div>

            {/* Aceptación obligatoria Ley 1581 — diseño limpio y alineado */}
            <div
              className={`p-3.5 rounded-2xl border transition-all duration-200 ${
                acceptedPrivacy
                  ? 'bg-cyan-400/[0.07] border-cyan-300/35 shadow-[0_0_24px_-12px_rgba(34,211,238,0.45)]'
                  : 'bg-white/[0.03] border-white/[0.10] hover:border-white/[0.18]'
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  id="accept-privacy-checkbox"
                  type="checkbox"
                  checked={acceptedPrivacy}
                  onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                  className="mt-0.5 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <label
                    htmlFor="accept-privacy-checkbox"
                    className="block text-xs text-slate-200 font-medium leading-snug cursor-pointer select-none"
                  >
                    He leído y acepto los términos y la Política de Tratamiento de Datos Personales
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPrivacyModal(true)}
                    className="mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-cyan-300 hover:text-cyan-200 transition cursor-pointer"
                  >
                    <ShieldCheck size={13} className="shrink-0" />
                    <span>Ver documento legal (Ley 1581 de 2012)</span>
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-full bg-white text-[#04101D] font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_0_32px_-6px_rgba(103,232,249,0.75)] hover:shadow-[0_0_44px_-4px_rgba(103,232,249,0.95)] hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 transition cursor-pointer"
            >
              {isSubmitting ? 'Verificando acceso...' : 'Ingresar a la plataforma'}
              {!isSubmitting && <ArrowRight size={15} />}
            </button>
          </form>

          <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={13} className="text-emerald-400" />
              Cifrado TLS 1.3 · Ley 1581
            </span>
            <span className="font-mono-num text-slate-500">v2026</span>
          </div>
        </div>
      </div>

      <PrivacyPolicyModal
        open={showPrivacyModal}
        brandName={brandName}
        onClose={() => setShowPrivacyModal(false)}
        onAccept={() => {
          setAcceptedPrivacy(true);
          setShowPrivacyModal(false);
        }}
      />
    </div>
  );
}
