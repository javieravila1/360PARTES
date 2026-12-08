import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { toast } from 'react-toastify';
import { Eye, EyeOff, ArrowRight, ShieldCheck, Layers, Activity } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Correo inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const setAuthenticated = useAuthStore((state) => state.setAuthenticated);
  const fetchMe = useAuthStore((state) => state.fetchMe);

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
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-[#0B0F17]">
      {/* Panel Técnico Izquierdo */}
      <div className="hidden lg:flex lg:col-span-7 flex-col justify-between p-14 text-slate-100 relative overflow-hidden border-r border-slate-800/80">
        {/* Retícula arquitectónica sutil */}
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #94A3B8 1px, transparent 1px), linear-gradient(to bottom, #94A3B8 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-[#0F4C81] border border-white/15 flex items-center justify-center font-mono-num font-semibold text-sm text-white">
            360
          </div>
          <div>
            <div className="text-lg font-semibold tracking-tight leading-none">
              360PARTES <span className="text-amber-400 font-mono-num text-xs align-middle ml-1">ERP</span>
            </div>
            <div className="text-xs text-slate-400 font-mono-num mt-0.5">MULTI-INVENTARIO · TIEMPO REAL</div>
          </div>
        </div>

        <div className="relative z-10 max-w-xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded border border-slate-700 bg-slate-900/80 text-xs font-mono-num text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            PLATAFORMA OPERATIVA MULTI-SUCURSAL
          </div>
          <h1 className="text-4xl xl:text-5xl font-semibold tracking-tight leading-[1.12] text-white">
            Control exacto de inventario, ventas y permisos en cada sede.
          </h1>
          <p className="text-slate-400 text-base leading-relaxed">
            Arquitectura diseñada para operación comercial continua: lotes diferenciados, caja, créditos,
            auditoría en vivo y copiloto inteligente.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-4">
            {[
              { icon: Layers, title: 'Multi-Inventario', sub: 'Stock y lotes en vivo' },
              { icon: ShieldCheck, title: 'Control Granular', sub: 'Módulos y permisos' },
              { icon: Activity, title: 'Auditoría Total', sub: 'Trazabilidad exacta' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-3.5 rounded-lg border border-slate-800 bg-slate-900/70 space-y-1.5"
                >
                  <Icon size={17} className="text-amber-400" />
                  <div className="text-xs font-semibold text-slate-100">{item.title}</div>
                  <div className="text-[11px] text-slate-400">{item.sub}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs font-mono-num text-slate-500 border-t border-slate-800/80 pt-5">
          <span>360PARTES PLATFORM</span>
          <span>WEB &amp; ANDROID SYNC</span>
        </div>
      </div>

      {/* Panel Derecho de Acceso */}
      <div className="lg:col-span-5 flex items-center justify-center p-6 sm:p-12 bg-[#F4F5F7] dark:bg-[#0F141F]">
        <div className="w-full max-w-md space-y-7">
          <div className="lg:hidden flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-md bg-[#0F4C81] text-white flex items-center justify-center font-mono-num font-semibold text-xs">
              360
            </div>
            <span className="font-semibold text-lg tracking-tight text-slate-900 dark:text-white">
              360PARTES
            </span>
          </div>

          <div>
            <div className="text-xs font-mono-num uppercase tracking-[0.14em] text-slate-500 mb-1.5">
              Acceso autorizado
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
              Iniciar sesión
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Ingresa con tu correo corporativo y contraseña.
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
                <p className="text-rose-600 text-xs mt-1">{errors.email.message}</p>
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
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-rose-600 text-xs mt-1">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full py-3 mt-2"
            >
              <span>{isSubmitting ? 'Verificando acceso...' : 'Ingresar al sistema'}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
