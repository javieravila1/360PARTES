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
                Nueva Contraseña Segura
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
            <LockKeyhole size={12} className="text-[#0D4FB8]" /> Historial protegido contra reutilización
          </div>

          <h1 className="text-4xl xl:text-[3.3rem] font-semibold tracking-[-0.04em] leading-[1.06] text-[#111214]">
            Establece tu{' '}
            <span className="font-serif-editorial italic font-normal text-[1.12em] text-[#0D4FB8]">
              nueva clave personal.
            </span>
          </h1>

          <p className="text-[15.5px] text-[#52555E] leading-[1.68] max-w-md">
            Ingresa el PIN de 6 dígitos recibido en tu correo y elige una clave robusta (mínimo 8
            caracteres con mayúsculas, minúsculas, números y símbolos).
          </p>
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

        <div className="relative w-full max-w-[420px] rounded-[24px] p-7 sm:p-9 bg-white border border-[#E4E1DA] shadow-[0_20px_50px_-24px_rgba(17,18,20,0.12)] space-y-5 animate-modal-in">
          <div className="flex items-center gap-3.5">
            <img src="/logo.png" alt="360PARTES" className="w-12 h-12 object-contain shrink-0" />
            <div>
              <div className="text-[10.5px] font-mono-num uppercase tracking-[0.16em] text-[#0D4FB8] font-semibold">
                Verificación PIN
              </div>
              <h2 className="text-2xl font-semibold tracking-[-0.03em] text-[#111214] leading-tight">
                Cambiar contraseña
              </h2>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono-num uppercase tracking-[0.12em] text-[#52555E] font-semibold mb-1.5">
                Correo electrónico
              </label>
              <input
                {...register('email')}
                type="email"
                className="editorial-input"
                placeholder="usuario@empresa.com"
              />
              {errors.email && (
                <p className="text-rose-600 text-xs mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-mono-num uppercase tracking-[0.12em] text-[#52555E] font-semibold mb-1.5">
                Código PIN (6 dígitos)
              </label>
              <input
                {...register('pin')}
                type="text"
                maxLength={6}
                className="editorial-input font-mono-num tracking-[0.45em] text-center text-lg font-semibold"
                placeholder="000000"
              />
              {errors.pin && <p className="text-rose-600 text-xs mt-1">{errors.pin.message}</p>}
            </div>

            <div>
              <label className="block text-[11px] font-mono-num uppercase tracking-[0.12em] text-[#52555E] font-semibold mb-1.5">
                Nueva contraseña
              </label>
              <div className="relative">
                <input
                  {...register('new_password')}
                  type={showPassword ? 'text' : 'password'}
                  className="editorial-input pr-11"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B707C] hover:text-[#111214] cursor-pointer"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.new_password && (
                <p className="text-rose-600 text-xs mt-1">{errors.new_password.message}</p>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-mono-num uppercase tracking-[0.12em] text-[#52555E] font-semibold mb-1.5">
                Confirmar nueva contraseña
              </label>
              <div className="relative">
                <input
                  {...register('confirm_password')}
                  type={showConfirmPassword ? 'text' : 'password'}
                  className="editorial-input pr-11"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B707C] hover:text-[#111214] cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.confirm_password && (
                <p className="text-rose-600 text-xs mt-1">{errors.confirm_password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-full bg-[#111214] hover:bg-[#26282E] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_10px_24px_-12px_rgba(17,18,20,0.45)] active:scale-[0.99] disabled:opacity-60 transition cursor-pointer"
            >
              {isSubmitting ? 'Actualizando clave...' : 'Restablecer contraseña'}
              {!isSubmitting && <ArrowRight size={15} />}
            </button>
          </form>

          <div className="pt-3 border-t border-[#ECEAE4] text-center">
            <Link to="/login" className="text-xs text-[#52555E] hover:text-[#0D4FB8] transition">
              ← Volver al inicio de sesión
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
