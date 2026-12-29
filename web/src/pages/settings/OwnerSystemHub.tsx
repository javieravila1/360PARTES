import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useBusinessStore } from '../../store/businessStore';
import { businessPath } from '../../utils/routes';
import {
  ArrowLeft,
  Check,
  Lock,
  Palette,
  ShieldCheck,
  Sliders,
  Sparkles,
  Store,
  Upload,
  Users,
  Layers,
  RotateCcw,
  Trash2,
  Loader2,
  AlertCircle,
  MonitorSmartphone,
  Home,
  BarChart3,
  ShoppingCart,
} from 'lucide-react';
import { SidebarIconGraphic, type SidebarIconStyle } from '../../components/SidebarIconGraphic';
import { toast } from 'react-toastify';
import apiClient from '../../api/client';
import { useAuthStore, type LoginDesignConfig, type TenantBranding, type TenantBillingInfo } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { SearchableSelect } from '../../components/SearchableSelect';
import ThemeCustomizerPopover from '../../components/ThemeCustomizerPopover';
import UserProfileMenu from '../../components/UserProfileMenu';
import ActiveSessionsPanel from '../../components/ActiveSessionsPanel';
import LoginDesignCustomizer from '../../components/LoginDesignCustomizer';
import EmployeePermissionsManager from '../../components/EmployeePermissionsManager';
import ModuleQuickGuide from '../../components/ModuleQuickGuide';
import { BUSINESS_VIEW_GUIDES } from '../../utils/viewGuides';
import { useTranslation } from 'react-i18next';
import { localizeVocabulary, useI18nStore } from '../../i18n/translations';

interface SystemInfoResponse {
  user: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    phone?: string | null;
    is_superadmin: boolean;
    is_employee: boolean;
    can_customize_branding: boolean;
    created_at?: string | null;
  };
  usage: {
    businesses_count: number;
    owners_count?: number | null;
    total_platform_businesses?: number | null;
    max_businesses?: number | null;
    staff_count: number;
    max_staff?: number | null;
    owners?: {
      id: string;
      name: string;
      email: string;
      is_active: boolean;
      brand_name: string;
      primary_color: string;
      logo_url?: string | null;
      industry_type: string;
      businesses_count: number;
    }[];
    businesses: { id: string; name: string; currency: string }[];
  };
  tenant_config: {
    slug?: string | null;
    branding: TenantBranding;
    enabled_modules: Record<string, boolean>;
    permissions_matrix: Record<string, Record<string, boolean>>;
    max_businesses?: number | null;
    max_staff?: number | null;
    ai_subscription?: {
      status: string;
      is_active: boolean;
      expires_at?: string | null;
      monthly_limit?: number | null;
      used_this_month: number;
      remaining?: number | null;
    };
    billing?: TenantBillingInfo;
  };
  catalogs: {
    modules: { key: string; label: string; category: string; description: string }[];
    permissions: { resource: string; label: string; actions: { key: string; label: string }[] }[];
    industries: { key: string; label: string; item_label_singular: string; item_label_plural: string; business_label_singular: string; business_label_plural: string }[];
    theme_presets: {
      key: string;
      label: string;
      primary_color: string;
      accent_color: string;
      background_color: string;
      surface_color: string;
      sidebar_color: string;
      text_color: string;
      dark_background_color: string;
      dark_surface_color: string;
      dark_text_color: string;
    }[];
  };
}

const COLOR_KEYS = new Set([
  'primary_color',
  'accent_color',
  'background_color',
  'surface_color',
  'sidebar_color',
  'text_color',
  'dark_background_color',
  'dark_surface_color',
  'dark_text_color',
]);

const isValidHexColor = (val: unknown): val is string =>
  typeof val === 'string' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(val.trim());

export default function OwnerSystemHub({ embedded = false }: { embedded?: boolean }) {
  const { t } = useTranslation();
  const lang = useI18nStore((s) => s.lang);
  const navigate = useNavigate();
  const location = useLocation();
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const updateBrandingLocal = useAuthStore((s) => s.updateBrandingLocal);
  const authUser = useAuthStore((s) => s.user);
  const userId = authUser?.id || 'anonymous';
  const personalPrefs = useThemeStore((s) => s.userPrefsById[userId]) || {};
  const setUserPrefs = useThemeStore((s) => s.setUserPrefs);
  const resetUserPrefs = useThemeStore((s) => s.resetUserPrefs);

  const handleSmartBack = () => {
    const returnTo = (location.state as any)?.returnTo as string | undefined;
    if (returnTo) {
      navigate(returnTo);
      return;
    }
    if (window.history.length > 2) {
      navigate(-1);
      return;
    }
    if (currentBusiness) {
      navigate(businessPath(currentBusiness.id, 'principal'));
      return;
    }
    navigate(authUser?.is_superadmin ? '/superadmin' : '/businesses');
  };
  const [data, setData] = useState<SystemInfoResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [syncState, setSyncState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const initialTabFromState = (location.state as any)?.initialTab as
    | 'overview'
    | 'modules'
    | 'permissions'
    | 'appearance'
    | 'sessions'
    | undefined;
  const [tab, setTab] = useState<'overview' | 'modules' | 'permissions' | 'appearance' | 'sessions'>(
    initialTabFromState || 'overview'
  );
  const [permSubTab, setPermSubTab] = useState<'employees' | 'owner'>('employees');

  useEffect(() => {
    const nextTab = (location.state as any)?.initialTab as
      | 'overview'
      | 'modules'
      | 'permissions'
      | 'appearance'
      | 'sessions'
      | undefined;
    if (nextTab) {
      setTab(nextTab);
    }
  }, [location.state]);

  const [branding, setBranding] = useState<TenantBranding | null>(null);
  const brandingRef = useRef<TenantBranding | null>(null);
  const pendingPatchRef = useRef<Partial<TenantBranding>>({});
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveSeqRef = useRef(0);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get<SystemInfoResponse>('/auth/my-system');
      setData(res.data);
      setBranding(res.data.tenant_config.branding);
      brandingRef.current = res.data.tenant_config.branding;
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('No se pudo cargar la información del sistema'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Sincronización en tiempo real si el usuario ajusta branding desde el popover del navbar
  useEffect(() => {
    const storeBranding = authUser?.tenant_config?.branding;
    if (!storeBranding || !brandingRef.current) return;
    const merged = { ...brandingRef.current, ...storeBranding };
    brandingRef.current = merged;
    setBranding(merged);
  }, [authUser?.tenant_config?.branding]);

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
      const res = await apiClient.put('/auth/my-branding', payload);
      if (res.data?.tenant_config?.branding) {
        setData((prev) =>
          prev
            ? {
                ...prev,
                tenant_config: {
                  ...prev.tenant_config,
                  branding: res.data.tenant_config.branding,
                },
              }
            : prev
        );
      }
      if (seq === saveSeqRef.current) {
        setSyncState('saved');
      }
    } catch (e: any) {
      if (seq === saveSeqRef.current) {
        setSyncState('error');
      }
      toast.error(e?.response?.data?.detail || t('No se pudo sincronizar la apariencia'));
    }
  }, []);

  // Asegura guardar cualquier cambio pendiente si el usuario sale rápido de la vista
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      const remaining = { ...pendingPatchRef.current };
      pendingPatchRef.current = {};
      if (Object.keys(remaining).length > 0) {
        const payload: Record<string, any> = { ...remaining };
        if ('logo_url' in payload) {
          payload.logo_url =
            typeof payload.logo_url === 'string' && payload.logo_url.trim()
              ? payload.logo_url.trim()
              : null;
        }
        apiClient.put('/auth/my-branding', payload).catch(() => {});
      }
    };
  }, []);

  const applyBrandingChange = (patch: Partial<TenantBranding>, debounceMs = 180) => {
    const current = brandingRef.current;
    if (!current) return;

    const next = { ...current, ...patch };
    brandingRef.current = next;
    setBranding(next);

    // Filtrar solo colores hex válidos para aplicar en vivo y persistir sin parpadeos
    const safePatch: Partial<TenantBranding> = {};
    for (const [k, v] of Object.entries(patch)) {
      if (COLOR_KEYS.has(k)) {
        if (isValidHexColor(v)) {
          (safePatch as any)[k] = v.trim();
        }
      } else {
        (safePatch as any)[k] = v;
      }
    }

    if (Object.keys(safePatch).length === 0) return;

    // Aplicación instantánea en el store global y CSS variables (0 ms)
    updateBrandingLocal(safePatch);

    // Autoguardado silencioso con coalesce y debounce
    pendingPatchRef.current = {
      ...pendingPatchRef.current,
      ...safePatch,
      ...(safePatch.login_config
        ? {
            login_config: {
              ...(pendingPatchRef.current.login_config || {}),
              ...safePatch.login_config,
            },
          }
        : {}),
    };
    setSyncState('saving');
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = setTimeout(() => {
      flushPendingBranding();
    }, debounceMs);
  };

  const applyLoginConfigChange = (patch: Partial<LoginDesignConfig>, debounceMs = 250) => {
    const currentLogin = brandingRef.current?.login_config || {};
    applyBrandingChange({ login_config: { ...currentLogin, ...patch } }, debounceMs);
  };

  const handleUploadLogo = async (file: File) => {
    if (!brandingRef.current) return;
    setUploadingLogo(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await apiClient.post('/files/upload-logo', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const nextUrl = res.data.url;
      const next = { ...brandingRef.current, logo_url: nextUrl };
      brandingRef.current = next;
      setBranding(next);
      updateBrandingLocal({ logo_url: nextUrl });
      await apiClient.put('/auth/my-branding', { logo_url: nextUrl });
      await fetchMe();
      setSyncState('saved');
      toast.success(t('Logo aplicado'));
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('Error al subir el logo'));
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleRemoveLogo = async () => {
    if (!brandingRef.current) return;
    setSaving(true);
    try {
      const next = { ...brandingRef.current, logo_url: '' };
      brandingRef.current = next;
      setBranding(next);
      updateBrandingLocal({ logo_url: null });
      await apiClient.put('/auth/my-branding', { logo_url: null });
      await fetchMe();
      setSyncState('saved');
      toast.success(t('Logo eliminado correctamente'));
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('Error al eliminar el logo'));
    } finally {
      setSaving(false);
    }
  };

  const applyThemePreset = (preset: SystemInfoResponse['catalogs']['theme_presets'][number]) => {
    applyBrandingChange(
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
      150
    );
  };

  if (loading) {
    return (
      <div className={embedded ? 'py-12 text-center text-sm text-slate-500' : 'min-h-screen flex items-center justify-center text-sm text-slate-500'}>
         {t('Cargando perfil del sistema...')} </div>
    );
  }

  if (!data || !branding) return null;

  const mods = data.tenant_config.enabled_modules || {};
  const perms = data.tenant_config.permissions_matrix || {};
  const aiSub = data.tenant_config.ai_subscription;
  const activeModulesCount = data.catalogs.modules.filter((m) => Boolean(mods[m.key])).length;

  const groupedModules = data.catalogs.modules.reduce<Record<string, typeof data.catalogs.modules>>((acc, m) => {
    acc[m.category] = acc[m.category] || [];
    acc[m.category].push(m);
    return acc;
  }, {});

  const content = (
    <div className="space-y-6">
      {!embedded && (
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <button onClick={handleSmartBack} className="btn-secondary px-3 py-2">
              <ArrowLeft size={16} />  {t('Volver')} </button>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">{t('Mi Sistema, Permisos y Apariencia')}</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                 {t('Consulta tu plan activo, módulos, permisos asignados y personaliza el entorno visual de tu empresa.')} </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <ThemeCustomizerPopover />
            <UserProfileMenu />
          </div>
        </div>
      )}

      {/* Pestañas */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
        {[
          { key: 'overview', label: t('Resumen y Plan'), icon: Sliders },
          { key: 'modules', label: t('Módulos ({{v0}}/{{v1}})', { v0: activeModulesCount, v1: data.catalogs.modules.length }), icon: Layers },
          { key: 'permissions', label: t('Matriz de Permisos'), icon: ShieldCheck },
          {
            key: 'appearance',
            label: data.user.can_customize_branding ? t('Personalización Visual') : t('Apariencia Personal'),
            icon: Palette,
          },
          { key: 'sessions', label: t('Sesiones y Dispositivos'), icon: MonitorSmartphone },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key as any)}
              className={`flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-md transition ${
                active
                  ? 'text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
              }`}
              style={active ? { backgroundColor: 'var(--brand-primary)' } : undefined}
            >
              <Icon size={15} />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: RESUMEN Y PLAN */}
      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="floating-card p-4">
              <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-500 mb-2">
                <span>{data.user.is_superadmin ? t('Dueños contratados') : t('Negocios activos')}</span>
                {data.user.is_superadmin ? <Users size={15} /> : <Store size={15} />}
              </div>
              <div className="text-2xl font-semibold font-mono-num">
                {data.user.is_superadmin
                  ? data.usage.owners_count ?? data.usage.businesses_count
                  : data.usage.businesses_count}
                <span className="text-sm text-slate-400 font-normal">
                  {' '}/ {data.usage.max_businesses ? data.usage.max_businesses : '∞'}
                </span>
              </div>
            </div>

            <div className="floating-card p-4">
              <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-500 mb-2">
                <span>{data.user.is_superadmin ? t('Sedes en plataforma') : t('Encargados')}</span>
                {data.user.is_superadmin ? <Store size={15} /> : <Users size={15} />}
              </div>
              <div className="text-2xl font-semibold font-mono-num">
                {data.user.is_superadmin ? (
                  <>
                    {data.usage.total_platform_businesses ?? 0}
                    <span className="text-xs text-slate-400 font-normal ml-2">
                      {t('· {{v0}} encargados', { v0: data.usage.staff_count })}</span>
                  </>
                ) : (
                  <>
                    {data.usage.staff_count}
                    <span className="text-sm text-slate-400 font-normal">
                      {' '}/ {data.usage.max_staff ? data.usage.max_staff : '∞'}
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="floating-card p-4">
              <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-500 mb-2">
                <span>{t('Módulos habilitados')}</span>
                <Layers size={15} />
              </div>
              <div className="text-2xl font-semibold font-mono-num">
                {activeModulesCount}
                <span className="text-sm text-slate-400 font-normal"> / {data.catalogs.modules.length}</span>
              </div>
            </div>

            <div className="floating-card p-4">
              <div className="flex items-center justify-between text-xs uppercase tracking-wider text-slate-500 mb-2">
                <span>{t('Copiloto IA (Groq)')}</span>
                <Sparkles size={15} className="text-amber-500" />
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`erp-badge ${
                    aiSub?.is_active && mods.ai_copilot
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {aiSub?.is_active && mods.ai_copilot ? t('ACTIVO') : t((aiSub?.status || 'INACTIVO').toUpperCase())}
                </span>
              </div>
              {aiSub && (
                <div className="mt-1.5 text-xs font-mono-num text-slate-500">
                  {aiSub.monthly_limit
                    ? t('{{v0}} / {{v1}} consultas este mes', { v0: aiSub.used_this_month, v1: aiSub.monthly_limit })
                    : t('{{v0}} consultas este mes', { v0: aiSub.used_this_month })}
                  {aiSub.expires_at && (
                    <div>{t('Vence: {{v0}}', { v0: new Date(aiSub.expires_at).toLocaleDateString('es-CO') })}</div>
                  )}
                </div>
              )}
            </div>
          </div>

          {!data.user.is_superadmin && data.tenant_config.billing && (
            <div className="floating-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-sky-500/20 bg-gradient-to-r from-sky-500/[0.04] to-transparent">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <ShieldCheck size={16} className="text-sky-500 shrink-0" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {data.tenant_config.billing.billing_model === 'LIFETIME_CORE'
                      ? t('Licencia Base Perpetua (Cliente Fundador)')
                      : t('Suscripción SaaS Activa')}
                  </h3>
                  <span
                    className={`erp-badge text-[10px] ${
                      data.tenant_config.billing.billing_model === 'LIFETIME_CORE'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : data.tenant_config.billing.core_locked
                        ? 'bg-rose-500/15 text-rose-600'
                        : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                    }`}
                  >
                    {data.tenant_config.billing.billing_model === 'LIFETIME_CORE'
                      ? t('BASE SIN VENCIMIENTO')
                      : (data.tenant_config.billing.core_status || 'ACTIVE').toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {data.tenant_config.billing.billing_model === 'LIFETIME_CORE'
                    ? t('Tu plataforma base de inventario, ventas, caja, compras y reportes nunca vence. Los módulos adicionales (DIAN, Pagos Online, Puente Contable, Mapas e IA) se gestionan bajo suscripción independiente.')
                    : data.tenant_config.billing.core_expires_at
                    ? t('Próxima renovación: {{v0}}{{v1}}.', { v0: new Date(
                        data.tenant_config.billing.core_expires_at
                      ).toLocaleDateString('es-CO'), v1: data.tenant_config.billing.plan_monthly_price
                          ? ` · $${Number(
                              data.tenant_config.billing.plan_monthly_price
                            ).toLocaleString('es-CO')} COP/mes`
                          : '' })
                    : t('Plan SaaS gestionado en la nube con respaldos diarios y actualizaciones continuas.')}
                </p>
              </div>
              <Link
                to="/terminos"
                className="shrink-0 text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline"
              >
                 {t('Ver Términos de Servicio y SLA →')} </Link>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="floating-card p-5 space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">{t('Datos de la cuenta')}</h3>
              <dl className="grid grid-cols-2 gap-y-2.5 text-sm">
                <dt className="text-slate-500">{t('Titular')}</dt>
                <dd className="font-medium">{data.user.first_name} {data.user.last_name}</dd>
                <dt className="text-slate-500">{t('Correo')}</dt>
                <dd className="font-mono-num text-xs">{data.user.email}</dd>
                <dt className="text-slate-500">{t('Marca configurada')}</dt>
                <dd className="font-medium">{branding.brand_name}</dd>
                <dt className="text-slate-500">{t('Industria')}</dt>
                <dd className="font-mono-num text-xs">{branding.industry_type}</dd>
                <dt className="text-slate-500">{t('Contraste / Letra')}</dt>
                <dd className="font-mono-num text-xs uppercase">{branding.contrast_level || 'standard'} · {branding.font_scale || 'md'}</dd>
              </dl>
            </div>

            <div className="floating-card p-5 space-y-3">
              {data.user.is_superadmin ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                      {t('Dueños / Admins contratados ({{v0}})', { v0: (data.usage.owners || []).length })}</h3>
                    <button
                      type="button"
                      onClick={() => navigate('/superadmin')}
                      className="text-xs font-medium hover:underline cursor-pointer"
                      style={{ color: branding.primary_color }}
                    >
                       {t('Gestionar')} </button>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {(data.usage.owners || []).map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => navigate('/businesses')}
                        className="w-full text-left flex items-center justify-between gap-3 p-2.5 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.03] hover:border-[var(--brand-primary)] transition cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className="w-8 h-8 rounded-lg text-white flex items-center justify-center font-bold text-[11px] shrink-0 overflow-hidden"
                            style={{ backgroundColor: o.primary_color || '#0F4C81' }}
                          >
                            {o.logo_url ? (
                              <img src={o.logo_url} alt={o.brand_name} className="w-full h-full object-cover" />
                            ) : (
                              (o.brand_name || o.name).slice(0, 2).toUpperCase()
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                              {o.name}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {o.brand_name} · {o.email}
                            </div>
                          </div>
                        </div>
                        <span className="erp-badge shrink-0 bg-slate-200/70 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300 text-[10px]">
                          {o.businesses_count} {o.businesses_count === 1 ? t('sede') : t('sedes')}
                        </span>
                      </button>
                    ))}
                    {(data.usage.owners || []).length === 0 && (
                      <p className="text-xs text-slate-500">{t('Aún no hay dueños contratados registrados.')}</p>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                    {t('{{v0}} asociados ({{v1}})', { v0: localizeVocabulary(branding.business_label_plural || 'Negocios', lang), v1: data.usage.businesses.length })}
                  </h3>
                  <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                    {data.usage.businesses.map((b) => (
                      <span
                        key={b.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60"
                      >
                        <Store size={12} /> {b.name}
                        <span className="font-mono-num text-[10px] text-slate-400">{b.currency}</span>
                      </span>
                    ))}
                    {data.usage.businesses.length === 0 && (
                      <p className="text-xs text-slate-500">{t('Aún no tienes negocios creados.')}</p>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Diseño de la Pantalla de Login con Vista Previa en Vivo */}
          <LoginDesignCustomizer
            branding={branding}
            tenantSlug={data.tenant_config.slug}
            ownerId={data.user.id}
            onChangeLoginConfig={applyLoginConfigChange}
          />
        </div>
      )}

      {/* TAB 2: MIS MÓDULOS */}
      {tab === 'modules' && (
        <div className="space-y-5">
          {Object.entries(groupedModules).map(([cat, list]) => (
            <div key={cat} className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500">{t(cat)}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {list.map((m) => {
                  const enabled = m.key === 'ai_copilot'
                    ? Boolean(mods[m.key]) && Boolean(aiSub?.is_active)
                    : Boolean(mods[m.key]);
                  return (
                    <div
                      key={m.key}
                      className={`floating-card p-4 flex items-start justify-between gap-3 ${
                        enabled ? '' : 'opacity-65'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-semibold truncate">{t(m.label)}</div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">{t(m.description)}</p>
                      </div>
                      <span
                        className={`erp-badge shrink-0 ${
                          enabled
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {enabled ? <Check size={11} /> : <Lock size={11} />}
                        {enabled ? t('Activo') : t('Bloqueado')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: MATRIZ DE PERMISOS */}
      {tab === 'permissions' && (
        <div className="space-y-4">
          {!data.user.is_employee && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-xl border border-slate-200 dark:border-white/[0.1] p-1 bg-slate-100/70 dark:bg-white/[0.04]">
                <button
                  type="button"
                  data-no-auto-icon="true"
                  onClick={() => setPermSubTab('employees')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    permSubTab === 'employees'
                      ? 'text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  style={permSubTab === 'employees' ? { backgroundColor: branding.primary_color } : undefined}
                >
                   {t('Permisos de mis Empleados (Editable)')} </button>
                <button
                  type="button"
                  data-no-auto-icon="true"
                  onClick={() => setPermSubTab('owner')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    permSubTab === 'owner'
                      ? 'text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                  style={permSubTab === 'owner' ? { backgroundColor: branding.primary_color } : undefined}
                >
                   {t('Mis Permisos del Plan (Dueño)')} </button>
              </div>
            </div>
          )}

          {!data.user.is_employee && permSubTab === 'employees' ? (
            <EmployeePermissionsManager />
          ) : (
            <div className="table-container overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-left text-xs uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3 font-semibold">{t('Recurso')}</th>
                    <th className="px-4 py-3 font-semibold">{t('Acciones habilitadas / restringidas')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                  {data.catalogs.permissions.map((res) => (
                    <tr key={res.resource} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 font-medium whitespace-nowrap">{t(res.label)}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          {res.actions.map((act) => {
                            const ok = Boolean(perms[res.resource]?.[act.key]);
                            return (
                              <span
                                key={act.key}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium border ${
                                  ok
                                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 line-through'
                                }`}
                              >
                                {ok ? <Check size={12} /> : <Lock size={11} />}
                                {t(act.label)}
                              </span>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PERSONALIZACIÓN VISUAL PROFUNDA */}
      {tab === 'appearance' && data.user.can_customize_branding && (
        <div className="space-y-6">
          {/* Paletas rápidas */}
          <div className="floating-card p-5 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="text-sm font-semibold">{t('Paletas de sistema predefinidas')}</h3>
                <p className="text-xs text-slate-500">
                   {t('Cada cambio se aplica y guarda en tiempo real sin necesidad de confirmar.')} </p>
              </div>
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border ${
                    syncState === 'saving'
                      ? 'border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-300'
                      : syncState === 'error'
                        ? 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                        : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {syncState === 'saving' ? (
                    <>
                      <Loader2 size={12} className="animate-spin" />  {t('Aplicando...')} </>
                  ) : syncState === 'error' ? (
                    <>
                      <AlertCircle size={12} />  {t('Error al guardar')} </>
                  ) : (
                    <>
                      <Check size={12} /> {syncState === 'saved' ? t('Guardado automáticamente') : t('Cambios instantáneos')}
                    </>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => applyThemePreset(data.catalogs.theme_presets[0])}
                  className="btn-secondary text-xs px-3 py-1.5"
                >
                  <RotateCcw size={13} />  {t('Restaurar base')} </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {data.catalogs.theme_presets.map((p) => {
                const isSelected =
                  branding.primary_color?.toLowerCase() === p.primary_color.toLowerCase() &&
                  branding.sidebar_color?.toLowerCase() === p.sidebar_color.toLowerCase() &&
                  branding.accent_color?.toLowerCase() === p.accent_color.toLowerCase();
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => applyThemePreset(p)}
                    className={`text-left p-3 rounded-md border transition bg-slate-50/50 dark:bg-slate-900/50 ${
                      isSelected
                        ? 'ring-2 ring-offset-1 dark:ring-offset-slate-900 border-transparent'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                    style={
                      isSelected
                        ? {
                            borderColor: p.primary_color,
                            boxShadow: `0 0 0 2px ${p.primary_color}`,
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between gap-1.5 mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded border border-black/10" style={{ backgroundColor: p.primary_color }} />
                        <span className="w-5 h-5 rounded border border-black/10" style={{ backgroundColor: p.accent_color }} />
                        <span className="w-5 h-5 rounded border border-black/10" style={{ backgroundColor: p.sidebar_color }} />
                        <span className="w-5 h-5 rounded border border-black/10" style={{ backgroundColor: p.background_color }} />
                      </div>
                      {isSelected && (
                        <Check size={14} style={{ color: p.primary_color }} className="shrink-0" />
                      )}
                    </div>
                    <div className="text-xs font-medium leading-tight">{t(p.label)}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Identidad y Logo */}
            <div className="floating-card p-5 space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">{t('Identidad y Logo')}</h3>
              <div className="flex items-center gap-4">
                <div
                  className="w-16 h-16 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden text-white font-semibold text-lg shrink-0"
                  style={{ backgroundColor: branding.primary_color }}
                >
                  {branding.logo_url ? (
                    <img src={branding.logo_url} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    (branding.brand_name || '360').slice(0, 3).toUpperCase()
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="btn-secondary cursor-pointer inline-flex text-xs px-3 py-2">
                      <Upload size={14} />
                      {uploadingLogo ? t('Subiendo logo...') : t('Subir archivo de logo')}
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
                        disabled={saving}
                        onClick={handleRemoveLogo}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border border-rose-500/35 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 size={13} />  {t('Eliminar foto')} </button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder={t('O pega URL directa del logo...')}
                    value={branding.logo_url || ''}
                    onChange={(e) => applyBrandingChange({ logo_url: e.target.value }, 500)}
                    className="input-field text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="label-field">{t('Nombre comercial')}</label>
                  <input
                    value={branding.brand_name}
                    onChange={(e) => applyBrandingChange({ brand_name: e.target.value }, 450)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">{t('Subtítulo')}</label>
                  <input
                    value={branding.brand_subtitle}
                    onChange={(e) => applyBrandingChange({ brand_subtitle: e.target.value }, 450)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">{t('Ítem (singular)')}</label>
                  <input
                    value={branding.item_label_singular}
                    onChange={(e) => applyBrandingChange({ item_label_singular: e.target.value }, 450)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">{t('Ítem (plural)')}</label>
                  <input
                    value={branding.item_label_plural}
                    onChange={(e) => applyBrandingChange({ item_label_plural: e.target.value }, 450)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">{t('Negocio (singular)')}</label>
                  <input
                    value={branding.business_label_singular}
                    onChange={(e) => applyBrandingChange({ business_label_singular: e.target.value }, 450)}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-field">{t('Negocio (plural)')}</label>
                  <input
                    value={branding.business_label_plural}
                    onChange={(e) => applyBrandingChange({ business_label_plural: e.target.value }, 450)}
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            {/* Contraste, Tamaño de Letra, Bordes y Modo */}
            <div className="floating-card p-5 space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                 {t('Accesibilidad, Contraste y Tipografía')} </h3>

              <div>
                <label className="label-field">{t('Tipografía corporativa')}</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { k: 'albert', label: 'Albert Sans', sample: t('Moderna'), css: '"Albert Sans", sans-serif' },
                    { k: 'inter', label: 'Inter', sample: t('Técnica'), css: '"Inter", sans-serif' },
                    { k: 'jakarta', label: t('Plus Jakarta'), sample: t('Comercial'), css: '"Plus Jakarta Sans", sans-serif' },
                    { k: 'dm', label: 'DM Sans', sample: t('Minimalista'), css: '"DM Sans", sans-serif' },
                    { k: 'ibm', label: t('IBM Plex'), sample: t('Corporativa'), css: '"IBM Plex Sans", sans-serif' },
                    { k: 'outfit', label: 'Outfit', sample: t('Geométrica'), css: '"Outfit", sans-serif' },
                    { k: 'space', label: 'Space Grotesk', sample: t('Tech'), css: '"Space Grotesk", sans-serif' },
                    { k: 'lora', label: 'Lora', sample: t('Editorial'), css: '"Lora", Georgia, serif' },
                  ].map((opt) => (
                    <button
                      key={opt.k}
                      type="button"
                      data-no-auto-icon="true"
                      onClick={() => applyBrandingChange({ font_family: opt.k }, 150)}
                      className={`py-2 px-2.5 rounded-md text-left border transition cursor-pointer ${
                        (branding.font_family || 'albert') === opt.k
                          ? 'text-white border-transparent'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                      style={{
                        fontFamily: opt.css,
                        ...((branding.font_family || 'albert') === opt.k
                          ? { backgroundColor: branding.primary_color }
                          : {}),
                      }}
                    >
                      <div className="text-xs font-semibold leading-tight truncate">{opt.label}</div>
                      <div className={`text-[10px] ${(branding.font_family || 'albert') === opt.k ? 'text-white/80' : 'text-slate-400'}`}>
                        {opt.sample}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label-field">{t('Estilo de iconos del menú')}</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { k: 'minimal', label: t('Minimalista'), desc: t('Línea fina clásica') },
                      { k: 'filled', label: t('Color Relleno'), desc: t('Duotono vibrante') },
                      { k: 'badges', label: t('App-Badges'), desc: t('Estilo macOS') },
                      { k: 'stickers', label: t('Sólidos Pro'), desc: t('Estilo YouTube') },
                    ] as Array<{ k: SidebarIconStyle; label: string; desc: string }>
                  ).map((opt) => {
                    const selected = (branding.sidebar_icon_style || 'filled') === opt.k;
                    return (
                      <button
                        key={opt.k}
                        type="button"
                        data-no-auto-icon="true"
                        onClick={() => applyBrandingChange({ sidebar_icon_style: opt.k }, 150)}
                        className={`p-2.5 rounded-xl text-left border transition cursor-pointer flex flex-col gap-2 ${
                          selected
                            ? 'text-white border-transparent shadow-sm'
                            : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                        style={selected ? { backgroundColor: branding.primary_color } : undefined}
                      >
                        <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-[#0D1526]">
                          <SidebarIconGraphic icon={Home} iconColor="#38BDF8" stickerKey="home" primaryColor={branding.primary_color} styleOverride={opt.k} sizeOverride="sm" compact />
                          <SidebarIconGraphic icon={BarChart3} iconColor="#34D399" stickerKey="analytics" primaryColor={branding.primary_color} styleOverride={opt.k} sizeOverride="sm" compact />
                          <SidebarIconGraphic icon={ShoppingCart} iconColor="#FB923C" stickerKey="pos" primaryColor={branding.primary_color} styleOverride={opt.k} sizeOverride="sm" compact />
                        </div>
                        <div>
                          <div className="text-xs font-semibold leading-tight">{opt.label}</div>
                          <div className={`text-[10px] ${selected ? 'text-white/80' : 'text-slate-400'}`}>
                            {opt.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="label-field">{t('Tamaño de iconos del menú')}</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { k: 'sm', label: t('Compacto') },
                    { k: 'md', label: t('Normal') },
                    { k: 'lg', label: t('Grande') },
                    { k: 'xl', label: t('Extra') },
                  ].map((opt) => (
                    <button
                      key={opt.k}
                      type="button"
                      data-no-auto-icon="true"
                      onClick={() => applyBrandingChange({ sidebar_icon_size: opt.k }, 150)}
                      className={`py-2 px-2 rounded-md text-xs font-medium border transition cursor-pointer ${
                        (branding.sidebar_icon_size || 'md') === opt.k
                          ? 'text-white border-transparent'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                      style={(branding.sidebar_icon_size || 'md') === opt.k ? { backgroundColor: branding.primary_color } : undefined}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label-field">{t('Densidad de tablas y tarjetas')}</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { k: 'compact', label: t('Compacta') },
                    { k: 'standard', label: t('Estándar') },
                    { k: 'comfortable', label: t('Amplia') },
                  ].map((opt) => (
                    <button
                      key={opt.k}
                      type="button"
                      onClick={() => applyBrandingChange({ ui_density: opt.k }, 150)}
                      className={`py-2 px-2 rounded-md text-xs font-medium border transition cursor-pointer ${
                        (branding.ui_density || 'standard') === opt.k
                          ? 'text-white border-transparent'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                      style={(branding.ui_density || 'standard') === opt.k ? { backgroundColor: branding.primary_color } : undefined}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label-field">{t('Tamaño de letra del sistema')}</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { k: 'sm', label: t('Compacto') },
                    { k: 'md', label: t('Normal') },
                    { k: 'lg', label: t('Grande') },
                    { k: 'xl', label: t('Extra') },
                  ].map((opt) => (
                    <button
                      key={opt.k}
                      type="button"
                      onClick={() => applyBrandingChange({ font_scale: opt.k }, 150)}
                      className={`py-2 px-2 rounded-md text-xs font-medium border transition ${
                        (branding.font_scale || 'md') === opt.k
                          ? 'text-white border-transparent'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                      style={(branding.font_scale || 'md') === opt.k ? { backgroundColor: branding.primary_color } : undefined}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="label-field">{t('Contraste de la aplicación')}</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { k: 'soft', label: t('Suave') },
                    { k: 'standard', label: t('Estándar') },
                    { k: 'high', label: t('Alto contraste') },
                  ].map((opt) => (
                    <button
                      key={opt.k}
                      type="button"
                      onClick={() => applyBrandingChange({ contrast_level: opt.k }, 150)}
                      className={`py-2 px-2 rounded-md text-xs font-medium border transition ${
                        (branding.contrast_level || 'standard') === opt.k
                          ? 'text-white border-transparent'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                      style={(branding.contrast_level || 'standard') === opt.k ? { backgroundColor: branding.primary_color } : undefined}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="label-field">{t('Geometría de bordes')}</label>
                  <SearchableSelect
                    value={branding.border_radius || 'md'}
                    onChange={(v) => applyBrandingChange({ border_radius: v }, 150)}
                    allowClear={false}
                    searchPlaceholder="Buscar estilo..."
                    options={[
                      { value: 'sharp', label: t('Recto Industrial (4px)') },
                      { value: 'md', label: t('Precisión (10px)') },
                      { value: 'rounded', label: t('Suave (16px)') },
                    ]}
                  />
                </div>
                <div>
                  <label className="label-field">{t('Modo de color')}</label>
                  <SearchableSelect
                    value={branding.theme_mode || 'system'}
                    onChange={(v) => applyBrandingChange({ theme_mode: v }, 150)}
                    allowClear={false}
                    searchPlaceholder="Buscar modo..."
                    options={[
                      { value: 'system', label: t('Automático / Manual') },
                      { value: 'light', label: t('Siempre Claro') },
                      { value: 'dark', label: t('Siempre Oscuro') },
                    ]}
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold">{t('Guía de lectura de registros')}</div>
                    <p className="text-[11px] text-slate-500">
                       {t('Línea guía horizontal que sigue el cursor para revisar tablas.')} </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(personalPrefs.reading_guide)}
                    onClick={() => setUserPrefs(userId, { reading_guide: !personalPrefs.reading_guide })}
                    className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                      personalPrefs.reading_guide ? '' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                    style={personalPrefs.reading_guide ? { backgroundColor: branding.primary_color } : undefined}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                        personalPrefs.reading_guide ? 'translate-x-[18px]' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold">{t('Movimiento reducido')}</div>
                    <p className="text-[11px] text-slate-500">
                       {t('Desactiva animaciones y transiciones en todo el portal.')} </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(personalPrefs.reduced_motion)}
                    onClick={() => setUserPrefs(userId, { reduced_motion: !personalPrefs.reduced_motion })}
                    className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                      personalPrefs.reduced_motion ? '' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                    style={personalPrefs.reduced_motion ? { backgroundColor: branding.primary_color } : undefined}
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                        personalPrefs.reduced_motion ? 'translate-x-[18px]' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold">{t('Reducir transparencia (Liquid Glass)')}</div>
                    <p className="text-[11px] text-slate-500">
                       {t('Convierte las capas cristalinas en superficies sólidas de máxima opacidad.')} </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(personalPrefs.reduce_transparency)}
                    onClick={() =>
                      setUserPrefs(userId, { reduce_transparency: !personalPrefs.reduce_transparency })
                    }
                    className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                      personalPrefs.reduce_transparency ? '' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                    style={
                      personalPrefs.reduce_transparency ? { backgroundColor: branding.primary_color } : undefined
                    }
                  >
                    <span
                      className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                        personalPrefs.reduce_transparency ? 'translate-x-[18px]' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Paleta completa del sistema */}
          <div className="floating-card p-5 space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
               {t('Colores completos del sistema (Modo Claro y Modo Oscuro)')} </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {[
                { key: 'primary_color', label: t('Color Primario') },
                { key: 'accent_color', label: t('Color Acento') },
                { key: 'sidebar_color', label: t('Barra Lateral') },
                { key: 'background_color', label: t('Fondo (Claro)') },
                { key: 'surface_color', label: t('Tarjetas (Claro)') },
                { key: 'text_color', label: t('Texto (Claro)') },
                { key: 'dark_background_color', label: t('Fondo (Oscuro)') },
                { key: 'dark_surface_color', label: t('Tarjetas (Oscuro)') },
                { key: 'dark_text_color', label: t('Texto (Oscuro)') },
              ].map((c) => (
                <div key={c.key} className="p-2.5 rounded-md border border-slate-200 dark:border-slate-700 space-y-1.5">
                  <div className="text-[11px] font-medium text-slate-500">{c.label}</div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={isValidHexColor((branding as any)[c.key]) ? (branding as any)[c.key] : '#0F4C81'}
                      onChange={(e) => applyBrandingChange({ [c.key]: e.target.value } as Partial<TenantBranding>, 380)}
                      className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent p-0"
                    />
                    <input
                      type="text"
                      value={(branding as any)[c.key] || ''}
                      onChange={(e) => applyBrandingChange({ [c.key]: e.target.value } as Partial<TenantBranding>, 450)}
                      className="input-field py-1 px-2 text-xs font-mono-num"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Widgets del Dashboard / Inicio y PWA White-Label */}
          <div className="floating-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                   {t('Widgets del Inicio / Dashboard y App Instalable (PWA)')} </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                   {t('Elige qué bloques operativos aparecen en tu pantalla de inicio. Tu PWA instalada en')}{' '}
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                    {data.tenant_config.slug ? t('{{v0}}.360partes.cloud', { v0: data.tenant_config.slug }) : t('360partes.cloud')}
                  </span>{' '}
                   {t('toma automáticamente tu marca, colores y logo.')} </p>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                 {t('PWA White-Label Activa')} </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {[
                { key: 'quick_actions', label: t('Accesos Rápidos'), desc: t('Tarjetas de operación comercial y módulos') },
                { key: 'kpis', label: t('Resumen Financiero (KPIs)'), desc: t('Ventas, gastos, balance e inventario del mes') },
                { key: 'low_stock', label: t('Alertas de Stock Crítico'), desc: t('Productos por debajo del mínimo') },
                { key: 'recent_sales', label: t('Actividad Reciente'), desc: t('Últimos movimientos y ventas en vivo') },
                { key: 'sales_chart', label: t('Gráficas de Ventas'), desc: t('Tendencias en la vista de Analítica BI') },
                { key: 'top_products', label: t('Top Productos'), desc: t('Artículos más vendidos en Analítica BI') },
              ].map((w) => {
                const currentWidgets = branding.dashboard_widgets || {};
                const enabled = currentWidgets[w.key] !== false;
                return (
                  <label
                    key={w.key}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border transition cursor-pointer ${
                      enabled
                        ? 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40'
                        : 'border-slate-200/60 dark:border-slate-800 opacity-65'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={(e) =>
                        applyBrandingChange(
                          {
                            dashboard_widgets: {
                              ...currentWidgets,
                              [w.key]: e.target.checked,
                            },
                          },
                          200
                        )
                      }
                      className="mt-0.5"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-white">{w.label}</div>
                      <div className="text-[11px] text-slate-500 leading-snug">{w.desc}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Personalización del Menú Lateral (Sidebar) y Vocabulario */}
          <div className="floating-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                   {t('Menú Lateral (Sidebar) y Vocabulario del Negocio')} </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                   {t('Renombra cualquier módulo a tu industria (ej. Clientes → Talleres/Pacientes, Ventas → Órdenes) u oculta accesos del menú que no usas a diario.')} </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await apiClient.put('/auth/my-branding', {
                      workspace_customization: { nav_labels: {}, hidden_nav_keys: [] },
                    });
                    await fetchMe();
                    await loadData();
                    toast.info(t('Menú lateral restablecido a nombres por defecto.'));
                  } catch {
                    toast.error(t('No se pudo restablecer el menú.'));
                  }
                }}
                className="btn-secondary text-xs px-3 py-1.5"
              >
                <RotateCcw size={13} />  {t('Restablecer menú')} </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
              {[
                { key: 'principal', def: 'Principal' },
                { key: 'analitica', def: 'Analítica BI' },
                { key: 'punto-de-venta', def: 'Punto de Venta' },
                { key: 'inventario', def: branding.item_label_plural || 'Productos' },
                { key: 'disponibilidad', def: 'Disponibilidad Global' },
                { key: 'categorias', def: 'Categorías' },
                { key: 'marcas', def: 'Marcas' },
                { key: 'compras', def: 'Compras y Gastos' },
                { key: 'clientes', def: 'Clientes' },
                { key: 'proveedores', def: 'Proveedores' },
                { key: 'devoluciones', def: 'Devoluciones' },
                { key: 'pagos-online', def: 'Pagos Online y QR' },
                { key: 'facturacion-dian', def: 'Facturación DIAN/Factus' },
                { key: 'mapa-sedes', def: 'Mapa de Sedes' },
                { key: 'contabilidad', def: 'Puente Contable' },
              ].map((item) => {
                const ws = authUser?.tenant_config?.settings?.workspace_customization || {};
                const labels = ws.nav_labels || {};
                const hiddenList = ws.hidden_nav_keys || [];
                const isHidden = hiddenList.includes(item.key);
                return (
                  <div
                    key={item.key}
                    className={`p-2.5 rounded-xl border flex items-center gap-2 ${
                      isHidden
                        ? 'border-slate-200/60 dark:border-slate-800 opacity-60'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={!isHidden}
                      title={t('Mostrar u ocultar en menú lateral')}
                      onChange={async (e) => {
                        const nextHidden = e.target.checked
                          ? hiddenList.filter((k) => k !== item.key)
                          : [...hiddenList, item.key];
                        try {
                          await apiClient.put('/auth/my-branding', {
                            workspace_customization: { ...ws, nav_labels: labels, hidden_nav_keys: nextHidden },
                          });
                          await fetchMe();
                        } catch {
                          toast.error(t('No se pudo actualizar visibilidad.'));
                        }
                      }}
                    />
                    <input
                      defaultValue={labels[item.key] || ''}
                      placeholder={item.def}
                      onBlur={async (e) => {
                        const val = e.target.value.trim();
                        if (val === (labels[item.key] || '')) return;
                        const nextLabels = { ...labels };
                        if (val) nextLabels[item.key] = val;
                        else delete nextLabels[item.key];
                        try {
                          await apiClient.put('/auth/my-branding', {
                            workspace_customization: { ...ws, nav_labels: nextLabels, hidden_nav_keys: hiddenList },
                          });
                          await fetchMe();
                          toast.success(t('Etiqueta de menú actualizada'));
                        } catch {
                          toast.error(t('No se pudo guardar la etiqueta.'));
                        }
                      }}
                      className="flex-1 bg-transparent text-xs font-medium outline-none border-b border-transparent focus:border-sky-500 py-0.5"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Diseño de la Pantalla de Login con Vista Previa en Vivo */}
          <LoginDesignCustomizer
            branding={branding}
            tenantSlug={data.tenant_config.slug}
            ownerId={data.user.id}
            onChangeLoginConfig={applyLoginConfigChange}
          />
        </div>
      )}

      {/* TAB 4 (ENCARGADOS): PREFERENCIAS VISUALES PERSONALES SIN ALTERAR LA MARCA */}
      {tab === 'appearance' && !data.user.can_customize_branding && (
        <div className="space-y-5">
          <div className="floating-card p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-sm font-semibold">{t('Preferencias Visuales y Accesibilidad Personal')}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                   {t('Personaliza tu experiencia de lectura y tema sin modificar el logo ni la identidad corporativa de')}{' '}
                  <strong>{branding.brand_name}</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetUserPrefs(userId);
                  toast.info(t('Preferencias restauradas a la configuración de la empresa'));
                }}
                className="btn-secondary text-xs px-3 py-1.5"
              >
                <RotateCcw size={13} />  {t('Restaurar valores de empresa')} </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="label-field">{t('Esquema de color')}</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { k: 'light' as const, label: t('Claro') },
                      { k: 'dark' as const, label: t('Oscuro') },
                      { k: 'system' as const, label: t('Automático') },
                    ].map((opt) => {
                      const active = (personalPrefs.theme_mode || branding.theme_mode || 'system') === opt.k;
                      return (
                        <button
                          key={opt.k}
                          type="button"
                          onClick={() => setUserPrefs(userId, { theme_mode: opt.k })}
                          className={`py-2 px-2 rounded-md text-xs font-medium border transition cursor-pointer ${
                            active
                              ? 'text-white border-transparent'
                              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                          style={active ? { backgroundColor: branding.primary_color } : undefined}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="label-field">{t('Tamaño de letra del sistema')}</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { k: 'sm' as const, label: t('Compacto') },
                      { k: 'md' as const, label: t('Normal') },
                      { k: 'lg' as const, label: t('Grande') },
                      { k: 'xl' as const, label: t('Extra') },
                    ].map((opt) => {
                      const active = (personalPrefs.font_scale || branding.font_scale || 'md') === opt.k;
                      return (
                        <button
                          key={opt.k}
                          type="button"
                          onClick={() => setUserPrefs(userId, { font_scale: opt.k })}
                          className={`py-2 px-2 rounded-md text-xs font-medium border transition cursor-pointer ${
                            active
                              ? 'text-white border-transparent'
                              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                          style={active ? { backgroundColor: branding.primary_color } : undefined}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="label-field">{t('Contraste de la aplicación')}</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { k: 'soft' as const, label: t('Suave') },
                      { k: 'standard' as const, label: t('Estándar') },
                      { k: 'high' as const, label: t('Alto contraste') },
                    ].map((opt) => {
                      const active = (personalPrefs.contrast_level || branding.contrast_level || 'standard') === opt.k;
                      return (
                        <button
                          key={opt.k}
                          type="button"
                          onClick={() => setUserPrefs(userId, { contrast_level: opt.k })}
                          className={`py-2 px-2 rounded-md text-xs font-medium border transition cursor-pointer ${
                            active
                              ? 'text-white border-transparent'
                              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                          style={active ? { backgroundColor: branding.primary_color } : undefined}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="label-field">{t('Geometría de bordes')}</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { k: 'sharp' as const, label: t('Recto (4px)') },
                      { k: 'md' as const, label: t('Precisión (10px)') },
                      { k: 'rounded' as const, label: t('Suave (16px)') },
                    ].map((opt) => {
                      const active = (personalPrefs.border_radius || branding.border_radius || 'md') === opt.k;
                      return (
                        <button
                          key={opt.k}
                          type="button"
                          onClick={() => setUserPrefs(userId, { border_radius: opt.k })}
                          className={`py-2 px-2 rounded-md text-xs font-medium border transition cursor-pointer ${
                            active
                              ? 'text-white border-transparent'
                              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                          style={active ? { backgroundColor: branding.primary_color } : undefined}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-700/80 space-y-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold">{t('Guía de lectura de registros')}</div>
                      <p className="text-[11px] text-slate-500">
                         {t('Línea guía horizontal que sigue el cursor para revisar tablas e inventarios.')} </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(personalPrefs.reading_guide)}
                      onClick={() => setUserPrefs(userId, { reading_guide: !personalPrefs.reading_guide })}
                      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                        personalPrefs.reading_guide ? '' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                      style={personalPrefs.reading_guide ? { backgroundColor: branding.primary_color } : undefined}
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                          personalPrefs.reading_guide ? 'translate-x-[18px]' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                    <div>
                      <div className="text-xs font-semibold">{t('Movimiento reducido')}</div>
                      <p className="text-[11px] text-slate-500">
                         {t('Desactiva animaciones y transiciones en todo el portal.')} </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(personalPrefs.reduced_motion)}
                      onClick={() => setUserPrefs(userId, { reduced_motion: !personalPrefs.reduced_motion })}
                      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                        personalPrefs.reduced_motion ? '' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                      style={personalPrefs.reduced_motion ? { backgroundColor: branding.primary_color } : undefined}
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                          personalPrefs.reduced_motion ? 'translate-x-[18px]' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                    <div>
                      <div className="text-xs font-semibold">{t('Reducir transparencia (Liquid Glass)')}</div>
                      <p className="text-[11px] text-slate-500">
                         {t('Convierte las capas cristalinas en superficies sólidas opacas.')} </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(personalPrefs.reduce_transparency)}
                      onClick={() =>
                        setUserPrefs(userId, { reduce_transparency: !personalPrefs.reduce_transparency })
                      }
                      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors cursor-pointer ${
                        personalPrefs.reduce_transparency ? '' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                      style={
                        personalPrefs.reduce_transparency ? { backgroundColor: branding.primary_color } : undefined
                      }
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform mt-0.5 ${
                          personalPrefs.reduce_transparency ? 'translate-x-[18px]' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Diseño de la Pantalla de Login con Vista Previa en Vivo */}
          <LoginDesignCustomizer
            branding={branding}
            tenantSlug={data.tenant_config.slug}
            ownerId={data.user.id}
            onChangeLoginConfig={applyLoginConfigChange}
          />
        </div>
      )}
      {tab === 'sessions' && (
        <ActiveSessionsPanel mode="self" />
      )}
    </div>
  );

  if (embedded) return content;

  return (
    <div className="min-h-screen p-5 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-5">
        <ModuleQuickGuide {...BUSINESS_VIEW_GUIDES['mi-plan']} />
        {content}
      </div>
    </div>
  );
}
