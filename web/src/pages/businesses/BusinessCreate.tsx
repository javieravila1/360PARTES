import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import apiClient from '../../api/client';
import { toast } from 'react-toastify';
import { ArrowLeft, ArrowRight, Building2, Globe, ShieldCheck, Store } from 'lucide-react';
import { useBusinessStore } from '../../store/businessStore';
import { businessPath } from '../../utils/routes';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from 'react-i18next';
import ModuleQuickGuide from '../../components/ModuleQuickGuide';
import { STANDALONE_VIEW_GUIDES } from '../../utils/viewGuides';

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
  const { t } = useTranslation();
  const navigate = useNavigate();
  const setCurrentBusiness = useBusinessStore((state) => state.setCurrentBusiness);
  const branding = useAuthStore((state) => state.user?.tenant_config?.branding);
  const [loading, setLoading] = useState(false);

  const brandName = branding?.brand_name || '360PARTES';
  const bizSingular = branding?.business_label_singular || t('Sede / Negocio');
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
      toast.success(t('{{v0}} creado exitosamente', { v0: bizSingular }));
      setCurrentBusiness(response.data);
      navigate(businessPath(response.data.id, 'principal'));
    } catch (error: any) {
      toast.error(error.response?.data?.detail || t('Error al crear el negocio'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-[#F4F8FF] text-[#0B1F3A]">
      {/* Panel izquierdo con fotografía difuminada y fusión natural hacia el formulario */}
      <div className="hidden lg:flex lg:col-span-7 flex-col justify-between p-14 xl:p-20 relative overflow-hidden bg-[#F4F8FF]">
        <img
          src="/images/auth-bg.webp"
          alt=""
          aria-hidden="true"
          style={{
            maskImage:
              'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.82) 55%, rgba(0,0,0,0) 98%)',
            WebkitMaskImage:
              'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.82) 55%, rgba(0,0,0,0) 98%)',
          }}
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover scale-105 blur-[4px] opacity-45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#EAF2FF]/75 via-[#EFF6FF]/78 to-[#F4F8FF]"
        />

        {/* Cabecera */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={logoSrc} alt={brandName} className="w-12 h-12 object-contain" />
            <div>
              <div className="font-display text-base font-bold tracking-[-0.02em] text-[#0B1F3A] leading-none">
                {brandName}
              </div>
              <div className="text-[11px] font-medium text-[#52698E] mt-1">
                 {t('Gestión Multi-Sede')} </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/businesses')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#EAF2FF] border border-[#C4D7F2] text-xs font-semibold text-[#0B1F3A] transition cursor-pointer"
          >
            <ArrowLeft size={13} />  {t('Volver a mis sedes')} </button>
        </div>

        {/* Contenido central */}
        <div className="relative z-10 max-w-xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#D3E2F7] text-[12px] font-semibold text-[#1D4ED8]">
            <span className="w-2 h-2 rounded-full bg-[#1D4ED8]" />
             {t('Nueva sucursal o bodega')} </div>

          <h1 className="font-display text-4xl xl:text-[3.2rem] font-bold tracking-[-0.03em] leading-[1.06] text-[#0B1F3A]">
             {t('Abre una nueva sede con')}{' '}
            <span className="text-[#1D4ED8]">{t('control desde el primer día.')}</span>
          </h1>

          <p className="text-[15.5px] text-[#455C82] leading-[1.65] max-w-md">
             {t('Cada sede queda conectada a tus marcas, categorías, permisos de equipo y reportes consolidados en tiempo real.')} </p>

          <div className="pt-2 grid grid-cols-3 gap-3.5">
            {[
              { icon: Store, code: '01', title: t('Caja y Stock'), sub: t('Bodega independiente') },
              { icon: Globe, code: '02', title: t('Multi-Moneda'), sub: t('Reglas fiscales listas') },
              { icon: Building2, code: '03', title: t('Consolidado'), sub: t('Reportes globales') },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.code}
                  className="p-4 rounded-2xl bg-white/95 border border-[#D3E2F7] shadow-[0_10px_24px_-18px_rgba(29,78,216,0.2)]"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold text-[#1D4ED8] tabular-nums">
                      {item.code}
                    </span>
                    <Icon size={15} className="text-[#455C82]" />
                  </div>
                  <div className="text-xs font-bold text-[#0B1F3A]">{item.title}</div>
                  <div className="text-[11px] text-[#52698E] mt-0.5">{item.sub}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pie */}
        <div className="relative z-10 flex items-center justify-between text-[11.5px] font-medium text-[#52698E] border-t border-[#D3E2F7]/80 pt-5">
          <span>{t('{{v0}} · Software Comercial', { v0: brandName })}</span>
          <span className="flex items-center gap-2 text-[#0B1F3A] font-semibold">
            <ShieldCheck size={14} className="text-[#15803D]" />
             {t('Web y Android sincronizados')} </span>
        </div>
      </div>

      {/* Panel derecho: Formulario limpio */}
      <div className="lg:col-span-5 relative flex items-center justify-center p-6 sm:p-10 bg-[#F4F8FF]">
        <button
          type="button"
          onClick={() => navigate('/businesses')}
          className="lg:hidden absolute top-5 left-5 px-3.5 py-2 rounded-full bg-white border border-[#D3E2F7] text-xs font-semibold text-[#0B1F3A] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft size={14} />  {t('Volver')} </button>

        <div className="relative w-full max-w-[440px] mt-10 lg:mt-0 rounded-[24px] p-7 sm:p-9 bg-white border border-[#D3E2F7] shadow-[0_20px_50px_-24px_rgba(29,78,216,0.18)] space-y-6 animate-modal-in">
          <div className="flex items-center gap-3.5">
            <img src={logoSrc} alt={brandName} className="w-12 h-12 object-contain shrink-0" />
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#1D4ED8]">
                 {t('Nueva sucursal')} </div>
              <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#0B1F3A] leading-tight">
                {t('Crear {{v0}}', { v0: bizSingular })}</h2>
            </div>
          </div>

          <p className="text-sm text-[#455C82] -mt-2">
             {t('Registra los datos iniciales de tu sede. Luego podrás activar ubicación en mapa, pagos en línea y facturación electrónica.')} </p>

          <ModuleQuickGuide {...STANDALONE_VIEW_GUIDES.business_create} />

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-[11.5px] font-semibold text-[#3B5278] mb-1.5">
                 {t('Nombre del negocio *')} </label>
              <input
                {...register('name')}
                className="editorial-input"
                placeholder={t('Ej. Sede Norte · Repuestos')}
              />
              {errors.name && (
                <p className="text-rose-600 text-xs mt-1">{t(errors.name.message || "")}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[11.5px] font-semibold text-[#3B5278] mb-1.5">
                   {t('NIT / RUT (Opcional)')} </label>
                <input
                  {...register('tax_id')}
                  className="editorial-input"
                  placeholder="900.123.456-7"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-semibold text-[#3B5278] mb-1.5">
                   {t('Teléfono (Opcional)')} </label>
                <input
                  {...register('phone')}
                  className="editorial-input"
                  placeholder="+57 300 000 0000"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#3B5278] mb-1.5">
                 {t('Dirección física (Opcional)')} </label>
              <input
                {...register('address')}
                className="editorial-input"
                placeholder={t('Calle 10 # 20-30, Ciudad')}
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-semibold text-[#3B5278] mb-1.5">
                 {t('Moneda principal')} </label>
              <select {...register('currency')} className="editorial-input cursor-pointer">
                {CURRENCY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 rounded-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_12px_28px_-10px_rgba(29,78,216,0.55)] active:scale-[0.99] disabled:opacity-60 transition cursor-pointer"
            >
              {loading ? t('Creando sede...') : t('Crear {{v0}}', { v0: bizSingular })}
              {!loading && <ArrowRight size={15} />}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
