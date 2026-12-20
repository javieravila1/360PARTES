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
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-[#FAF9F6] text-[#111214]">
      {/* Panel izquierdo editorial */}
      <div className="hidden lg:flex lg:col-span-7 flex-col justify-between p-14 xl:p-20 relative overflow-hidden bg-[#F3F1EC] border-r border-[#E4E1DA]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 editorial-grid-bg opacity-80"
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/logo.png"
              alt="360PARTES"
              className="w-12 h-12 object-contain transition-transform group-hover:scale-105"
            />
            <div>
              <div className="text-base font-bold tracking-[-0.02em] text-[#111214] leading-none">
                360PARTES
              </div>
              <div className="text-[10.5px] text-[#6B707C] font-mono-num tracking-[0.14em] uppercase mt-1">
                Recuperación Segura
              </div>
            </div>
          </Link>

          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#FAF9F6] border border-[#DDDAD2] text-xs font-semibold text-[#111214] transition"
          >
            <ArrowLeft size={13} /> Volver al login
          </Link>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E4E1DA] text-[11px] font-mono-num uppercase tracking-[0.14em] text-[#52555E]">
            <KeyRound size={12} className="text-[#0D4FB8]" /> Verificación por PIN de un solo uso
          </div>

          <h1 className="text-4xl xl:text-[3.3rem] font-semibold tracking-[-0.04em] leading-[1.06] text-[#111214]">
            Recupera el acceso a tu{' '}
            <span className="font-serif-editorial italic font-normal text-[1.12em] text-[#0D4FB8]">
              cuenta corporativa.
            </span>
          </h1>

          <p className="text-[15.5px] text-[#52555E] leading-[1.68] max-w-md">
            Enviaremos un código PIN temporal de 6 dígitos a tu correo registrado para que puedas
            definir una nueva contraseña segura.
          </p>

          <div className="flex items-center gap-3 p-4 rounded-2xl bg-white border border-[#E4E1DA] max-w-md">
            <MailCheck size={18} className="text-[#0D4FB8] shrink-0" />
            <span className="text-xs text-[#52555E] leading-relaxed">
              El PIN caduca automáticamente y el sistema valida tu historial de contraseñas para
              mantener tu cuenta protegida.
            </span>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-[11px] font-mono-num tracking-[0.12em] text-[#6B707C] border-t border-[#E4E1DA] pt-5 uppercase">
          <span>360PARTES · SEGURIDAD</span>
          <span className="flex items-center gap-2 text-[#111214]">
            <ShieldCheck size={13} className="text-[#15803D]" />
            Protección TLS 1.3 · Ley 1581
          </span>
        </div>
      </div>

      {/* Panel derecho */}
      <div className="lg:col-span-5 relative flex items-center justify-center p-6 sm:p-10 bg-[#FAF9F6]">
        <Link
          to="/login"
          className="lg:hidden absolute top-5 left-5 px-3.5 py-2 rounded-full bg-white border border-[#E4E1DA] text-xs font-semibold text-[#111214] inline-flex items-center gap-1.5"
        >
          <ArrowLeft size={14} /> Volver
        </Link>

        <div className="relative w-full max-w-[420px] rounded-[24px] p-7 sm:p-9 bg-white border border-[#E4E1DA] shadow-[0_20px_50px_-24px_rgba(17,18,20,0.12)] space-y-6 animate-modal-in">
          <div className="flex items-center gap-3.5">
            <img src="/logo.png" alt="360PARTES" className="w-12 h-12 object-contain shrink-0" />
            <div>
              <div className="text-[10.5px] font-mono-num uppercase tracking-[0.16em] text-[#0D4FB8] font-semibold">
                Restablecimiento
              </div>
              <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[#111214] leading-tight">
                Recuperar contraseña
              </h2>
            </div>
          </div>

          <p className="text-sm text-[#52555E] -mt-2">
            Ingresa tu correo electrónico y te enviaremos un PIN de verificación.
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

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-full bg-[#111214] hover:bg-[#26282E] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_10px_24px_-12px_rgba(17,18,20,0.45)] active:scale-[0.99] disabled:opacity-60 transition cursor-pointer"
            >
              {isSubmitting ? 'Enviando PIN...' : 'Enviar código PIN'}
              {!isSubmitting && <ArrowRight size={15} />}
            </button>
          </form>

          <div className="pt-4 border-t border-[#ECEAE4] flex items-center justify-between text-xs">
            <Link to="/login" className="text-[#52555E] hover:text-[#111214] transition">
              Volver al inicio de sesión
            </Link>
            <Link to="/reset-password" className="font-semibold text-[#0D4FB8] hover:underline">
              Ya tengo un PIN →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
