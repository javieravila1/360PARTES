import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import apiClient from '../../api/client';
import { toast } from 'react-toastify';
import { ArrowLeft, ArrowRight, Building2, Globe, ShieldCheck, Sparkles, Store } from 'lucide-react';
import { useBusinessStore } from '../../store/businessStore';
import { useAuthStore } from '../../store/authStore';

const schema = z.object({
  name: z.string().min(2, 'Ingresa al menos 2 caracteres'),
  tax_id: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  currency: z.string(),
});

type FormValues = z.infer<typeof schema>;

const CURRENCY_OPTIONS = [
  { value: 'COP', label: 'COP — Peso Colombiano ($)' },
  { value: 'USD', label: 'USD — Dólar Estadounidense ($)' },
  { value: 'MXN', label: 'MXN — Peso Mexicano ($)' },
  { value: 'PEN', label: 'PEN — Sol Peruano (S/)' },
  { value: 'CLP', label: 'CLP — Peso Chileno ($)' },
  { value: 'EUR', label: 'EUR — Euro (€)' },
];

export default function BusinessCreate() {
  const navigate = useNavigate();
  const setCurrentBusiness = useBusinessStore((state) => state.setCurrentBusiness);
  const branding = useAuthStore((state) => state.user?.tenant_config?.branding);
  const [loading, setLoading] = useState(false);

  const brandName = branding?.brand_name || '360PARTES';
  const bizSingular = branding?.business_label_singular || 'Sede / Negocio';
  const logoSrc = branding?.logo_url || '/logo.png';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      currency: 'COP',
    },
  });

  const onSubmit = async (data: FormValues) => {
    setLoading(true);
    try {
      const response = await apiClient.post('/businesses/', data);
      toast.success(`${bizSingular} creado exitosamente`);
      setCurrentBusiness(response.data);
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Error al crear el negocio');
    } finally {
      setLoading(false);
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
        className="pointer-events-none absolute left-[45%] top-[48%] -translate-x-1/2 -translate-y-1/2 w-[900px] h-[540px] rounded-full blur-[135px] animate-aurora-breathe"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(14, 165, 233, 0.25) 0%, rgba(6, 182, 212, 0.14) 42%, transparent 74%)',
        }}
      />

      {/* Panel izquierdo: Formulario Liquid Glass */}
      <div className="lg:col-span-6 relative z-10 flex items-center justify-center p-6 sm:p-10">
        <button
          type="button"
          onClick={() => navigate('/businesses')}
          className="absolute top-6 left-6 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] text-xs font-medium text-slate-200 backdrop-blur-md transition cursor-pointer"
        >
          <ArrowLeft size={14} /> Volver a mis sedes
        </button>

        <div className="relative w-full max-w-[460px] mt-10 lg:mt-0 rounded-[28px] p-7 sm:p-9 bg-[#071321]/80 backdrop-blur-2xl border border-cyan-200/[0.15] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_32px_90px_-24px_rgba(0,0,0,0.9),0_0_60px_-25px_rgba(34,211,238,0.28)] space-y-6 animate-modal-in">
          <div className="flex items-center gap-3.5">
            <img
              src={logoSrc}
              alt={brandName}
              className="w-14 h-14 object-contain drop-shadow-[0_0_20px_rgba(34,211,238,0.5)] shrink-0"
            />
            <div>
              <div className="text-[10.5px] font-mono-num uppercase tracking-[0.18em] text-cyan-300/90">
                Nueva sucursal
              </div>
              <h2 className="text-2xl font-semibold tracking-tight text-white leading-tight">
                Crear {bizSingular}
              </h2>
            </div>
          </div>

          <p className="text-sm text-slate-400 -mt-2">
            Configura los datos base de tu nueva sede. Luego podrás activar georreferenciación,
            pagos online y facturación electrónica.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono-num uppercase tracking-[0.14em] text-slate-300/90 mb-1.5">
                Nombre del negocio *
              </label>
              <input
                {...register('name')}
                className="landing-dark-input"
                placeholder="Ej. Sede Norte · Repuestos XYZ"
              />
              {errors.name && (
                <p className="text-rose-400 text-xs mt-1">{errors.name.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11px] font-mono-num uppercase tracking-[0.14em] text-slate-300/90 mb-1.5">
                  NIT / RUT (Opcional)
                </label>
                <input
                  {...register('tax_id')}
                  className="landing-dark-input"
                  placeholder="900.123.456-7"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono-num uppercase tracking-[0.14em] text-slate-300/90 mb-1.5">
                  Teléfono (Opcional)
                </label>
                <input
                  {...register('phone')}
                  className="landing-dark-input"
                  placeholder="+57 300 000 0000"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono-num uppercase tracking-[0.14em] text-slate-300/90 mb-1.5">
                Dirección física (Opcional)
              </label>
              <input
                {...register('address')}
                className="landing-dark-input"
                placeholder="Calle 10 # 20-30, Ciudad"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono-num uppercase tracking-[0.14em] text-slate-300/90 mb-1.5">
                Moneda principal
              </label>
              <select {...register('currency')} className="landing-dark-input cursor-pointer">
                {CURRENCY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-[#071321] text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 rounded-full bg-white text-[#04101D] font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_0_32px_-6px_rgba(103,232,249,0.75)] hover:shadow-[0_0_44px_-4px_rgba(103,232,249,0.95)] hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 transition cursor-pointer"
            >
              {loading ? 'Creando sede...' : `Crear ${bizSingular}`}
              {!loading && <ArrowRight size={15} />}
            </button>
          </form>
        </div>
      </div>

      {/* Panel derecho editorial */}
      <div className="hidden lg:flex lg:col-span-6 flex-col justify-between p-14 xl:p-20 relative z-10 border-l border-white/[0.07]">
        <div className="flex items-center justify-end gap-3">
          <div className="text-right">
            <div className="text-lg font-semibold tracking-tight text-white leading-none">
              {brandName}
            </div>
            <div className="text-[10.5px] text-cyan-300/80 font-mono-num tracking-[0.16em] uppercase mt-1">
              Expansión Multi-Sede
            </div>
          </div>
          <img
            src={logoSrc}
            alt={brandName}
            className="w-14 h-14 object-contain drop-shadow-[0_0_24px_rgba(34,211,238,0.55)]"
          />
        </div>

        <div className="max-w-lg ml-auto text-right space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-400/[0.08] border border-cyan-300/20 text-[11px] font-mono-num uppercase tracking-[0.18em] text-cyan-200">
            <Sparkles size={12} /> Listo para operar en segundos
          </div>

          <h1 className="text-4xl xl:text-[3.3rem] font-medium tracking-[-0.035em] leading-[1.07] text-white">
            Lanza nuevas sucursales con{' '}
            <span className="font-serif-editorial italic font-normal text-[1.1em] bg-gradient-to-b from-white via-cyan-100 to-cyan-300 bg-clip-text text-transparent">
              control total.
            </span>
          </h1>

          <p className="text-[15px] text-slate-300/80 leading-[1.68] max-w-md ml-auto">
            Cada sede nace integrada a tu inventario global, catálogo de marcas/categorías, permisos
            de encargados y analítica financiera en vivo.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-2 text-left">
            {[
              { icon: Store, title: 'POS & Stock', sub: 'Bodega independiente' },
              { icon: Globe, title: 'Multi-Moneda', sub: 'Reglas fiscales listas' },
              { icon: Building2, title: 'Consolidado', sub: 'Informe global en vivo' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] backdrop-blur-md"
                >
                  <Icon size={15} className="text-cyan-300 mb-2" />
                  <div className="text-xs font-semibold text-white">{item.title}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{item.sub}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 text-[11px] font-mono-num tracking-[0.12em] text-slate-400 border-t border-white/[0.08] pt-5 uppercase">
          <ShieldCheck size={14} className="text-emerald-400" />
          <span>Aislamiento Multi-Tenant · Web &amp; Android</span>
        </div>
      </div>
    </div>
  );
}
