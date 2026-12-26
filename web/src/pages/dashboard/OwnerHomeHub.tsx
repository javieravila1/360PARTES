import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CreditCard,
  FileText,
  MapPin,
  Package,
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
} from 'lucide-react';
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
          <div className="space-y-1">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{t('Inicio')}</div>
            <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white">
              {t('Hola, {{v0}}', { v0: userFullName })}</h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {currentBusiness?.name || t('Sede activa')} · {brandName} · {formattedNow}
            </p>
          </div>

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
