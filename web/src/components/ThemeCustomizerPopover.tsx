import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Sun,
  Moon,
  ChevronDown,
  SlidersHorizontal,
  Check,
  Eye,
  Type,
  Palette,
  Building2,
  RotateCcw,
  Upload,
  Trash2,
  Loader2,
  AlertCircle,
  ExternalLink,
  Monitor,
  SquareRoundCorner,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../api/client';
import { useAuthStore, type TenantBranding } from '../store/authStore';
import { useBusinessStore } from '../store/businessStore';
import { businessPath } from '../utils/routes';
import { useThemeStore, type PersonalVisualPrefs } from '../store/themeStore';
import {
  THEME_PRESETS,
  COLOR_FIELD_KEYS,
  COLOR_FIELDS_META,
  FONT_SCALE_OPTIONS,
  CONTRAST_OPTIONS,
  RADIUS_OPTIONS,
  isValidHexColor,
} from '../constants/themePresets';

type PopoverTab = 'theme' | 'colors' | 'identity';

interface ThemeCustomizerPopoverProps {
  /** Ruta explícita para "Vista completa"; si se omite, se deduce según contexto de negocio. */
  fullViewPath?: string;
}

export default function ThemeCustomizerPopover({ fullViewPath }: ThemeCustomizerPopoverProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const updateBrandingLocal = useAuthStore((s) => s.updateBrandingLocal);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);

  const userId = user?.id || 'anonymous';
  const isEmployeeOnly = Boolean(user?.is_employee && !user?.is_superadmin);
  const canCustomizeTenant = !isEmployeeOnly;

  const personalPrefs = useThemeStore((s) => s.userPrefsById[userId]) || {};
  const setUserPrefs = useThemeStore((s) => s.setUserPrefs);
  const resetUserPrefs = useThemeStore((s) => s.resetUserPrefs);

  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<PopoverTab>('theme');
  const [syncState, setSyncState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [isDarkDom, setIsDarkDom] = useState(() =>
    typeof window !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );

  // Borradores locales únicamente mientras el usuario escribe un HEX incompleto
  const [colorDrafts, setColorDrafts] = useState<Record<string, string>>({});

  const containerRef = useRef<HTMLDivElement | null>(null);
  const pendingPatchRef = useRef<Partial<TenantBranding>>({});
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveSeqRef = useRef(0);

  const branding = user?.tenant_config?.branding;
  const brandName = branding?.brand_name || '360PARTES';
  const primaryColor = branding?.primary_color || '#0F4C81';

  // Sincroniza estado visual oscuro con el DOM
  useEffect(() => {
    const sync = () => setIsDarkDom(document.documentElement.classList.contains('dark'));
    sync();
    window.addEventListener('erp-theme-sync', sync);
    return () => window.removeEventListener('erp-theme-sync', sync);
  }, []);

  // Cierre por clic externo o tecla Escape
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const flushPendingBranding = useCallback(async () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const patchToSend = { ...pendingPatchRef.current };
    pendingPatchRef.current = {};
    if (Object.keys(patchToSend).length === 0) return;

    const payload: Record<string, any> = { ...patchToSend };
    if ('logo_url' in payload) {
      payload.logo_url =
        typeof payload.logo_url === 'string' && payload.logo_url.trim()
          ? payload.logo_url.trim()
          : null;
    }

    const seq = ++saveSeqRef.current;
    setSyncState('saving');
    try {
      await apiClient.put('/auth/my-branding', payload);
      if (seq === saveSeqRef.current) setSyncState('saved');
    } catch (e: any) {
      if (seq === saveSeqRef.current) setSyncState('error');
      toast.error(e?.response?.data?.detail || 'No se pudo guardar la personalización');
    }
  }, []);

  // Asegura persistir cambios pendientes al desmontar
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      const remaining = { ...pendingPatchRef.current };
      pendingPatchRef.current = {};
      if (Object.keys(remaining).length > 0 && canCustomizeTenant) {
        apiClient.put('/auth/my-branding', remaining).catch(() => {});
      }
    };
  }, [canCustomizeTenant]);

  const applyTenantBrandingPatch = (patch: Partial<TenantBranding>, debounceMs = 180) => {
    if (!canCustomizeTenant) return;
    const safePatch: Partial<TenantBranding> = {};
    for (const [k, v] of Object.entries(patch)) {
      if (COLOR_FIELD_KEYS.has(k)) {
        if (isValidHexColor(v)) {
          (safePatch as any)[k] = v.trim();
        }
      } else {
        (safePatch as any)[k] = v;
      }
    }
    if (Object.keys(safePatch).length === 0) return;

    updateBrandingLocal(safePatch);
    pendingPatchRef.current = { ...pendingPatchRef.current, ...safePatch };
    setSyncState('saving');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      flushPendingBranding();
    }, debounceMs);
  };

  // Valores efectivos actuales (tenant para dueño/superadmin; personal override -> tenant para encargado)
  const effectiveThemeMode = (
    isEmployeeOnly
      ? personalPrefs.theme_mode || branding?.theme_mode || 'system'
      : branding?.theme_mode || 'system'
  ) as 'system' | 'light' | 'dark';

  const effectiveContrast = (
    isEmployeeOnly
      ? personalPrefs.contrast_level || branding?.contrast_level || 'standard'
      : branding?.contrast_level || 'standard'
  ) as 'soft' | 'standard' | 'high';

  const effectiveFontScale = (
    isEmployeeOnly
      ? personalPrefs.font_scale || branding?.font_scale || 'md'
      : branding?.font_scale || 'md'
  ) as 'sm' | 'md' | 'lg' | 'xl';

  const effectiveRadius = (
    isEmployeeOnly
      ? personalPrefs.border_radius || branding?.border_radius || 'md'
      : branding?.border_radius || 'md'
  ) as 'sharp' | 'md' | 'rounded';

  const reducedMotion = Boolean(personalPrefs.reduced_motion);
  const readingGuide = Boolean(personalPrefs.reading_guide);
  const reduceTransparency = Boolean(personalPrefs.reduce_transparency);

  const fontScalePercent =
    FONT_SCALE_OPTIONS.find((f) => f.key === effectiveFontScale)?.percent || '100%';

  const handleAccessibilityChange = (
    patch: Pick<PersonalVisualPrefs, 'theme_mode' | 'contrast_level' | 'font_scale' | 'border_radius'>
  ) => {
    if (isEmployeeOnly) {
      setUserPrefs(userId, patch);
      setSyncState('saved');
    } else {
      applyTenantBrandingPatch(patch, 140);
    }
  };

  const handleToggleLocalPref = (
    key: 'reduced_motion' | 'reading_guide' | 'reduce_transparency',
    value: boolean
  ) => {
    setUserPrefs(userId, { [key]: value });
  };

  const handleApplyPreset = (preset: (typeof THEME_PRESETS)[number]) => {
    if (!canCustomizeTenant) return;
    setColorDrafts({});
    applyTenantBrandingPatch(
      {
        primary_color: preset.primary_color,
        accent_color: preset.accent_color,
        background_color: preset.background_color,
        surface_color: preset.surface_color,
        sidebar_color: preset.sidebar_color,
        text_color: preset.text_color,
        dark_background_color: preset.dark_background_color,
        dark_surface_color: preset.dark_surface_color,
        dark_text_color: preset.dark_text_color,
      },
      140
    );
  };

  const handleUploadLogo = async (file: File) => {
    if (!canCustomizeTenant) return;
    setUploadingLogo(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiClient.post('/files/upload-logo', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const nextUrl = res.data.url;
      updateBrandingLocal({ logo_url: nextUrl });
      await apiClient.put('/auth/my-branding', { logo_url: nextUrl });
      await fetchMe();
      setSyncState('saved');
      toast.success('Logo actualizado');
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || 'Error al subir el logo');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleRemoveLogo = async () => {
    if (!canCustomizeTenant) return;
    setSyncState('saving');
    try {
      updateBrandingLocal({ logo_url: null });
      await apiClient.put('/auth/my-branding', { logo_url: null });
      await fetchMe();
      setSyncState('saved');
      toast.success('Logo eliminado');
    } catch (e: any) {
      setSyncState('error');
      toast.error(e?.response?.data?.detail || 'Error al eliminar el logo');
    }
  };

  const handleOpenFullView = () => {
    setOpen(false);
    const inBusinessShell =
      Boolean(currentBusiness) &&
      !location.pathname.startsWith('/superadmin') &&
      !location.pathname.startsWith('/businesses') &&
      !location.pathname.startsWith('/availability') &&
      !location.pathname.startsWith('/my-system');
    const target =
      fullViewPath ||
      (inBusinessShell && currentBusiness ? businessPath(currentBusiness.id, 'mi-plan') : '/my-system');
    navigate(target, {
      state: {
        initialTab: 'appearance',
        returnTo: location.pathname,
      },
    });
  };

  const handleReset = () => {
    if (isEmployeeOnly) {
      resetUserPrefs(userId);
      toast.info('Preferencias personales restauradas');
    } else {
      handleApplyPreset(THEME_PRESETS[0]);
      applyTenantBrandingPatch(
        {
          contrast_level: 'standard',
          font_scale: 'md',
          border_radius: 'md',
          theme_mode: 'system',
        },
        140
      );
      setUserPrefs(userId, { reduced_motion: false, reading_guide: false, reduce_transparency: false });
      toast.info('Apariencia base restaurada');
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Botón disparador en el Navbar — cápsula Liquid Glass [☾ Oscuro v] / [☼ Claro v] */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="dialog"
        title="Tema, Liquid Glass y accesibilidad"
        className="flex items-center gap-2 px-3 py-1.5 liquid-glass-pill text-xs sm:text-[13px] font-medium text-slate-700 dark:text-slate-100 cursor-pointer"
        style={
          open
            ? {
                borderColor: primaryColor,
                boxShadow: `inset 0 1px 0 rgba(255,255,255,0.35), 0 0 0 2px color-mix(in srgb, ${primaryColor} 32%, transparent)`,
              }
            : undefined
        }
      >
        {isDarkDom ? (
          <Moon size={14} style={{ color: primaryColor }} className="shrink-0" />
        ) : (
          <Sun size={14} className="text-amber-500 shrink-0" />
        )}
        <span className="hidden xs:inline sm:inline">
          {isDarkDom ? 'Oscuro' : 'Claro'}
        </span>
        <ChevronDown
          size={13}
          className={`text-slate-400 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Panel flotante Liquid Glass */}
      {open && (
        <div
          role="dialog"
          aria-label="Tema y personalización del sistema"
          className="absolute top-full right-0 mt-2.5 w-[356px] sm:w-[408px] max-w-[calc(100vw-1.25rem)] max-h-[82vh] flex flex-col liquid-glass-popover z-50 overflow-hidden"
        >
          {/* Encabezado del popover */}
          <div className="px-4 py-3 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <SlidersHorizontal size={15} style={{ color: primaryColor }} className="shrink-0" />
              <span className="text-[11px] font-bold uppercase tracking-[0.09em] text-slate-800 dark:text-slate-100 truncate">
                {canCustomizeTenant ? 'Tema & Personalización' : 'Tema & Accesibilidad'}
              </span>
            </div>
            <span
              className={`inline-flex items-center gap-1 text-[10.5px] font-medium px-2 py-0.5 rounded-full border shrink-0 ${
                syncState === 'saving'
                  ? 'border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-300'
                  : syncState === 'error'
                    ? 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300'
              }`}
            >
              {syncState === 'saving' ? (
                <>
                  <Loader2 size={10} className="animate-spin" /> Guardando
                </>
              ) : syncState === 'error' ? (
                <>
                  <AlertCircle size={10} /> Error
                </>
              ) : isEmployeeOnly ? (
                'Preferencia personal'
              ) : (
                'En vivo'
              )}
            </span>
          </div>

          {/* Pestañas internas para Propietario / SuperAdmin (acceso completo desde el navbar) */}
          {canCustomizeTenant && (
            <div className="px-4 pt-2.5 pb-2 border-b border-slate-200/70 dark:border-slate-800/80 shrink-0">
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
                {[
                  { k: 'theme' as PopoverTab, label: 'Tema y Acceso', icon: SlidersHorizontal },
                  { k: 'colors' as PopoverTab, label: 'Colores', icon: Palette },
                  { k: 'identity' as PopoverTab, label: 'Identidad', icon: Building2 },
                ].map((t) => {
                  const Icon = t.icon;
                  const active = activeTab === t.k;
                  return (
                    <button
                      key={t.k}
                      type="button"
                      onClick={() => setActiveTab(t.k)}
                      className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md text-[11.5px] font-medium transition cursor-pointer ${
                        active
                          ? 'text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                      style={active ? { backgroundColor: primaryColor } : undefined}
                    >
                      <Icon size={12} />
                      <span className="truncate">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Contenido desplazable */}
          <div className="p-4 space-y-4 overflow-y-auto flex-1">
            {/* TAB 1: TEMA, PALETAS Y ACCESIBILIDAD */}
            {(activeTab === 'theme' || !canCustomizeTenant) && (
              <>
                {/* Esquema de Color Ambiental — tarjetas visuales tipo Imagen 3 */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      Esquema de Color Ambiental
                    </span>
                    <button
                      type="button"
                      onClick={() => handleAccessibilityChange({ theme_mode: 'system' })}
                      className={`inline-flex items-center gap-1 text-[10.5px] px-2 py-0.5 rounded-full border transition cursor-pointer ${
                        effectiveThemeMode === 'system'
                          ? 'text-white border-transparent'
                          : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                      style={
                        effectiveThemeMode === 'system'
                          ? { backgroundColor: primaryColor }
                          : undefined
                      }
                    >
                      <Monitor size={10} /> Auto
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {/* Tarjeta Claro */}
                    <button
                      type="button"
                      onClick={() => handleAccessibilityChange({ theme_mode: 'light' })}
                      className={`text-left p-2.5 rounded-xl border transition cursor-pointer ${
                        effectiveThemeMode === 'light' || (effectiveThemeMode === 'system' && !isDarkDom)
                          ? 'bg-slate-50 dark:bg-slate-800/80'
                          : 'border-slate-200 dark:border-slate-700/80 hover:border-slate-400 dark:hover:border-slate-600 bg-slate-50/40 dark:bg-slate-900/40'
                      }`}
                      style={
                        effectiveThemeMode === 'light' || (effectiveThemeMode === 'system' && !isDarkDom)
                          ? {
                              borderColor: primaryColor,
                              boxShadow: `0 0 0 1px ${primaryColor}`,
                            }
                          : undefined
                      }
                    >
                      <div className="h-10 rounded-lg bg-white border border-slate-200 p-2 mb-2 flex flex-col justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="w-4 h-1.5 rounded-full bg-slate-800" />
                          <span className="w-8 h-1 rounded-full bg-slate-200" />
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="w-6 h-1 rounded-full bg-slate-200" />
                          <span className="w-3 h-1 rounded-full" style={{ backgroundColor: primaryColor }} />
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-1">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1 text-xs font-semibold text-slate-800 dark:text-slate-100">
                            <Sun size={12} className="text-amber-500 shrink-0" /> Claro
                          </div>
                          <div className="text-[10px] text-slate-500 truncate mt-0.5">
                            Colores de {brandName}
                          </div>
                        </div>
                        {(effectiveThemeMode === 'light' || (effectiveThemeMode === 'system' && !isDarkDom)) && (
                          <Check size={14} style={{ color: primaryColor }} className="shrink-0" />
                        )}
                      </div>
                    </button>

                    {/* Tarjeta Oscuro */}
                    <button
                      type="button"
                      onClick={() => handleAccessibilityChange({ theme_mode: 'dark' })}
                      className={`text-left p-2.5 rounded-xl border transition cursor-pointer ${
                        effectiveThemeMode === 'dark' || (effectiveThemeMode === 'system' && isDarkDom)
                          ? 'bg-slate-100/80 dark:bg-slate-800/80'
                          : 'border-slate-200 dark:border-slate-700/80 hover:border-slate-400 dark:hover:border-slate-600 bg-slate-50/40 dark:bg-slate-900/40'
                      }`}
                      style={
                        effectiveThemeMode === 'dark' || (effectiveThemeMode === 'system' && isDarkDom)
                          ? {
                              borderColor: primaryColor,
                              boxShadow: `0 0 0 1px ${primaryColor}`,
                            }
                          : undefined
                      }
                    >
                      <div className="h-10 rounded-lg bg-[#0B1220] border border-slate-700/80 p-2 mb-2 flex flex-col justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="w-4 h-1.5 rounded-full bg-slate-200" />
                          <span className="w-8 h-1 rounded-full bg-slate-700" />
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="w-6 h-1 rounded-full bg-slate-700" />
                          <span className="w-3 h-1 rounded-full" style={{ backgroundColor: primaryColor }} />
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-1">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1 text-xs font-semibold text-slate-800 dark:text-slate-100">
                            <Moon size={12} style={{ color: primaryColor }} className="shrink-0" /> Oscuro
                          </div>
                          <div className="text-[10px] text-slate-500 truncate mt-0.5">
                            Colores de {brandName}
                          </div>
                        </div>
                        {(effectiveThemeMode === 'dark' || (effectiveThemeMode === 'system' && isDarkDom)) && (
                          <Check size={14} style={{ color: primaryColor }} className="shrink-0" />
                        )}
                      </div>
                    </button>
                  </div>
                </div>

                {/* Paletas predefinidas (Dueño y SuperAdmin) */}
                {canCustomizeTenant && (
                  <div className="space-y-2 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                        Paletas del Sistema
                      </span>
                      <button
                        type="button"
                        onClick={() => handleApplyPreset(THEME_PRESETS[0])}
                        className="text-[11px] font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw size={11} /> Base
                      </button>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {THEME_PRESETS.map((p) => {
                        const selected =
                          branding?.primary_color?.toLowerCase() === p.primary_color.toLowerCase() &&
                          branding?.sidebar_color?.toLowerCase() === p.sidebar_color.toLowerCase() &&
                          branding?.accent_color?.toLowerCase() === p.accent_color.toLowerCase();
                        return (
                          <button
                            key={p.key}
                            type="button"
                            onClick={() => handleApplyPreset(p)}
                            title={p.label}
                            className={`p-1.5 rounded-lg border flex flex-col items-center gap-1.5 transition cursor-pointer ${
                              selected
                                ? 'bg-slate-100 dark:bg-slate-800'
                                : 'border-slate-200 dark:border-slate-700/80 hover:border-slate-400'
                            }`}
                            style={
                              selected
                                ? {
                                    borderColor: p.primary_color,
                                    boxShadow: `0 0 0 1px ${p.primary_color}`,
                                  }
                                : undefined
                            }
                          >
                            <div className="flex items-center gap-0.5">
                              <span className="w-3.5 h-3.5 rounded-sm" style={{ backgroundColor: p.primary_color }} />
                              <span className="w-3.5 h-3.5 rounded-sm" style={{ backgroundColor: p.accent_color }} />
                            </div>
                            <span className="text-[9.5px] font-medium text-slate-600 dark:text-slate-300 truncate w-full text-center">
                              {p.label.split(' ')[0]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Contraste + Toggle Modo Alto Contraste */}
                <div className="space-y-2.5 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <Eye size={15} style={{ color: primaryColor }} className="shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                          Modo Alto Contraste
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                          Refuerza contraste y bordes para lectura de alta precisión.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={effectiveContrast === 'high'}
                      onClick={() =>
                        handleAccessibilityChange({
                          contrast_level: effectiveContrast === 'high' ? 'standard' : 'high',
                        })
                      }
                      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                        effectiveContrast === 'high'
                          ? ''
                          : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                      style={
                        effectiveContrast === 'high'
                          ? { backgroundColor: primaryColor }
                          : undefined
                      }
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                          effectiveContrast === 'high' ? 'translate-x-[18px]' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {CONTRAST_OPTIONS.map((opt) => {
                      const active = effectiveContrast === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => handleAccessibilityChange({ contrast_level: opt.key })}
                          className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                            active
                              ? 'text-white border-transparent shadow-sm'
                              : 'border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                          style={active ? { backgroundColor: primaryColor } : undefined}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Escalado Tipográfico */}
                <div className="space-y-2 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                      <Type size={13} style={{ color: primaryColor }} />
                      Escalado Tipográfico
                    </span>
                    <span className="font-mono-num text-[11px] font-semibold" style={{ color: primaryColor }}>
                      {fontScalePercent}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800">
                    {FONT_SCALE_OPTIONS.map((opt) => {
                      const active = effectiveFontScale === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => handleAccessibilityChange({ font_scale: opt.key })}
                          className={`py-1.5 px-1.5 rounded-md text-[11px] font-medium transition cursor-pointer ${
                            active
                              ? 'text-white shadow-sm'
                              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                          }`}
                          style={active ? { backgroundColor: primaryColor } : undefined}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Geometría de Bordes */}
                <div className="space-y-2 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                    <SquareRoundCorner size={13} style={{ color: primaryColor }} />
                    Geometría de Bordes
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {RADIUS_OPTIONS.map((opt) => {
                      const active = effectiveRadius === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => handleAccessibilityChange({ border_radius: opt.key })}
                          className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                            active
                              ? 'text-white border-transparent shadow-sm'
                              : 'border-slate-200 dark:border-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                          style={active ? { backgroundColor: primaryColor } : undefined}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Guía de Lectura + Movimiento Reducido (igual que Imagen 3) */}
                <div className="space-y-3 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                        Guía de Lectura de Registros
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                        Línea guía horizontal que sigue el cursor para revisar tablas.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={readingGuide}
                      onClick={() => handleToggleLocalPref('reading_guide', !readingGuide)}
                      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                        readingGuide ? '' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                      style={readingGuide ? { backgroundColor: primaryColor } : undefined}
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                          readingGuide ? 'translate-x-[18px]' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                        Movimiento Reducido
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                        Desactiva animaciones y transiciones en todo el sistema.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={reducedMotion}
                      onClick={() => handleToggleLocalPref('reduced_motion', !reducedMotion)}
                      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                        reducedMotion ? '' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                      style={reducedMotion ? { backgroundColor: primaryColor } : undefined}
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                          reducedMotion ? 'translate-x-[18px]' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                        Reducir Transparencia
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                        Convierte las capas Liquid Glass en superficies sólidas opacas.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={reduceTransparency}
                      onClick={() => handleToggleLocalPref('reduce_transparency', !reduceTransparency)}
                      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                        reduceTransparency ? '' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                      style={reduceTransparency ? { backgroundColor: primaryColor } : undefined}
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                          reduceTransparency ? 'translate-x-[18px]' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* TAB 2: COLORES COMPLETOS DEL SISTEMA (Dueño / SuperAdmin) */}
            {canCustomizeTenant && activeTab === 'colors' && branding && (
              <div className="space-y-3">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Ajusta cada color del modo claro y oscuro. Los cambios se aplican y guardan automáticamente.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {COLOR_FIELDS_META.map((c) => {
                    const draft = colorDrafts[c.key] ?? (branding as any)[c.key] ?? '#0F4C81';
                    const swatchVal = isValidHexColor(draft) ? draft : '#0F4C81';
                    return (
                      <div
                        key={c.key}
                        className="p-2 rounded-lg border border-slate-200 dark:border-slate-700/80 space-y-1.5"
                      >
                        <div className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400 truncate">
                          {c.label}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="color"
                            value={swatchVal}
                            onChange={(e) => {
                              const val = e.target.value;
                              setColorDrafts((prev) => {
                                const next = { ...prev };
                                delete next[c.key];
                                return next;
                              });
                              applyTenantBrandingPatch({ [c.key]: val } as Partial<TenantBranding>, 260);
                            }}
                            className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0 shrink-0"
                          />
                          <input
                            type="text"
                            value={draft}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (isValidHexColor(val)) {
                                setColorDrafts((prev) => {
                                  const next = { ...prev };
                                  delete next[c.key];
                                  return next;
                                });
                              } else {
                                setColorDrafts((prev) => ({ ...prev, [c.key]: val }));
                              }
                              applyTenantBrandingPatch({ [c.key]: val } as Partial<TenantBranding>, 420);
                            }}
                            className="input-field py-1 px-1.5 text-[11px] font-mono-num"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: IDENTIDAD Y LOGO (Dueño / SuperAdmin) */}
            {canCustomizeTenant && activeTab === 'identity' && branding && (
              <div className="space-y-3.5">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden text-white font-semibold text-sm shrink-0"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {branding.logo_url ? (
                      <img src={branding.logo_url} alt={brandName} className="w-full h-full object-cover" />
                    ) : (
                      brandName.slice(0, 3).toUpperCase()
                    )}
                  </div>
                  <div className="flex-1 space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <label className="btn-secondary cursor-pointer inline-flex text-[11px] px-2.5 py-1.5">
                        <Upload size={12} />
                        {uploadingLogo ? 'Subiendo...' : 'Subir logo'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUploadLogo(f);
                          }}
                        />
                      </label>
                      {branding.logo_url && (
                        <button
                          type="button"
                          onClick={handleRemoveLogo}
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-md text-[11px] font-medium border border-rose-500/35 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                        >
                          <Trash2 size={11} /> Quitar
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="URL directa del logo..."
                      value={branding.logo_url || ''}
                      onChange={(e) => applyTenantBrandingPatch({ logo_url: e.target.value }, 480)}
                      className="input-field py-1 px-2 text-[11px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 block mb-1">
                      Nombre comercial
                    </label>
                    <input
                      value={branding.brand_name || ''}
                      onChange={(e) => applyTenantBrandingPatch({ brand_name: e.target.value }, 420)}
                      className="input-field py-1.5 px-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 block mb-1">
                      Subtítulo
                    </label>
                    <input
                      value={branding.brand_subtitle || ''}
                      onChange={(e) => applyTenantBrandingPatch({ brand_subtitle: e.target.value }, 420)}
                      className="input-field py-1.5 px-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 block mb-1">
                      Ítem (singular)
                    </label>
                    <input
                      value={branding.item_label_singular || ''}
                      onChange={(e) => applyTenantBrandingPatch({ item_label_singular: e.target.value }, 420)}
                      className="input-field py-1.5 px-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 block mb-1">
                      Ítem (plural)
                    </label>
                    <input
                      value={branding.item_label_plural || ''}
                      onChange={(e) => applyTenantBrandingPatch({ item_label_plural: e.target.value }, 420)}
                      className="input-field py-1.5 px-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 block mb-1">
                      Negocio (singular)
                    </label>
                    <input
                      value={branding.business_label_singular || ''}
                      onChange={(e) => applyTenantBrandingPatch({ business_label_singular: e.target.value }, 420)}
                      className="input-field py-1.5 px-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 block mb-1">
                      Negocio (plural)
                    </label>
                    <input
                      value={branding.business_label_plural || ''}
                      onChange={(e) => applyTenantBrandingPatch({ business_label_plural: e.target.value }, 420)}
                      className="input-field py-1.5 px-2.5 text-xs"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Pie con acceso rápido a la vista completa y restauración */}
          <div className="px-4 py-2.5 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
            >
              <RotateCcw size={12} /> Restaurar
            </button>
            <button
              type="button"
              onClick={handleOpenFullView}
              className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold transition cursor-pointer hover:underline"
              style={{ color: primaryColor }}
            >
              Vista completa
              <ExternalLink size={12} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
