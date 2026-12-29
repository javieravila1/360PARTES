import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Circle,
  Compass,
  CreditCard,
  FileText,
  MapPin,
  Package,
  Rocket,
  Search,
  Settings,
  ShoppingCart,
  Sliders,
  Store,
  Truck,
  Undo2,
  Users,
  AlertTriangle,
  Activity,
  TrendingUp,
  X,
} from 'lucide-react';
import { startScreenButtonGuide } from '../../components/InteractivePageGuide';
import apiClient from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { useBusinessStore } from '../../store/businessStore';
import { formatMoney } from '../../utils/formatting';
import { businessPath } from '../../utils/routes';
import { useTranslation } from 'react-i18next';
import { localizeVocabulary, useI18nStore } from '../../i18n/translations';

export default function OwnerHomeHub() {
  const { t } = useTranslation();
  const lang = useI18nStore((s) => s.lang);
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const hasModule = useAuthStore((s) => s.hasModule);
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);
  const goTo = (slug: string, search?: string) =>
    navigate(businessPath(currentBusiness?.id, slug, search));

  const branding = user?.tenant_config?.branding;
  const opSettings = user?.tenant_config?.settings;
  const primaryColor = branding?.primary_color || '#0F4C81';
  const brandName = branding?.brand_name || '360PARTES';
  const itemPlural = localizeVocabulary(branding?.item_label_plural || 'Artículos', lang);
  const bizPlural = localizeVocabulary(branding?.business_label_plural || 'Sedes', lang);

  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const checklistDismissKey = `360partes_home_checklist_hidden_${user?.id || 'anon'}`;
  const [checklistHidden, setChecklistHidden] = useState<boolean>(() => {
    try {
      return localStorage.getItem(`360partes_home_checklist_hidden_${user?.id || 'anon'}`) === '1';
    } catch {
      return false;
    }
  });
  const [hasStaffOrRoles, setHasStaffOrRoles] = useState(false);

  useEffect(() => {
    if (!user || user.is_employee) return;
    apiClient
      .get('/staff/employee-policy')
      .then((res) => {
        const staffCount = (res.data?.staff || []).length;
        const tplCount = (res.data?.role_templates || []).length;
        setHasStaffOrRoles(staffCount > 0 || tplCount > 0);
      })
      .catch(() => {});
  }, [user]);

  const isEn = lang === 'en';
  const onboardingSteps = useMemo(() => {
    const hasCustomBrand = Boolean(
      branding?.logo_url ||
        (branding?.brand_name && branding.brand_name !== '360PARTES')
    );
    const hasProducts = Number(metrics?.total_products ?? 0) > 0;
    const hasReceiptConfigured = Boolean(
      opSettings?.receipt?.header_text ||
        opSettings?.receipt?.footer_text ||
        opSettings?.localization?.currency
    );
    const hasSales =
      Number(metrics?.total_sales ?? 0) > 0 ||
      (metrics?.recent_activity || []).length > 0;

    return [
      {
        id: 'brand',
        done: hasCustomBrand,
        title: isEn ? 'Customize your business logo and name' : 'Personaliza el logo y nombre de tu negocio',
        desc: isEn ? 'Give your own brand identity to the system and receipts.' : 'Dale tu identidad al sistema y a tus comprobantes.',
        actionLabel: isEn ? 'Customize brand' : 'Personalizar marca',
        onClick: () => goTo('mi-plan'),
      },
      {
        id: 'products',
        done: hasProducts,
        title: isEn ? 'Create or import your first products' : 'Crea o importa tus primeros productos',
        desc: isEn ? 'Add items manually or upload your list from Excel.' : 'Agrega referencias a mano o sube tu listado desde Excel.',
        actionLabel: isEn ? 'Go to Inventory' : 'Ir a Inventario',
        onClick: () => goTo('inventario'),
      },
      {
        id: 'receipt',
        done: hasReceiptConfigured,
        title: isEn ? 'Review your sales receipt, currency & tax' : 'Revisa tu ticket de venta, moneda e IVA',
        desc: isEn ? 'Pick a receipt design and what your customers see.' : 'Elige el diseño de recibo y los datos que verán tus clientes.',
        actionLabel: isEn ? 'Setup receipt' : 'Ajustar ticket',
        onClick: () => goTo('configuracion', 'open=receipt'),
      },
      {
        id: 'sale',
        done: hasSales,
        title: isEn ? 'Record your first sale in POS' : 'Registra tu primera venta en el POS',
        desc: isEn ? 'Test checkout, receipt printing, and automatic stock deduction.' : 'Prueba cobrar, generar el ticket y descontar inventario.',
        actionLabel: isEn ? 'Open POS' : 'Abrir Punto de Venta',
        onClick: () => goTo('punto-de-venta'),
      },
      {
        id: 'team',
        done: hasStaffOrRoles,
        title: isEn ? 'Create a role or add your team (optional)' : 'Crea un rol o agrega a tu equipo (opcional)',
        desc: isEn ? 'Control what cashiers, warehouse staff, or supervisors can do.' : 'Define qué puede hacer un cajero, bodeguero o vendedor.',
        actionLabel: isEn ? 'Roles & Permissions' : 'Roles y Permisos',
        onClick: () => goTo('roles-permisos'),
      },
    ];
  }, [branding, metrics, opSettings, hasStaffOrRoles, currentBusiness?.id, isEn]);

  const completedStepsCount = onboardingSteps.filter((s) => s.done).length;
  const checklistPct = Math.round((completedStepsCount / onboardingSteps.length) * 100);
  const dismissChecklist = () => {
    setChecklistHidden(true);
    try {
      localStorage.setItem(checklistDismissKey, '1');
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const load = async (silent = false) => {
      if (!currentBusiness) return;
      if (!silent) setLoading(true);
      try {
        const { data } = await apiClient.get('/dashboard/?time_filter=this_month&chart_time_filter=this_month');
        setMetrics(data);
      } catch {
        // Silencioso; muestra tarjetas operativas incluso si falla métricas
      } finally {
        if (!silent) setLoading(false);
      }
    };
    load(false);
    const onUpdate = () => load(true);
    window.addEventListener('db_updated', onUpdate);
    return () => window.removeEventListener('db_updated', onUpdate);
  }, [currentBusiness]);

  const userFullName = `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || user?.email || t('Propietario');
  const formattedNow = new Date().toLocaleDateString(lang === 'en' ? 'en-US' : (opSettings?.localization?.locale || 'es-CO'), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const lowStock: any[] = metrics?.low_stock || [];
  const recentActivity: any[] = metrics?.recent_activity || [];
  const widgets = branding?.dashboard_widgets || {};
  const showQuickActions = widgets.quick_actions !== false;
  const showKpis = widgets.kpis !== false;
  const showLowStock = widgets.low_stock !== false;
  const showRecentSales = widgets.recent_sales !== false;
  const hideCosts = Boolean(user?.is_employee && user?.tenant_config?.employee_rules?.hide_costs_and_margins);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Columna principal izquierda (8 cols — mismo lenguaje editorial que SuperAdmin Inicio) */}
        <div className="xl:col-span-8 space-y-6">
          {/* Saludo superior */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{t('Inicio')}</div>
              <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white">
                {t('Hola, {{v0}}', { v0: userFullName })}</h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {currentBusiness?.name || t('Sede activa')} · {brandName} · {formattedNow}
              </p>
            </div>
            <button
              type="button"
              onClick={() => startScreenButtonGuide()}
              className="px-3 py-1.5 rounded-xl border border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
            >
              <Compass size={14} /> {isEn ? 'Guided tour' : 'Recorrido guiado'}
            </button>
          </div>

          {/* Checklist de Primeros Pasos (solo para Dueños / SuperAdmin, ocultable cuando se completa) */}
          {(!user?.is_employee || user?.is_superadmin) && !checklistHidden && (
            <section
              data-tour="home-checklist"
              className="rounded-2xl border border-sky-500/25 bg-gradient-to-br from-sky-50/70 via-white to-amber-50/50 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/40 p-4 sm:p-5 space-y-4 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                    <Rocket size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                        {isEn ? 'Get your business up and running' : 'Pon tu negocio en marcha'}
                      </h2>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300">
                        {isEn
                          ? `${completedStepsCount} of ${onboardingSteps.length} done (${checklistPct}%)`
                          : `${completedStepsCount} de ${onboardingSteps.length} listos (${checklistPct}%)`}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {isEn
                        ? 'You do not need to configure everything today. Complete these basic steps to start operating smoothly.'
                        : 'No necesitas configurar todo el sistema hoy. Completa estos pasos básicos y ya podrás operar con tranquilidad.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={dismissChecklist}
                  title={isEn ? 'Hide getting started checklist' : 'Ocultar guía de primeros pasos'}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 via-blue-500 to-emerald-500 transition-all duration-500"
                  style={{ width: `${Math.max(8, checklistPct)}%` }}
                />
              </div>

              {/* Steps */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {onboardingSteps.map((st, idx) => (
                  <div
                    key={st.id}
                    className={`rounded-xl border p-3 flex items-center justify-between gap-3 transition ${
                      st.done
                        ? 'border-emerald-500/30 bg-emerald-500/[0.06]'
                        : 'border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      {st.done ? (
                        <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <div className="relative flex items-center justify-center shrink-0 mt-0.5">
                          <Circle size={18} className="text-slate-300 dark:text-slate-600" />
                          <span className="absolute text-[9px] font-bold text-slate-500">{idx + 1}</span>
                        </div>
                      )}
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-bold leading-snug ${
                            st.done
                              ? 'line-through text-slate-500 dark:text-slate-400'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {st.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                          {st.desc}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={st.onClick}
                      className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                        st.done
                          ? 'border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15'
                          : 'bg-sky-600 hover:bg-sky-500 text-white shadow-xs'
                      }`}
                    >
                      {st.done ? (isEn ? 'Review' : 'Revisar') : st.actionLabel}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Bloque 1: Operación comercial diaria */}
          {showQuickActions && (
          <section className="space-y-3">
            <div className="flex items-start gap-2.5">
              <Store size={18} style={{ color: primaryColor }} className="shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                   {t('Operación comercial y analítica')} </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t('Accesos principales para vender, analizar el rendimiento BI, controlar stock e inspeccionar tus {{v0}}.', { v0: bizPlural.toLowerCase() })}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {hasModule('pos') && (
                <button
                  type="button"
                  onClick={() => goTo('punto-de-venta')}
                  className="group text-left floating-card p-4 sm:p-5 flex flex-col justify-between min-h-[144px] cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-[var(--brand-primary)] transition">
                         {t('Punto de Venta (POS)')} </h3>
                      <ShoppingCart size={16} style={{ color: primaryColor }} className="shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                       {t('Factura en segundos, aplica descuentos e impuestos, imprime tickets térmicos y consulta el historial de ventas.')} </p>
                  </div>
                  <div className="pt-4 mt-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span className="font-mono-num">
                      {loading ? t('Cargando...') : t('{{v0}} este mes', { v0: formatMoney(metrics?.total_sales ?? 0, opSettings) })}
                    </span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              )}

              {hasModule('dashboard') && (
                <button
                  type="button"
                  onClick={() => goTo('analitica')}
                  className="group text-left floating-card p-4 sm:p-5 flex flex-col justify-between min-h-[144px] cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-emerald-500 transition">
                         {t('Analítica BI y Finanzas')} </h3>
                      <BarChart3 size={16} className="text-emerald-500 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                       {t('Gráficas de evolución de ventas vs ganancias, rentabilidad por lote, valoración de inventario y comparativa multi-sede.')} </p>
                  </div>
                  <div className="pt-4 mt-2 flex items-center justify-between text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    <span className="font-mono-num">
                      {loading ? t('Cargando...') : t('Utilidad: {{v0}}', { v0: formatMoney(metrics?.profit_after_expenses ?? 0, opSettings) })}
                    </span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              )}

              {hasModule('inventory') && (
                <button
                  type="button"
                  onClick={() => goTo('inventario')}
                  className="group text-left floating-card p-4 sm:p-5 flex flex-col justify-between min-h-[144px] cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-[var(--brand-primary)] transition">
                        {t('Inventario y {{v0}}', { v0: itemPlural })}</h3>
                      <Package size={16} style={{ color: primaryColor }} className="shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                       {t('Gestiona catálogo, lotes FIFO/FEFO, precios de costo/venta, atributos de industria y entradas de stock.')} </p>
                  </div>
                  <div className="pt-4 mt-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span className="font-mono-num">
                      {metrics?.total_products ?? 0}  {t('referencias ·')} {lowStock.length}  {t('en stock crítico')} </span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              )}

              {hasModule('availability') && (
                <button
                  type="button"
                  onClick={() => goTo('disponibilidad')}
                  className="group text-left floating-card p-4 sm:p-5 flex flex-col justify-between min-h-[144px] cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-sky-500 transition">
                         {t('Disponibilidad Global')} </h3>
                      <Search size={16} className="text-sky-500 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {t('Consulta stock y precios en tiempo real entre todas tus {{v0}} activas en un solo buscador.', { v0: bizPlural.toLowerCase() })}</p>
                  </div>
                  <div className="pt-4 mt-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span className="font-mono-num">
                      {(metrics?.businesses_inventory || []).length || 1} {bizPlural.toLowerCase()}  {t('sincronizadas')} </span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              )}
            </div>
          </section>
          )}

          {/* Bloque 2: Administración, Pagos, Gobierno y Entorno */}
          <section className="space-y-3 pt-1">
            <div className="flex items-start gap-2.5">
              <Briefcase size={18} className="text-amber-500 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                   {t('Administración, canales y configuración')} </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                   {t('Módulos habilitados en tu plan para compras, contactos, cobros en línea, facturación electrónica y personalización.')} </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {(hasModule('purchases_expenses') || hasModule('debts')) && (
                <button
                  type="button"
                  onClick={() => goTo('compras')}
                  className="group text-left floating-card p-4 flex flex-col justify-between min-h-[120px] cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('Compras, Caja y Gastos')}</h3>
                      <Truck size={15} className="text-amber-500 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                       {t('Registra compras a proveedores, egresos operativos, sesiones de caja y cuentas por cobrar/pagar.')} </p>
                  </div>
                  <div className="pt-3 flex items-center justify-between text-xs font-medium text-slate-500">
                    <span className="font-mono-num">
                      {t('Gastos mes: {{v0}}', { v0: formatMoney(metrics?.total_expenses ?? 0, opSettings) })}</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              )}

              {hasModule('customers') && (
                <button
                  type="button"
                  onClick={() => goTo('clientes')}
                  className="group text-left floating-card p-4 flex flex-col justify-between min-h-[120px] cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('Clientes y Proveedores')}</h3>
                      <Users size={15} className="text-sky-500 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                       {t('Directorio comercial con datos fiscales DIAN, cupos de crédito e historial de contacto.')} </p>
                  </div>
                  <div className="pt-3 flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>{metrics?.total_suppliers ?? 0}  {t('proveedores en sede')}</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              )}

              {hasModule('returns') && (
                <button
                  type="button"
                  onClick={() => goTo('devoluciones')}
                  className="group text-left floating-card p-4 flex flex-col justify-between min-h-[120px] cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('Devoluciones')}</h3>
                      <Undo2 size={15} className="text-rose-400 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                       {t('Reversa parcial o total de ventas con retorno automático al inventario y trazabilidad.')} </p>
                  </div>
                  <div className="pt-3 flex items-center justify-between text-xs font-medium text-slate-500">
                    <span>{t('Control de retornos')}</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              )}

              {hasModule('online_payments') && (
                <button
                  type="button"
                  onClick={() => goTo('pagos-online')}
                  className="group text-left floating-card p-4 flex flex-col justify-between min-h-[120px] cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('Pagos Online y Links QR')}</h3>
                      <CreditCard size={15} className="text-sky-500 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                       {t('Cobra por Wompi (PSE, Nequi, Bre-B), Mercado Pago o Stripe con registro automático de ventas.')} </p>
                  </div>
                  <div className="pt-3 flex items-center justify-between text-xs font-medium text-sky-500">
                    <span>{t('Pasarela omnicanal')}</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              )}

              {hasModule('electronic_invoicing') && (
                <button
                  type="button"
                  onClick={() => goTo('facturacion-dian')}
                  className="group text-left floating-card p-4 flex flex-col justify-between min-h-[120px] cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('Facturación DIAN / Factus')}</h3>
                      <FileText size={15} className="text-emerald-500 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                       {t('Emisión electrónica UBL 2.1 directa (.p12) o vía Factus API con CUFE, XML y notas crédito.')} </p>
                  </div>
                  <div className="pt-3 flex items-center justify-between text-xs font-medium text-emerald-500">
                    <span>{t('Emisión fiscal')}</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              )}

              {hasModule('geo_maps') && (
                <button
                  type="button"
                  onClick={() => goTo('mapa-sedes')}
                  className="group text-left floating-card p-4 flex flex-col justify-between min-h-[120px] cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('Mapa de Sedes')}</h3>
                      <MapPin size={15} className="text-teal-500 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                       {t('Ubica tus sedes en OpenStreetMap y encuentra stock disponible ordenado por distancia real.')} </p>
                  </div>
                  <div className="pt-3 flex items-center justify-between text-xs font-medium text-teal-500">
                    <span>{t('Georreferenciación')}</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              )}

              <button
                type="button"
                onClick={() => goTo('configuracion')}
                className="group text-left floating-card p-4 flex flex-col justify-between min-h-[120px] cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('Configuración y Parametrización')}</h3>
                    <Settings size={15} style={{ color: primaryColor }} className="shrink-0" />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                     {t('Impuestos, tickets, consecutivos, encargados, permisos, marca visual y reglas del negocio.')} </p>
                </div>
                <div className="pt-3 flex items-center justify-between text-xs font-medium" style={{ color: primaryColor }}>
                  <span>{t('Personalizar mi sistema')}</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => goTo('mi-plan')}
                className="group text-left floating-card p-4 flex flex-col justify-between min-h-[120px] cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('Mi Plan y Apariencia')}</h3>
                    <Sliders size={15} className="text-violet-400 shrink-0" />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                     {t('Consulta los módulos contratados, paleta de colores, tipografía y accesibilidad de tu cuenta.')} </p>
                </div>
                <div className="pt-3 flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>{t('Ver plan activo')}</span>
                  <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            </div>
          </section>
        </div>

        {/* Columna lateral derecha de resúmenes vivos (4 cols — estilo SuperAdmin) */}
        <aside className="xl:col-span-4 space-y-4">
          {/* Tarjeta 1: Resumen financiero del mes */}
          {showKpis && (
          <div className="floating-card p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                <TrendingUp size={15} className="text-emerald-500" />  {t('Resumen de')} {currentBusiness?.name}
              </div>
              <button
                type="button"
                onClick={() => goTo('analitica')}
                className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                 {t('Ver Analítica BI')} </button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t('Ventas del mes')}</span>
                <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                  {formatMoney(metrics?.total_sales ?? 0, opSettings)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t('Gastos del mes')}</span>
                <span className="font-mono-num font-semibold text-amber-500">
                  {formatMoney(metrics?.total_expenses ?? 0, opSettings)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t('Balance neto')}</span>
                <span className="font-mono-num font-bold text-emerald-500">
                  {formatMoney(metrics?.profit_after_expenses ?? 0, opSettings)}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t('Valor comercial inventario')}</span>
                <span className="font-mono-num font-bold text-sky-500">
                  {formatMoney(metrics?.inventory_value ?? 0, opSettings)}
                </span>
              </div>
              {!hideCosts && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t('Costo invertido')}</span>
                <span className="font-mono-num text-slate-700 dark:text-slate-300">
                  {formatMoney(metrics?.inventory_cost ?? 0, opSettings)}
                </span>
              </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">{t('Cuentas por pagar')}</span>
                <span className="font-mono-num text-rose-400">
                  {formatMoney(metrics?.total_payables ?? 0, opSettings)}
                </span>
              </div>
            </div>
          </div>
          )}

          {/* Tarjeta 2: Stock crítico */}
          {showLowStock && (
          <div className="floating-card p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                <AlertTriangle size={15} className="text-rose-500" />  {t('Stock crítico (')}{lowStock.length})
              </div>
              <button
                type="button"
                onClick={() => goTo('inventario', 'stock=low')}
                className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                 {t('Ver inventario')} </button>
            </div>
            {lowStock.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">{t('Todo tu inventario está por encima del mínimo.')}</p>
            ) : (
              <div className="space-y-2">
                {lowStock.slice(0, 5).map((item: any, idx: number) => (
                  <div
                    key={item.id || idx}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/[0.06] text-xs"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {item.name}
                    </span>
                    <span className="font-mono-num font-bold text-amber-500 shrink-0">
                      {item.stock ?? item.current_stock ?? 0} UN
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
          )}

          {/* Tarjeta 3: Actividad reciente */}
          {showRecentSales && (
          <div className="floating-card p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                <Activity size={15} className="text-sky-500" />  {t('Actividad reciente')} </div>
              <button
                type="button"
                onClick={() => goTo('punto-de-venta', 'tab=history')}
                className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
              >
                 {t('Ver todo')} </button>
            </div>
            {recentActivity.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">{t('Sin movimientos recientes en esta sede.')}</p>
            ) : (
              <div className="space-y-2.5">
                {recentActivity.slice(0, 5).map((ev: any, idx: number) => (
                  <div key={ev.id || idx} className="flex items-start justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-medium text-slate-800 dark:text-slate-200 truncate">
                        {ev.description || ev.title || ev.type || t('Movimiento')}
                      </p>
                      <p className="text-[10.5px] text-slate-500">{ev.date || ev.created_at || ''}</p>
                    </div>
                    {ev.amount != null && (
                      <span className="font-mono-num font-semibold text-emerald-500 shrink-0">
                        {formatMoney(ev.amount, opSettings)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          )}
        </aside>
      </div>
    </div>
  );
}
