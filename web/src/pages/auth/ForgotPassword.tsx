import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, Link } from 'react-router-dom';
import apiClient from '../../api/client';
import { toast } from 'react-toastify';
import { ArrowLeft, ArrowRight, KeyRound, MailCheck, ShieldCheck } from 'lucide-react';

const forgotSchema = z.object({
  email: z.string().email('Ingresa un correo electrónico válido'),
});

type ForgotForm = z.infer<typeof forgotSchema>;

export default function ForgotPassword() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotForm>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data: ForgotForm) => {
    try {
      await apiClient.post('/auth/forgot-password', { email: data.email.trim() });
      toast.success('Se ha enviado un PIN de 6 dígitos a tu correo');
      navigate(`/reset-password?email=${encodeURIComponent(data.email.trim())}`);
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al enviar el código PIN');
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
                Recuperación Segura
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
            <KeyRound size={12} /> Verificación por PIN de un solo uso
          </div>

          <h1 className="text-4xl xl:text-[3.35rem] font-medium tracking-[-0.035em] leading-[1.07] text-white">
            Recupera el acceso a tu{' '}
            <span className="font-serif-editorial italic font-normal text-[1.1em] bg-gradient-to-b from-white via-cyan-100 to-cyan-300 bg-clip-text text-transparent">
              cuenta corporativa.
            </span>
          </h1>

          <p className="text-[15px] text-slate-300/80 leading-[1.68] max-w-md">
            Enviaremos un código PIN temporal de 6 dígitos a tu correo registrado para que puedas
            definir una nueva contraseña segura.
          </p>

          <div className="flex items-center gap-3 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] max-w-md">
            <MailCheck size={18} className="text-cyan-300 shrink-0" />
            <span className="text-xs text-slate-300 leading-relaxed">
              El PIN caduca automáticamente y el sistema valida tu historial de contraseñas para
              mantener tu cuenta protegida.
            </span>
          </div>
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

        <div className="relative w-full max-w-[430px] rounded-[28px] p-7 sm:p-9 bg-[#071321]/80 backdrop-blur-2xl border border-cyan-200/[0.15] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_32px_90px_-24px_rgba(0,0,0,0.9),0_0_60px_-25px_rgba(34,211,238,0.28)] space-y-6 animate-modal-in">
          <div className="flex items-center gap-3.5">
            <img
              src="/logo.png"
              alt="360PARTES"
              className="w-14 h-14 object-contain drop-shadow-[0_0_20px_rgba(34,211,238,0.5)] shrink-0"
            />
            <div>
              <div className="text-[10.5px] font-mono-num uppercase tracking-[0.18em] text-cyan-300/90">
                Restablecimiento
              </div>
              <h2 className="text-2xl font-semibold tracking-tight text-white leading-tight">
                Recuperar contraseña
              </h2>
            </div>
          </div>

          <p className="text-sm text-slate-400 -mt-2">
            Ingresa tu correo electrónico y te enviaremos un PIN de verificación.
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

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-full bg-white text-[#04101D] font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_0_32px_-6px_rgba(103,232,249,0.75)] hover:shadow-[0_0_44px_-4px_rgba(103,232,249,0.95)] hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 transition cursor-pointer"
            >
              {isSubmitting ? 'Enviando PIN...' : 'Enviar código PIN'}
              {!isSubmitting && <ArrowRight size={15} />}
            </button>
          </form>

          <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs">
            <Link to="/login" className="text-slate-400 hover:text-white transition">
              Volver al inicio de sesión
            </Link>
            <Link to="/reset-password" className="font-semibold text-cyan-300 hover:text-cyan-200 transition">
              Ya tengo un PIN →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
