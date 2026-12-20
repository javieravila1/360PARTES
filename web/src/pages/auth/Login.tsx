import { useForm } from 'react-hook-form';
import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { toast } from 'react-toastify';
import { Eye, EyeOff, ArrowRight, Sun, Moon, ShieldCheck, ArrowLeft } from 'lucide-react';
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
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return (
      document.documentElement.classList.contains('dark') ||
      (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
    );
  });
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

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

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

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-[#090D14]">
      {/* Panel Editorial Izquierdo — Sobrio, técnico, cero tarjetas genéricas */}
      <div className="hidden lg:flex lg:col-span-7 flex-col justify-between p-14 xl:p-20 text-slate-100 relative overflow-hidden border-r border-slate-800/70">
        {/* Retícula técnica ultra sutil */}
        <div
          className="absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #94A3B8 1px, transparent 1px), linear-gradient(to bottom, #94A3B8 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        {/* Haz de luz arquitectónico muy discreto */}
        <div
          className="absolute -bottom-40 -left-24 w-[520px] h-[520px] rounded-full opacity-[0.09] blur-3xl pointer-events-none"
          style={{ backgroundColor: '#0F4C81' }}
        />

        {/* Marca superior */}
        <div className="relative z-10 flex items-center gap-3.5">
          {publicBrand?.logo_url ? (
            <img
              src={publicBrand.logo_url}
              alt={publicBrand.brand_name || 'Logo'}
              className="w-10 h-10 rounded-md object-contain bg-white p-1 border border-white/15"
            />
          ) : (
            <div
              className="w-10 h-10 rounded-md border border-white/15 flex items-center justify-center font-mono-num font-semibold text-sm text-white tracking-tight"
              style={{ backgroundColor: publicBrand?.primary_color || '#0F4C81' }}
            >
              {(publicBrand?.brand_name || '360').slice(0, 3).toUpperCase()}
            </div>
          )}
          <div>
            <div className="text-base font-semibold tracking-tight text-white leading-none">
              {publicBrand?.brand_name || '360PARTES'}
            </div>
            <div className="text-[11px] text-slate-400 font-mono-num tracking-[0.14em] uppercase mt-1">
              {publicBrand?.brand_subtitle || 'Sistema de Gestión Comercial'}
            </div>
          </div>
        </div>

        {/* Composición tipográfica principal */}
        <div className="relative z-10 max-w-lg space-y-7">
          <div className="flex items-center gap-3">
            <span className="h-[2px] w-8 bg-amber-500" />
            <span className="text-[11px] font-mono-num uppercase tracking-[0.2em] text-slate-400">
              Operación Multi-Sucursal
            </span>
          </div>

          <h1 className="text-4xl xl:text-[2.85rem] font-semibold tracking-[-0.03em] leading-[1.1] text-white">
            Control preciso de tus inventarios, ventas y equipos.
          </h1>

          <p className="text-[15px] text-slate-400 leading-[1.68] font-normal max-w-md">
            Centraliza múltiples sedes en una plataforma única: trazabilidad por lotes,
            facturación inmediata, permisos por colaborador y auditoría completa en tiempo real.
          </p>

          <div className="pt-4 border-t border-slate-800/80 grid grid-cols-3 gap-6">
            <div>
              <div className="text-xs font-mono-num text-amber-400 mb-1">01</div>
              <div className="text-sm font-medium text-slate-200">Multi-Inventario</div>
              <div className="text-xs text-slate-500 mt-0.5">Stock y lotes en vivo</div>
            </div>
            <div>
              <div className="text-xs font-mono-num text-amber-400 mb-1">02</div>
              <div className="text-sm font-medium text-slate-200">Roles a medida</div>
              <div className="text-xs text-slate-500 mt-0.5">Permisos por acción</div>
            </div>
            <div>
              <div className="text-xs font-mono-num text-amber-400 mb-1">03</div>
              <div className="text-sm font-medium text-slate-200">Auditoría total</div>
              <div className="text-xs text-slate-500 mt-0.5">Historial antes/después</div>
            </div>
          </div>
        </div>

        {/* Pie técnico minimalista */}
        <div className="relative z-10 flex items-center justify-between text-[11px] font-mono-num tracking-[0.12em] text-slate-500 border-t border-slate-800/70 pt-5 uppercase">
          <span>360PARTES · ERP</span>
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Web &amp; Android Sincronizados
          </span>
        </div>
      </div>

      {/* Panel Derecho de Acceso — Liquid Glass sutil */}
      <div className="lg:col-span-5 relative flex items-center justify-center p-6 sm:p-12 overflow-hidden bg-[#F3F5F8] dark:bg-[#0A0F1A] transition-colors">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-24 w-96 h-96 rounded-full blur-3xl opacity-[0.14] dark:opacity-[0.18]"
          style={{ backgroundColor: '#0F4C81' }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-20 w-80 h-80 rounded-full blur-3xl opacity-[0.08] dark:opacity-[0.1]"
          style={{ backgroundColor: '#D97706' }}
        />
        <Link
          to="/"
          className="absolute top-5 left-5 px-3 py-2 liquid-glass-pill text-xs font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 z-10 hover:brightness-110 transition"
        >
          <ArrowLeft size={14} /> Inicio
        </Link>
        <button
          type="button"
          onClick={() => setDarkMode((v) => !v)}
          title={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          className="absolute top-5 right-5 p-2.5 liquid-glass-pill text-slate-700 dark:text-slate-200 cursor-pointer z-10"
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <div className="relative z-10 w-full max-w-[420px] floating-container p-7 sm:p-8 space-y-6 animate-modal-in">
          <div className="lg:hidden flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-md bg-[#0F4C81] text-white flex items-center justify-center font-mono-num font-semibold text-xs">
              360
            </div>
            <span className="font-semibold text-lg tracking-tight text-slate-900 dark:text-white">
              360PARTES
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-mono-num uppercase tracking-[0.18em] text-slate-500">
              Acceso al sistema
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
              Iniciar sesión
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Ingresa tus credenciales para continuar.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label-field">Correo electrónico</label>
              <input
                {...register('email')}
                type="email"
                autoComplete="email"
                className="input-field py-2.5"
                placeholder="usuario@empresa.com"
              />
              {errors.email && (
                <p className="text-rose-500 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="label-field mb-0">Contraseña</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-[#0F4C81] dark:text-sky-400 hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
              <div className="relative">
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="input-field py-2.5 pr-11"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-rose-500 text-xs mt-1">{errors.password.message}</p>
              )}
            </div>

            {/* Aceptación obligatoria Política de Tratamiento de Datos (Ley 1581 de 2012) */}
            <div className="rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-slate-50/70 dark:bg-slate-900/50 p-3 flex items-start gap-2.5">
              <input
                id="accept-privacy"
                type="checkbox"
                checked={acceptedPrivacy}
                onChange={(e) => setAcceptedPrivacy(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-slate-300 text-sky-600 focus:ring-sky-500 cursor-pointer shrink-0"
              />
              <label htmlFor="accept-privacy" className="text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300 cursor-pointer">
                Acepto la{' '}
                <button
                  type="button"
                  onClick={() => setShowPrivacyModal(true)}
                  className="font-semibold text-[#0F4C81] dark:text-sky-400 hover:underline inline-flex items-center gap-1"
                >
                  <ShieldCheck size={12} className="inline" /> Política de Tratamiento de Datos Personales (Ley 1581 de 2012)
                </button>
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full py-2.5 mt-2"
            >
              <span>{isSubmitting ? 'Verificando acceso...' : 'Ingresar'}</span>
              <ArrowRight size={15} />
            </button>
          </form>
        </div>
      </div>

      <PrivacyPolicyModal
        open={showPrivacyModal}
        onClose={() => setShowPrivacyModal(false)}
        brandName={publicBrand?.brand_name || '360PARTES'}
        onAccept={() => {
          setAcceptedPrivacy(true);
          setShowPrivacyModal(false);
          toast.success('Política de datos personales aceptada.');
        }}
      />
    </div>
  );
}
