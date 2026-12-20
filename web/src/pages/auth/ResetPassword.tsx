import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import apiClient from '../../api/client';
import { toast } from 'react-toastify';
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, ShieldCheck } from 'lucide-react';

const resetSchema = z
  .object({
    email: z.string().email('Correo inválido'),
    pin: z.string().length(6, 'El PIN debe tener exactamente 6 dígitos'),
    new_password: z.string().min(8, 'Mínimo 8 caracteres'),
    confirm_password: z.string().min(8, 'Mínimo 8 caracteres'),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: 'Las contraseñas no coinciden',
    path: ['confirm_password'],
  });

type ResetForm = z.infer<typeof resetSchema>;

export default function ResetPassword() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ResetForm>({
    resolver: zodResolver(resetSchema),
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const emailParam = params.get('email');
    if (emailParam) {
      setValue('email', emailParam);
    }
  }, [location, setValue]);

  const onSubmit = async (data: ResetForm) => {
    try {
      await apiClient.post('/auth/reset-password', {
        email: data.email.trim(),
        pin: data.pin.trim(),
        new_password: data.new_password,
      });
      toast.success('Contraseña restablecida correctamente');
      navigate('/login');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al restablecer la contraseña');
    }
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-[#030911] text-slate-100 grid grid-cols-1 lg:grid-cols-12">
      {/* Fondo unificado 3D estilo Landing */}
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
        className="pointer-events-none absolute left-[52%] top-[48%] -translate-x-1/2 -translate-y-1/2 w-[900px] h-[540px] rounded-full blur-[135px] animate-aurora-breathe"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(14, 165, 233, 0.25) 0%, rgba(6, 182, 212, 0.14) 42%, transparent 74%)',
        }}
      />

      {/* Panel izquierdo editorial */}
      <div className="hidden lg:flex lg:col-span-7 flex-col justify-between p-14 xl:p-20 relative z-10 border-r border-white/[0.07]">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3.5 group">
            <img
              src="/logo.png"
              alt="360PARTES"
              className="w-14 h-14 object-contain drop-shadow-[0_0_24px_rgba(34,211,238,0.55)] transition-transform group-hover:scale-105"
            />
            <div>
              <div className="text-lg font-semibold tracking-tight text-white leading-none">
                360PARTES
              </div>
              <div className="text-[10.5px] text-cyan-300/80 font-mono-num tracking-[0.16em] uppercase mt-1">
                Nueva Contraseña Segura
              </div>
            </div>
          </Link>

          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.05] hover:bg-white/[0.11] border border-white/[0.10] text-xs font-medium text-slate-200 backdrop-blur-md transition"
          >
            <ArrowLeft size={13} /> Volver al login
          </Link>
        </div>

        <div className="max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-400/[0.08] border border-cyan-300/20 text-[11px] font-mono-num uppercase tracking-[0.18em] text-cyan-200">
            <LockKeyhole size={12} /> Historial protegido contra reutilización
          </div>

          <h1 className="text-4xl xl:text-[3.35rem] font-medium tracking-[-0.035em] leading-[1.07] text-white">
            Establece tu{' '}
            <span className="font-serif-editorial italic font-normal text-[1.1em] bg-gradient-to-b from-white via-cyan-100 to-cyan-300 bg-clip-text text-transparent">
              nueva clave personal.
            </span>
          </h1>

          <p className="text-[15px] text-slate-300/80 leading-[1.68] max-w-md">
            Ingresa el PIN de 6 dígitos recibido en tu correo y elige una clave robusta (mínimo 8
            caracteres con mayúsculas, minúsculas, números y símbolos).
          </p>
        </div>

        <div className="flex items-center justify-between text-[11px] font-mono-num tracking-[0.12em] text-slate-400 border-t border-white/[0.08] pt-5 uppercase">
          <span>360PARTES · SEGURIDAD</span>
          <span className="flex items-center gap-2 text-cyan-200/85">
            <ShieldCheck size={13} className="text-emerald-400" />
            Protección TLS 1.3 · Ley 1581
          </span>
        </div>
      </div>

      {/* Panel derecho Liquid Glass */}
      <div className="lg:col-span-5 relative z-10 flex items-center justify-center p-6 sm:p-10">
        <Link
          to="/login"
          className="lg:hidden absolute top-5 left-5 px-3.5 py-2 rounded-full bg-white/[0.06] border border-white/[0.12] text-xs font-medium text-slate-200 inline-flex items-center gap-1.5 backdrop-blur-md"
        >
          <ArrowLeft size={14} /> Volver
        </Link>

        <div className="relative w-full max-w-[430px] rounded-[28px] p-7 sm:p-9 bg-[#071321]/80 backdrop-blur-2xl border border-cyan-200/[0.15] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_32px_90px_-24px_rgba(0,0,0,0.9),0_0_60px_-25px_rgba(34,211,238,0.28)] space-y-5 animate-modal-in">
          <div className="flex items-center gap-3.5">
            <img
              src="/logo.png"
              alt="360PARTES"
              className="w-14 h-14 object-contain drop-shadow-[0_0_20px_rgba(34,211,238,0.5)] shrink-0"
            />
            <div>
              <div className="text-[10.5px] font-mono-num uppercase tracking-[0.18em] text-cyan-300/90">
                Verificación PIN
              </div>
              <h2 className="text-2xl font-semibold tracking-tight text-white leading-tight">
                Cambiar contraseña
              </h2>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono-num uppercase tracking-[0.14em] text-slate-300/90 mb-1.5">
                Correo electrónico
              </label>
              <input
                {...register('email')}
                type="email"
                className="landing-dark-input"
                placeholder="usuario@empresa.com"
              />
              {errors.email && (
                <p className="text-rose-400 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-mono-num uppercase tracking-[0.14em] text-slate-300/90 mb-1.5">
                Código PIN (6 dígitos)
              </label>
              <input
                {...register('pin')}
                type="text"
                maxLength={6}
                className="landing-dark-input font-mono-num tracking-[0.45em] text-center text-lg font-semibold"
                placeholder="000000"
              />
              {errors.pin && <p className="text-rose-400 text-xs mt-1">{errors.pin.message}</p>}
            </div>

            <div>
              <label className="block text-[11px] font-mono-num uppercase tracking-[0.14em] text-slate-300/90 mb-1.5">
                Nueva contraseña
              </label>
              <div className="relative">
                <input
                  {...register('new_password')}
                  type={showPassword ? 'text' : 'password'}
                  className="landing-dark-input pr-11"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.new_password && (
                <p className="text-rose-400 text-xs mt-1">{errors.new_password.message}</p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-mono-num uppercase tracking-[0.14em] text-slate-300/90 mb-1.5">
                Confirmar nueva contraseña
              </label>
              <div className="relative">
                <input
                  {...register('confirm_password')}
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="landing-dark-input pr-11"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-200 cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.confirm_password && (
                <p className="text-rose-400 text-xs mt-1">{errors.confirm_password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-full bg-white text-[#04101D] font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_0_32px_-6px_rgba(103,232,249,0.75)] hover:shadow-[0_0_44px_-4px_rgba(103,232,249,0.95)] hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 transition cursor-pointer"
            >
              {isSubmitting ? 'Actualizando clave...' : 'Restablecer contraseña'}
              {!isSubmitting && <ArrowRight size={15} />}
            </button>
          </form>

          <div className="pt-2 border-t border-white/[0.08] text-center">
            <Link to="/login" className="text-xs text-slate-400 hover:text-cyan-300 transition">
              ← Volver al inicio de sesión
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
