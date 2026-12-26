import { useState } from 'react';
import {
  ExternalLink,
  Upload,
  Trash2,
  LayoutPanelLeft,
  AlignCenter,
  PanelRight,
  Sparkles,
  Image as ImageIcon,
  Palette,
  Square,
  Check,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../api/client';
import type { LoginDesignConfig, TenantBranding } from '../store/authStore';
import { resolveLoginDesign } from '../pages/auth/Login';
import { useTranslation } from 'react-i18next';

interface Props {
  branding: TenantBranding;
  tenantSlug?: string | null;
  ownerId?: string;
  onChangeLoginConfig: (patch: Partial<LoginDesignConfig>, debounceMs?: number) => void;
}

const LOGIN_PRESETS: Array<{
  id: string;
  label: string;
  subtitle: string;
  config: Partial<LoginDesignConfig>;
}> = [
  {
    id: 'editorial_light',
    label: 'Editorial Claro',
    subtitle: 'Dividido con foto difuminada',
    config: { layout: 'split', theme: 'light', background_style: 'photo', show_feature_cards: true },
  },
  {
    id: 'executive_dark',
    label: 'Ejecutivo Oscuro',
    subtitle: 'Fondo oscuro + gradiente de marca',
    config: { layout: 'split', theme: 'dark', background_style: 'gradient', show_feature_cards: true },
  },
  {
    id: 'brand_hero',
    label: 'Identidad de Marca',
    subtitle: 'Panel con color corporativo',
    config: { layout: 'split_reversed', theme: 'brand', background_style: 'gradient', show_feature_cards: true },
  },
  {
    id: 'minimal_centered',
    label: 'Centrado Minimalista',
    subtitle: 'Enfocado solo en el acceso',
    config: { layout: 'centered', theme: 'dark', background_style: 'photo', show_feature_cards: false },
  },
];

export default function LoginDesignCustomizer({
  branding,
  tenantSlug,
  ownerId,
  onChangeLoginConfig,
}: Props) {
  const { t } = useTranslation();
  const [uploadingBg, setUploadingBg] = useState(false);
  const design = resolveLoginDesign(branding.login_config);
  const primary = branding.primary_color || '#0F4C81';
  const accent = branding.accent_color || '#D97706';
  const isDark = design.theme === 'dark';
  const isBrand = design.theme === 'brand';
  const isDarkHero = isDark || isBrand;

  const previewUrl = tenantSlug
    ? `/login?org=${encodeURIComponent(tenantSlug)}`
    : ownerId
      ? `/login?owner=${encodeURIComponent(ownerId)}`
      : '/login';

  const handleUploadBg = async (file: File) => {
    setUploadingBg(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiClient.post('/files/upload-logo', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onChangeLoginConfig({ background_image_url: res.data.url, background_style: 'photo' }, 100);
      toast.success(t('Imagen de fondo del Login actualizada'));
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('Error al subir la imagen de fondo'));
    } finally {
      setUploadingBg(false);
    }
  };

  return (
    <div className="floating-card p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 dark:border-white/[0.08] pb-4">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
            <Sparkles size={15} style={{ color: primary }} />
             {t('Diseño de la Pantalla de Inicio de Sesión (Login)')} </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
             {t('Personaliza la distribución, estilo, fondo y textos del Login que verán tus empleados y socios en tu portal.')} </p>
        </div>
        <a
          href={previewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary text-xs px-3.5 py-2 inline-flex items-center gap-1.5"
        >
          <ExternalLink size={13} />  {t('Abrir vista previa del Login')} </a>
      </div>

      {/* Presets rápidos de Login */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {LOGIN_PRESETS.map((preset) => {
          const active =
            design.layout === preset.config.layout &&
            design.theme === preset.config.theme &&
            design.background_style === preset.config.background_style;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChangeLoginConfig(preset.config, 120)}
              className={`text-left p-3 rounded-xl border transition cursor-pointer ${
                active
                  ? 'border-transparent ring-2 bg-slate-50 dark:bg-white/[0.06]'
                  : 'border-slate-200 dark:border-white/[0.1] hover:border-slate-400'
              }`}
              style={active ? { boxShadow: `0 0 0 2px ${primary}` } : undefined}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-semibold text-slate-900 dark:text-white">{t(preset.label)}</span>
                {active && <Check size={13} style={{ color: primary }} />}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{t(preset.subtitle)}</div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Controles */}
        <div className="xl:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Distribución */}
            <div>
              <label className="label-field">{t('Distribución')}</label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { k: 'split', label: t('Clásico'), icon: LayoutPanelLeft },
                  { k: 'split_reversed', label: t('Invertido'), icon: PanelRight },
                  { k: 'centered', label: t('Centrado'), icon: AlignCenter },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = design.layout === opt.k;
                  return (
                    <button
                      key={opt.k}
                      type="button"
                      data-no-auto-icon="true"
                      onClick={() => onChangeLoginConfig({ layout: opt.k }, 120)}
                      className={`py-2 px-1.5 rounded-lg text-[11px] font-medium border flex flex-col items-center gap-1 transition cursor-pointer ${
                        active
                          ? 'text-white border-transparent'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                      style={active ? { backgroundColor: primary } : undefined}
                    >
                      <Icon size={14} />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tema visual */}
            <div>
              <label className="label-field">{t('Estilo visual')}</label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { k: 'light', label: t('Claro') },
                  { k: 'dark', label: t('Oscuro') },
                  { k: 'brand', label: t('Marca') },
                ].map((opt) => {
                  const active = design.theme === opt.k;
                  return (
                    <button
                      key={opt.k}
                      type="button"
                      data-no-auto-icon="true"
                      onClick={() => onChangeLoginConfig({ theme: opt.k }, 120)}
                      className={`py-2 px-2 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                        active
                          ? 'text-white border-transparent'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                      style={active ? { backgroundColor: primary } : undefined}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fondo */}
            <div>
              <label className="label-field">{t('Tipo de fondo')}</label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { k: 'photo', label: t('Foto'), icon: ImageIcon },
                  { k: 'gradient', label: t('Gradiente'), icon: Palette },
                  { k: 'solid', label: t('Sólido'), icon: Square },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = design.background_style === opt.k;
                  return (
                    <button
                      key={opt.k}
                      type="button"
                      data-no-auto-icon="true"
                      onClick={() => onChangeLoginConfig({ background_style: opt.k }, 120)}
                      className={`py-2 px-1.5 rounded-lg text-[11px] font-medium border flex flex-col items-center gap-1 transition cursor-pointer ${
                        active
                          ? 'text-white border-transparent'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                      style={active ? { backgroundColor: primary } : undefined}
                    >
                      <Icon size={13} />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Imagen de portada personalizada */}
          {design.background_style === 'photo' && (
            <div className="p-3 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.02] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold">{t('Imagen de fondo del Login')}</span>
                <div className="flex items-center gap-2">
                  <label className="btn-secondary cursor-pointer inline-flex text-xs px-3 py-1.5">
                    <Upload size={13} />
                    {uploadingBg ? t('Subiendo...') : t('Subir imagen propia')}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadBg(f);
                      }}
                    />
                  </label>
                  {design.background_image_url && (
                    <button
                      type="button"
                      onClick={() => onChangeLoginConfig({ background_image_url: null }, 120)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border border-rose-500/35 text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
                    >
                      <Trash2 size={12} />  {t('Quitar')} </button>
                  )}
                </div>
              </div>
              <input
                type="text"
                placeholder={t('O pega URL directa de una fotografía (opcional)...')}
                value={design.background_image_url || ''}
                onChange={(e) => onChangeLoginConfig({ background_image_url: e.target.value }, 500)}
                className="input-field text-xs"
              />
            </div>
          )}

          {/* Textos personalizables */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label-field">{t('Etiqueta superior')}</label>
              <input
                value={design.badge_text}
                onChange={(e) => onChangeLoginConfig({ badge_text: e.target.value }, 450)}
                className="input-field text-xs"
                maxLength={60}
              />
            </div>
            <div>
              <label className="label-field">{t('Título del formulario')}</label>
              <input
                value={design.form_title}
                onChange={(e) => onChangeLoginConfig({ form_title: e.target.value }, 450)}
                className="input-field text-xs"
                maxLength={60}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label-field">{t('Titular de bienvenida')}</label>
              <input
                value={design.headline}
                onChange={(e) => onChangeLoginConfig({ headline: e.target.value }, 450)}
                className="input-field text-xs"
                maxLength={140}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label-field">{t('Descripción de portada')}</label>
              <textarea
                rows={2}
                value={design.description}
                onChange={(e) => onChangeLoginConfig({ description: e.target.value }, 450)}
                className="input-field text-xs"
                maxLength={320}
              />
            </div>
            <div>
              <label className="label-field">{t('Subtítulo del formulario')}</label>
              <input
                value={design.form_subtitle}
                onChange={(e) => onChangeLoginConfig({ form_subtitle: e.target.value }, 450)}
                className="input-field text-xs"
                maxLength={160}
              />
            </div>
            <div>
              <label className="label-field">{t('Texto del botón')}</label>
              <input
                value={design.button_text}
                onChange={(e) => onChangeLoginConfig({ button_text: e.target.value }, 450)}
                className="input-field text-xs"
                maxLength={50}
              />
            </div>
          </div>

          {design.layout !== 'centered' && (
            <label className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200/70 dark:border-white/[0.08] cursor-pointer">
              <div>
                <div className="text-xs font-semibold">{t('Mostrar tarjetas informativas en la portada')}</div>
                <div className="text-[11px] text-slate-500">
                   {t('Muestra los 3 bloques de beneficios (Multi-Bodega, Pagos/DIAN, Auditoría).')} </div>
              </div>
              <input
                type="checkbox"
                checked={design.show_feature_cards}
                onChange={(e) => onChangeLoginConfig({ show_feature_cards: e.target.checked }, 120)}
                className="rounded cursor-pointer"
              />
            </label>
          )}
        </div>

        {/* Vista previa en vivo del Login */}
        <div className="xl:col-span-5 flex flex-col">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
             {t('Vista previa en tiempo real')} </div>
          <div
            className="flex-1 min-h-[290px] rounded-2xl overflow-hidden border border-slate-300/80 dark:border-white/[0.12] shadow-inner relative"
            style={{
              backgroundColor: isDark
                ? branding.dark_background_color || '#060B16'
                : isBrand
                  ? primary
                  : branding.background_color || '#F4F8FF',
              backgroundImage:
                design.background_style === 'gradient'
                  ? `radial-gradient(280px 200px at 15% 15%, color-mix(in srgb, ${accent} 34%, transparent), transparent 70%), linear-gradient(135deg, ${isBrand ? primary : isDark ? '#0B1528' : '#EAF2FF'}, ${isDark ? '#060B16' : isBrand ? '#071124' : '#F4F8FF'})`
                  : undefined,
            }}
          >
            {design.background_style === 'photo' && (
              <img
                src={design.background_image_url || '/images/auth-bg.webp'}
                alt=""
                className="absolute inset-0 w-full h-full object-cover opacity-30 blur-[2px] pointer-events-none"
              />
            )}

            {design.layout === 'centered' ? (
              <div className="relative z-10 h-full p-5 flex flex-col items-center justify-center gap-3 text-center">
                <div className={`text-[10px] font-bold uppercase tracking-widest ${isDarkHero ? 'text-white/80' : 'text-slate-600'}`}>
                  {design.badge_text}
                </div>
                <div className={`text-sm font-bold leading-snug max-w-[260px] ${isDarkHero ? 'text-white' : 'text-slate-900'}`}>
                  {design.headline}
                </div>
                <div
                  className="w-full max-w-[230px] rounded-xl p-4 border shadow-lg text-left space-y-2.5"
                  style={{
                    backgroundColor: isDark
                      ? branding.dark_surface_color || '#0F172A'
                      : branding.surface_color || '#FFFFFF',
                    borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.1)',
                    color: isDark ? '#F1F5F9' : '#0F172A',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <img
                      src={branding.logo_url || '/logo.png'}
                      alt=""
                      className="w-6 h-6 object-contain rounded"
                    />
                    <div className="min-w-0">
                      <div className="text-[9px] font-bold truncate" style={{ color: primary }}>
                        {branding.brand_name}
                      </div>
                      <div className="text-xs font-bold leading-none truncate">{design.form_title}</div>
                    </div>
                  </div>
                  <div className="h-5 rounded bg-slate-200/70 dark:bg-white/10" />
                  <div className="h-5 rounded bg-slate-200/70 dark:bg-white/10" />
                  <div
                    className="h-6 rounded-full text-[9.5px] font-semibold text-white flex items-center justify-center truncate px-2"
                    style={{ backgroundColor: primary }}
                  >
                    {design.button_text}
                  </div>
                </div>
              </div>
            ) : (
              <div className="relative z-10 h-full grid grid-cols-12">
                <div
                  className={`col-span-7 p-4 flex flex-col justify-between ${
                    design.layout === 'split_reversed' ? 'order-2' : 'order-1'
                  } ${isDarkHero ? 'text-white' : 'text-slate-900'}`}
                >
                  <div className="flex items-center gap-2">
                    <img
                      src={branding.logo_url || '/logo.png'}
                      alt=""
                      className="w-6 h-6 object-contain rounded"
                    />
                    <span className="text-[10px] font-bold truncate">{branding.brand_name}</span>
                  </div>
                  <div className="space-y-1.5 my-2">
                    <span className="inline-block px-2 py-0.5 rounded-full text-[8px] font-semibold bg-white/15 border border-white/20">
                      {design.badge_text}
                    </span>
                    <div className="text-xs font-bold leading-snug line-clamp-3">{design.headline}</div>
                    <div className="text-[9px] opacity-75 line-clamp-2">{design.description}</div>
                    {design.show_feature_cards && (
                      <div className="grid grid-cols-3 gap-1 pt-1">
                        {['01', '02', '03'].map((c) => (
                          <div
                            key={c}
                            className={`p-1.5 rounded-lg border text-[8px] font-semibold ${
                              isDarkHero
                                ? 'bg-white/10 border-white/15 text-white'
                                : 'bg-white/90 border-slate-200 text-slate-700'
                            }`}
                          >
                            {c}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="text-[8px] opacity-60 uppercase">{branding.brand_name}</div>
                </div>

                <div
                  className={`col-span-5 p-3 flex items-center justify-center ${
                    design.layout === 'split_reversed' ? 'order-1' : 'order-2'
                  }`}
                  style={{
                    backgroundColor: isDark
                      ? branding.dark_background_color || '#060B16'
                      : branding.background_color || '#F4F8FF',
                  }}
                >
                  <div
                    className="w-full rounded-xl p-3 border shadow-md space-y-2"
                    style={{
                      backgroundColor: isDark
                        ? branding.dark_surface_color || '#0F172A'
                        : branding.surface_color || '#FFFFFF',
                      borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.1)',
                      color: isDark ? '#F1F5F9' : '#0F172A',
                    }}
                  >
                    <div className="text-[10px] font-bold truncate">{design.form_title}</div>
                    <div className="text-[8px] opacity-70 line-clamp-2">{design.form_subtitle}</div>
                    <div className="h-4 rounded bg-slate-200/70 dark:bg-white/10" />
                    <div className="h-4 rounded bg-slate-200/70 dark:bg-white/10" />
                    <div
                      className="h-5 rounded-full text-[8.5px] font-semibold text-white flex items-center justify-center truncate px-1.5"
                      style={{ backgroundColor: primary }}
                    >
                      {design.button_text}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
