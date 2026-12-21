import { useEffect, useMemo, useState } from 'react';
import {
  Crown,
  Globe,
  Plus,
  Trash2,
  CheckCircle2,
  MapPin,
  CreditCard,
  FileText,
  Save,
  Crosshair,
  Building2,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  Copy,
  Pencil,
  Server,
  HardDrive,
  CalendarClock,
  Sparkles,
  Wallet,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../../api/client';
import type { TenantBillingInfo } from '../../store/authStore';
import BranchMapPicker, { type MapMarkerItem } from '../../components/BranchMapPicker';
import ElectronicInvoicingPage from '../fiscal/ElectronicInvoicingPage';

interface SuperAdminPlanOwnerItem {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  tenant_config?: {
    branding?: { brand_name?: string };
    enabled_modules?: Record<string, boolean>;
    billing?: TenantBillingInfo;
  };
}

const ADDON_MODULE_LABELS: Array<{ key: string; label: string }> = [
  { key: 'electronic_invoicing', label: 'DIAN/Factus' },
  { key: 'online_payments', label: 'Pagos Online' },
  { key: 'accounting_bridge', label: 'Puente Contable' },
  { key: 'geo_maps', label: 'Mapa de Sedes' },
  { key: 'ai_copilot', label: 'Copiloto IA' },
];

interface OpsHealthData {
  health?: {
    checked_at?: string;
    healthy?: boolean;
    api_http_code?: string;
    db_status?: string;
    disk_used_percent?: number;
    memory_used_percent?: number;
    uptime_seconds?: number;
    alert?: string;
  } | null;
  backup?: {
    ok?: boolean;
    last_backup_at?: string;
    latest_file?: string;
    latest_size_bytes?: number;
    retention_days?: number;
    retained_count?: number;
    offsite_synced?: boolean;
    restore_verified?: boolean;
    restore_verified_at?: string;
    restore_verified_stats?: {
      tables?: number;
      users?: number;
      businesses?: number;
      products?: number;
      sales?: number;
    };
  } | null;
  health_endpoint?: string;
}

interface ErrorLogItem {
  id: string;
  source: string;
  method?: string | null;
  path?: string | null;
  status_code: number;
  error_type?: string | null;
  message: string;
  user_email?: string | null;
  is_resolved: boolean;
  created_at?: string | null;
}

function formatUptime(seconds?: number): string {
  if (!seconds || seconds <= 0) return 'Servicio en línea';
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  if (days > 0) return `Uptime: ${days}d ${hours}h`;
  return `Uptime: ${hours}h`;
}

interface PlatformBillingSettings {
  saas_wompi_url: string;
  saas_bre_b_key: string;
  saas_whatsapp: string;
  saas_bank_instructions: string;
  saas_wompi_events_secret?: string;
  has_wompi_events_secret?: boolean;
  wompi_events_secret_masked?: string | null;
  wompi_webhook_url?: string;
}

interface SaasBillingEventItem {
  id: string;
  owner_id?: string | null;
  owner_name?: string | null;
  owner_email?: string | null;
  provider: string;
  external_tx_id?: string | null;
  reference?: string | null;
  payer_email?: string | null;
  scope: string;
  days_added: number;
  amount_cop: number;
  status: string;
  new_expires_at?: string | null;
  notes?: string | null;
  created_at?: string | null;
}

function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function toDateInputValue(iso?: string | null): string {
  if (!iso) return '';
  try {
    return new Date(iso).toISOString().slice(0, 10);
  } catch {
    return '';
  }
}

export function SuperAdminPlansPanel({
  owners,
  onRefresh,
}: {
  owners: SuperAdminPlanOwnerItem[];
  onRefresh?: () => Promise<void> | void;
}) {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [opsHealth, setOpsHealth] = useState<OpsHealthData | null>(null);
  const [loadingOps, setLoadingOps] = useState(false);

  const [billingSettings, setBillingSettings] = useState<PlatformBillingSettings>({
    saas_wompi_url: '',
    saas_bre_b_key: '',
    saas_whatsapp: '573103690094',
    saas_bank_instructions: '',
    saas_wompi_events_secret: '',
    has_wompi_events_secret: false,
    wompi_events_secret_masked: null,
    wompi_webhook_url: 'https://360partes.cloud/api/v1/billing/webhooks/wompi',
  });
  const [savingBillingSettings, setSavingBillingSettings] = useState(false);
  const [testingWompi, setTestingWompi] = useState(false);
  const [billingEvents, setBillingEvents] = useState<SaasBillingEventItem[]>([]);
  const [errorLogs, setErrorLogs] = useState<ErrorLogItem[]>([]);
  const [unresolvedErrors, setUnresolvedErrors] = useState(0);

  const [editingOwnerId, setEditingOwnerId] = useState<string | null>(null);
  const [ownerForm, setOwnerForm] = useState({
    billing_model: 'SAAS_SUBSCRIPTION',
    billing_cycle: 'MONTHLY',
    plan_status: 'active',
    plan_expires_at: '',
    plan_grace_days: 5,
    plan_monthly_price: 0,
    addons_status: 'inactive',
    addons_expires_at: '',
    addons_monthly_price: 0,
    billing_payment_url: '',
    billing_notes: '',
  });
  const [savingOwnerBilling, setSavingOwnerBilling] = useState(false);
  const [renewingKey, setRenewingKey] = useState<string | null>(null);

  const [form, setForm] = useState({
    code: '',
    name: '',
    description: '',
    monthly_price: 99000,
    currency: 'COP',
    max_businesses: 3,
    max_staff: 10,
    ai_monthly_limit: 500,
    payment_url: '',
  });
  const [assignOwnerId, setAssignOwnerId] = useState('');

  const loadOps = async () => {
    setLoadingOps(true);
    try {
      const { data } = await apiClient.get<OpsHealthData>('/superadmin/ops-health');
      setOpsHealth(data);
    } catch {
      // Silencioso si aún no existe el archivo de cron
    } finally {
      setLoadingOps(false);
    }
  };

  const load = async () => {
    setLoading(true);
    try {
      const [plansRes, billingCfgRes, eventsRes, errorsRes] = await Promise.all([
        apiClient.get('/settings/plans'),
        apiClient.get('/superadmin/billing-settings').catch(() => ({ data: null })),
        apiClient.get('/superadmin/billing-events?limit=20').catch(() => ({ data: { items: [] } })),
        apiClient.get('/superadmin/error-logs?limit=20').catch(() => ({ data: { items: [], unresolved_count: 0 } })),
      ]);
      setPlans(plansRes.data || []);
      if (billingCfgRes.data) {
        setBillingSettings((prev) => ({
          ...prev,
          ...billingCfgRes.data,
          saas_wompi_events_secret: '',
        }));
      }
      setBillingEvents(eventsRes.data?.items || []);
      setErrorLogs(errorsRes.data?.items || []);
      setUnresolvedErrors(errorsRes.data?.unresolved_count || 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    loadOps();
  }, []);

  const saveBillingSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingBillingSettings(true);
    try {
      const payload: Record<string, string> = {
        saas_wompi_url: billingSettings.saas_wompi_url,
        saas_bre_b_key: billingSettings.saas_bre_b_key,
        saas_whatsapp: billingSettings.saas_whatsapp,
        saas_bank_instructions: billingSettings.saas_bank_instructions,
      };
      if (billingSettings.saas_wompi_events_secret?.trim()) {
        payload.saas_wompi_events_secret = billingSettings.saas_wompi_events_secret.trim();
      }
      const { data } = await apiClient.put('/superadmin/billing-settings', payload);
      setBillingSettings((prev) => ({
        ...prev,
        ...data,
        has_wompi_events_secret: data?.has_wompi_events_secret ?? prev.has_wompi_events_secret,
        wompi_events_secret_masked: data?.wompi_events_secret_masked ?? prev.wompi_events_secret_masked,
        saas_wompi_events_secret: '',
      }));
      toast.success('Canales de cobro y Webhook Wompi actualizados.');
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'No se pudieron guardar los canales de cobro.');
    } finally {
      setSavingBillingSettings(false);
    }
  };

  const openOwnerBillingEditor = (owner: SuperAdminPlanOwnerItem) => {
    const b = owner.tenant_config?.billing;
    setEditingOwnerId(owner.id);
    setOwnerForm({
      billing_model: b?.billing_model || 'SAAS_SUBSCRIPTION',
      billing_cycle: b?.billing_cycle || 'MONTHLY',
      plan_status: b?.core_status || 'active',
      plan_expires_at: toDateInputValue(b?.core_expires_at),
      plan_grace_days: b?.plan_grace_days ?? 5,
      plan_monthly_price: b?.plan_monthly_price ?? 0,
      addons_status: b?.addons_status || 'inactive',
      addons_expires_at: toDateInputValue(b?.addons_expires_at),
      addons_monthly_price: b?.addons_monthly_price ?? 0,
      billing_payment_url: b?.payment_url || '',
      billing_notes: b?.billing_notes || '',
    });
  };

  const saveOwnerBilling = async (ownerId: string) => {
    setSavingOwnerBilling(true);
    try {
      await apiClient.put(`/superadmin/owners/${ownerId}/billing`, {
        ...ownerForm,
        plan_expires_at: ownerForm.plan_expires_at
          ? `${ownerForm.plan_expires_at}T23:59:59Z`
          : null,
        addons_expires_at: ownerForm.addons_expires_at
          ? `${ownerForm.addons_expires_at}T23:59:59Z`
          : null,
        billing_payment_url: ownerForm.billing_payment_url.trim() || null,
        billing_notes: ownerForm.billing_notes.trim() || null,
      });
      toast.success('Modelo de licencia y cobro actualizado.');
      setEditingOwnerId(null);
      await onRefresh?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Error actualizando la licencia del dueño.');
    } finally {
      setSavingOwnerBilling(false);
    }
  };

  const quickRenewOwner = async (ownerId: string, scope: 'CORE' | 'ADDONS', days: number) => {
    const key = `${ownerId}-${scope}-${days}`;
    setRenewingKey(key);
    try {
      await apiClient.post(`/superadmin/owners/${ownerId}/renew`, { scope, days });
      toast.success(
        scope === 'ADDONS'
          ? `Add-ons renovados +${days} días.`
          : `Suscripción renovada +${days} días.`
      );
      await onRefresh?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'No se pudo aplicar la renovación.');
    } finally {
      setRenewingKey(null);
    }
  };

  const createPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/settings/plans', {
        ...form,
        code: form.code.trim().toUpperCase(),
        enabled_modules: {
          dashboard: true,
          pos: true,
          inventory: true,
          availability: true,
          purchases_expenses: true,
          customers: true,
          suppliers: true,
          returns: true,
          online_payments: true,
          electronic_invoicing: true,
          accounting_bridge: true,
          geo_maps: true,
          ai_copilot: form.ai_monthly_limit > 0,
        },
        is_active: true,
      });
      toast.success(`Plan SaaS "${form.name}" creado.`);
      setForm({
        code: '',
        name: '',
        description: '',
        monthly_price: 99000,
        currency: 'COP',
        max_businesses: 3,
        max_staff: 10,
        ai_monthly_limit: 500,
        payment_url: '',
      });
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Error creando plan.');
    }
  };

  const assignPlan = async (planId: string) => {
    if (!assignOwnerId) {
      toast.warning('Selecciona primero un dueño en el selector superior.');
      return;
    }
    try {
      await apiClient.post(`/settings/plans/${planId}/assign/${assignOwnerId}`, {
        months: 1,
        grace_days: 5,
        status: 'active',
      });
      toast.success('Plan asignado al dueño correctamente.');
      await onRefresh?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Error asignando plan.');
    }
  };

  const watchdogHealthy = opsHealth?.health?.healthy ?? true;
  const monitorUrl = opsHealth?.health_endpoint || 'https://360partes.cloud/api/v1/health';

  return (
    <div className="space-y-6 text-xs">
      {/* 1. MONITOR VPS, BACKUPS NOCTURNOS Y UPTIME */}
      <div className="floating-container p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Server className="w-4 h-4 text-sky-500" /> Salud del Servidor VPS & Backups Automáticos
            </h2>
            <p className="text-slate-500 mt-0.5">
              Respaldo nocturno PostgreSQL (02:30 AM COT, retención 30 días) y watchdog automático cada 5 min.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                watchdogHealthy
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                  : 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${watchdogHealthy ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'}`}
              />
              {watchdogHealthy ? 'VPS Operativo' : 'Alerta Detectada'}
            </span>
            <button
              type="button"
              onClick={loadOps}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingOps ? 'animate-spin' : ''}`} /> Actualizar
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.03] p-3.5">
            <div className="text-[10.5px] uppercase tracking-wider text-slate-500 flex items-center justify-between">
              <span>Último Backup PostgreSQL</span>
              <HardDrive className="w-3.5 h-3.5 text-sky-500" />
            </div>
            <div className="text-sm font-bold text-slate-900 dark:text-white mt-1 truncate">
              {opsHealth?.backup?.ok ? 'Completado OK' : opsHealth?.backup ? 'Revisar backup' : 'Sin datos aún'}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 truncate" title={opsHealth?.backup?.latest_file}>
              {opsHealth?.backup?.latest_file
                ? `${formatBytes(opsHealth.backup.latest_size_bytes)} · ${opsHealth.backup.retained_count ?? 1} copias (${opsHealth.backup.retention_days ?? 30}d)`
                : 'Cron 02:30 AM COT activo'}
            </div>
            {opsHealth?.backup?.restore_verified && (
              <div className="text-[10.5px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                ✓ Restore R2 verificado ({opsHealth.backup.restore_verified_stats?.tables ?? 0} tablas)
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.03] p-3.5">
            <div className="text-[10.5px] uppercase tracking-wider text-slate-500">API & Base de Datos</div>
            <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              HTTP {opsHealth?.health?.api_http_code || '200'} · DB {opsHealth?.health?.db_status || 'healthy'}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5 truncate">
              {formatUptime(opsHealth?.health?.uptime_seconds)}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.03] p-3.5">
            <div className="text-[10.5px] uppercase tracking-wider text-slate-500">Recursos VPS</div>
            <div className="text-sm font-bold text-slate-900 dark:text-white mt-1 font-mono-num">
              Disco {opsHealth?.health?.disk_used_percent ?? 0}% · RAM {opsHealth?.health?.memory_used_percent ?? 0}%
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Off-site R2: {opsHealth?.backup?.offsite_synced ? 'sincronizado' : 'opcional (local activo)'}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.03] p-3.5">
            <div className="text-[10.5px] uppercase tracking-wider text-slate-500">URL UptimeRobot (Gratis)</div>
            <div className="flex items-center gap-1.5 mt-1.5">
              <code className="text-[10.5px] px-2 py-1 rounded bg-slate-200/70 dark:bg-slate-900 text-sky-600 dark:text-sky-300 truncate flex-1">
                {monitorUrl}
              </code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(monitorUrl);
                  toast.success('URL de monitoreo copiada.');
                }}
                className="p-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white cursor-pointer shrink-0"
                title="Copiar URL para UptimeRobot"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. GESTIÓN DE LICENCIAS Y SUSCRIPCIONES POR DUEÑO (PERPETUO VS SAAS) */}
      <div className="floating-container p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-indigo-500" /> Licencias y Suscripciones por Dueño
            </h2>
            <p className="text-slate-500 mt-0.5">
              Controla quién tiene <strong>Licencia Base Perpetua (Fundador + Add-ons)</strong> y quién opera bajo{' '}
              <strong>Suscripción SaaS Completa</strong>.
            </p>
          </div>
          <a
            href="/terminos"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-sky-600 dark:text-sky-400"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Ver Términos B2B (/terminos)
          </a>
        </div>

        <div className="space-y-3">
          {owners.map((owner) => {
            const b = owner.tenant_config?.billing;
            const isLifetime = b?.billing_model === 'LIFETIME_CORE';
            const isEditing = editingOwnerId === owner.id;
            const brandLabel = owner.tenant_config?.branding?.brand_name || `${owner.first_name} ${owner.last_name}`;
            const enabledMods = owner.tenant_config?.enabled_modules || {};
            const activeAddonLabels = ADDON_MODULE_LABELS.filter((m) => Boolean(enabledMods[m.key])).map((m) => m.label);
            const hasAddons = activeAddonLabels.length > 0;

            return (
              <div
                key={owner.id}
                className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/60 dark:bg-white/[0.025] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{brandLabel}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                          isLifetime
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                            : 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30'
                        }`}
                      >
                        {isLifetime ? 'LICENCIA BASE PERPETUA + ADD-ONS' : 'SUSCRIPCIÓN SAAS COMPLETA'}
                      </span>
                      {b?.core_locked && (
                        <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-rose-500/15 text-rose-600">
                          BLOQUEADO POR MORA
                        </span>
                      )}
                      {!isLifetime && b?.core_status === 'grace' && (
                        <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-500/15 text-amber-600">
                          EN PERÍODO DE GRACIA ({b?.core_grace_days_left}d)
                        </span>
                      )}
                      {isLifetime && b?.addons_status === 'grace' && (
                        <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-500/15 text-amber-600">
                          ADD-ONS EN GRACIA ({b?.addons_grace_days_left}d)
                        </span>
                      )}
                      {isLifetime && b?.addons_locked && (
                        <span className="px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-amber-500/15 text-amber-600">
                          ADD-ONS PAUSADOS
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {owner.first_name} {owner.last_name} · <span className="font-mono">{owner.email}</span>
                      {isLifetime ? (
                        <>
                          {' '}
                          · Base: <strong className="text-emerald-600 dark:text-emerald-400">Sin vencimiento</strong>
                          {' '}
                          · Add-ons:{' '}
                          {hasAddons ? (
                            <>
                              <strong>{activeAddonLabels.join(', ')}</strong>
                              {b?.addons_expires_at
                                ? ` · vence ${new Date(b.addons_expires_at).toLocaleDateString('es-CO')}`
                                : ''}
                              {b?.addons_monthly_price
                                ? ` ($${Number(b.addons_monthly_price).toLocaleString('es-CO')}/mes)`
                                : ''}
                            </>
                          ) : (
                            <span className="text-slate-400">Ninguno habilitado (solo base)</span>
                          )}
                        </>
                      ) : (
                        <>
                          {' '}
                          · Plan:{' '}
                          <strong>
                            {b?.core_expires_at
                              ? new Date(b.core_expires_at).toLocaleDateString('es-CO')
                              : 'Sin fecha de vencimiento'}
                          </strong>
                          {b?.core_days_remaining !== null && b?.core_days_remaining !== undefined
                            ? ` (${b.core_days_remaining} días)`
                            : ''}
                          {b?.plan_monthly_price
                            ? ` · $${Number(b.plan_monthly_price).toLocaleString('es-CO')}/mes`
                            : ''}
                        </>
                      )}
                    </div>
                    {b?.billing_notes && (
                      <div className="text-[11px] text-slate-400 italic">{b.billing_notes}</div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {!isLifetime && (
                      <>
                        <button
                          type="button"
                          disabled={renewingKey !== null}
                          onClick={() => quickRenewOwner(owner.id, 'CORE', 30)}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer disabled:opacity-60"
                        >
                          {renewingKey === `${owner.id}-CORE-30` ? '...' : '+30d Plan'}
                        </button>
                        <button
                          type="button"
                          disabled={renewingKey !== null}
                          onClick={() => quickRenewOwner(owner.id, 'CORE', 365)}
                          className="px-2.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold cursor-pointer disabled:opacity-60"
                        >
                          {renewingKey === `${owner.id}-CORE-365` ? '...' : '+1 año'}
                        </button>
                      </>
                    )}
                    {isLifetime && hasAddons && (
                      <button
                        type="button"
                        disabled={renewingKey !== null}
                        onClick={() => quickRenewOwner(owner.id, 'ADDONS', 30)}
                        className="px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-60"
                      >
                        <Sparkles className="w-3 h-3" />
                        {renewingKey === `${owner.id}-ADDONS-30` ? '...' : '+30d Add-ons'}
                      </button>
                    )}
                    {isLifetime && !hasAddons && (
                      <span
                        title="Activa primero un módulo Add-on en Dueños y Tenants para renovar suscripción adicional"
                        className="px-2.5 py-1.5 rounded-xl bg-slate-200/70 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400 font-medium"
                      >
                        Solo módulos base
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => (isEditing ? setEditingOwnerId(null) : openOwnerBillingEditor(owner))}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" /> {isEditing ? 'Cerrar' : 'Configurar'}
                    </button>
                  </div>
                </div>

                {isEditing && (
                  <div className="pt-3 border-t border-slate-200/80 dark:border-white/[0.08] grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-500 block mb-1">Modelo de Licencia</label>
                      <select
                        value={ownerForm.billing_model}
                        onChange={(e) => setOwnerForm({ ...ownerForm, billing_model: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      >
                        <option value="SAAS_SUBSCRIPTION">Suscripción SaaS Completa (Clientes nuevos)</option>
                        <option value="LIFETIME_CORE">Licencia Base Perpetua + Add-ons (Fundador)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-500 block mb-1">
                        {ownerForm.billing_model === 'LIFETIME_CORE'
                          ? 'Estado de Add-ons'
                          : 'Estado de Suscripción'}
                      </label>
                      <select
                        value={
                          ownerForm.billing_model === 'LIFETIME_CORE'
                            ? ownerForm.addons_status
                            : ownerForm.plan_status
                        }
                        onChange={(e) =>
                          ownerForm.billing_model === 'LIFETIME_CORE'
                            ? setOwnerForm({ ...ownerForm, addons_status: e.target.value })
                            : setOwnerForm({ ...ownerForm, plan_status: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      >
                        <option value="active">Activa</option>
                        <option value="trial">Prueba (Trial)</option>
                        <option value="inactive">Inactiva</option>
                        <option value="past_due">Vencida / En mora</option>
                        <option value="suspended">Suspendida</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-500 block mb-1">Días de gracia antes de bloqueo</label>
                      <input
                        type="number"
                        min={0}
                        max={60}
                        value={ownerForm.plan_grace_days}
                        onChange={(e) => setOwnerForm({ ...ownerForm, plan_grace_days: Number(e.target.value) })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>

                    {ownerForm.billing_model === 'SAAS_SUBSCRIPTION' ? (
                      <>
                        <div>
                          <label className="text-[11px] text-slate-500 block mb-1">Vencimiento Plan SaaS</label>
                          <input
                            type="date"
                            value={ownerForm.plan_expires_at}
                            onChange={(e) => setOwnerForm({ ...ownerForm, plan_expires_at: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-500 block mb-1">Canon mensual Plan (COP)</label>
                          <input
                            type="number"
                            min={0}
                            value={ownerForm.plan_monthly_price}
                            onChange={(e) => setOwnerForm({ ...ownerForm, plan_monthly_price: Number(e.target.value) })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <label className="text-[11px] text-slate-500 block mb-1">Vencimiento Add-ons (DIAN/Pagos/IA)</label>
                          <input
                            type="date"
                            value={ownerForm.addons_expires_at}
                            onChange={(e) => setOwnerForm({ ...ownerForm, addons_expires_at: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] text-slate-500 block mb-1">Canon mensual Add-ons (COP)</label>
                          <input
                            type="number"
                            min={0}
                            value={ownerForm.addons_monthly_price}
                            onChange={(e) => setOwnerForm({ ...ownerForm, addons_monthly_price: Number(e.target.value) })}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                          />
                        </div>
                      </>
                    )}

                    <div>
                      <label className="text-[11px] text-slate-500 block mb-1">Link de pago personalizado (opcional)</label>
                      <input
                        placeholder="https://checkout.wompi.co/l/..."
                        value={ownerForm.billing_payment_url}
                        onChange={(e) => setOwnerForm({ ...ownerForm, billing_payment_url: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-[11px] text-slate-500 block mb-1">Notas contractuales / acuerdo</label>
                      <input
                        placeholder="Ej. Pago único $1.500.000 base · Add-ons $89.000/mes"
                        value={ownerForm.billing_notes}
                        onChange={(e) => setOwnerForm({ ...ownerForm, billing_notes: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>

                    <div className="flex items-end justify-end">
                      <button
                        type="button"
                        disabled={savingOwnerBilling}
                        onClick={() => saveOwnerBilling(owner.id)}
                        className="w-full py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                      >
                        <Save className="w-3.5 h-3.5" />
                        {savingOwnerBilling ? 'Guardando...' : 'Guardar Licencia'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. CANALES DE COBRO SAAS DE 360PARTES */}
      <form onSubmit={saveBillingSettings} className="floating-container p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-500" /> Canales de Cobro SaaS (Modal de Renovación)
            </h2>
            <p className="text-slate-500 mt-0.5">
              Estos datos aparecen automáticamente cuando un cliente hace clic en &quot;Renovar ahora&quot;.
            </p>
          </div>
          <button
            type="submit"
            disabled={savingBillingSettings}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" /> {savingBillingSettings ? 'Guardando...' : 'Guardar Canales'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="text-[11px] text-slate-500 block mb-1">Link de Pago Wompi / Suscripción</label>
            <input
              autoComplete="off"
              name="saas_wompi_url_field"
              placeholder="https://checkout.wompi.co/l/..."
              value={billingSettings.saas_wompi_url}
              onChange={(e) => setBillingSettings({ ...billingSettings, saas_wompi_url: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="text-[11px] text-slate-500 block mb-1">Llave Bre-B / Nequi</label>
            <input
              autoComplete="off"
              name="saas_bre_b_key_field"
              placeholder="@360partes o 3103690094"
              value={billingSettings.saas_bre_b_key}
              onChange={(e) => setBillingSettings({ ...billingSettings, saas_bre_b_key: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="text-[11px] text-slate-500 block mb-1">WhatsApp Comprobantes (con 57)</label>
            <input
              autoComplete="off"
              name="saas_whatsapp_field"
              placeholder="573103690094"
              value={billingSettings.saas_whatsapp}
              onChange={(e) => setBillingSettings({ ...billingSettings, saas_whatsapp: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
        </div>
        <div>
          <label className="text-[11px] text-slate-500 block mb-1">Instrucciones bancarias adicionales (opcional)</label>
          <input
            placeholder="Ej. Cuenta de Ahorros Bancolombia #... a nombre de ..."
            value={billingSettings.saas_bank_instructions}
            onChange={(e) => setBillingSettings({ ...billingSettings, saas_bank_instructions: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
        </div>

        {/* WEBHOOK AUTOMÁTICO WOMPI */}
        <div className="pt-3 mt-1 border-t border-slate-200/80 dark:border-white/[0.08] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-sky-500" />
              <span className="font-bold text-slate-900 dark:text-white">
                Renovación Automática con Webhook de Wompi
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  billingSettings.has_wompi_events_secret
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                    : 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                }`}
              >
                {billingSettings.has_wompi_events_secret
                  ? `ACTIVO (${billingSettings.wompi_events_secret_masked || 'cifrado'})`
                  : 'PENDIENTE DE SECRETO'}
              </span>
            </div>
            {billingSettings.has_wompi_events_secret && (
              <button
                type="button"
                disabled={testingWompi}
                onClick={async () => {
                  setTestingWompi(true);
                  try {
                    const { data } = await apiClient.post('/superadmin/test-wompi-webhook');
                    toast.success(data?.message || 'Firma SHA-256 verificada correctamente.');
                  } catch (err: any) {
                    toast.error(err?.response?.data?.detail || 'Error probando firma Wompi.');
                  } finally {
                    setTestingWompi(false);
                  }
                }}
                className="px-3 py-1 rounded-xl border border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-300 font-semibold text-[11px] cursor-pointer disabled:opacity-50"
              >
                {testingWompi ? 'Verificando...' : 'Probar Firma SHA-256'}
              </button>
            )}
          </div>
          <p className="text-[11px] text-slate-500">
            En tu panel de Wompi (Desarrolladores → Eventos), pega la URL del webhook y copia aquí el{' '}
            <strong>Secreto de Eventos</strong>. Cuando un cliente pague usando su correo registrado, su suscripción se renovará automáticamente al instante.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-slate-500 block mb-1">URL de Eventos (pegar en Wompi)</label>
              <div className="flex items-center gap-1.5">
                <code className="text-[11px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sky-600 dark:text-sky-300 truncate flex-1">
                  {billingSettings.wompi_webhook_url || 'https://360partes.cloud/api/v1/billing/webhooks/wompi'}
                </code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(
                      billingSettings.wompi_webhook_url || 'https://360partes.cloud/api/v1/billing/webhooks/wompi'
                    );
                    toast.success('URL de Webhook Wompi copiada.');
                  }}
                  className="px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" /> Copiar
                </button>
              </div>
            </div>
            <div>
              <label className="text-[11px] text-slate-500 block mb-1">
                Secreto de Eventos Wompi {billingSettings.has_wompi_events_secret ? '(dejar vacío para conservar actual)' : ''}
              </label>
              <input
                type="password"
                autoComplete="new-password"
                name="saas_wompi_events_secret_field"
                placeholder={
                  billingSettings.has_wompi_events_secret
                    ? '•••••••••••• (ya configurado)'
                    : 'prod_events_...'
                }
                value={billingSettings.saas_wompi_events_secret || ''}
                onChange={(e) =>
                  setBillingSettings({ ...billingSettings, saas_wompi_events_secret: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
              />
            </div>
          </div>
        </div>
      </form>

      {/* 3B. HISTORIAL DE PAGOS Y RENOVACIONES SAAS */}
      <div className="floating-container p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-sky-500" /> Historial de Pagos y Renovaciones SaaS ({billingEvents.length})
            </h2>
            <p className="text-slate-500 mt-0.5">
              Auditoría en vivo de renovaciones automáticas por Webhook de Wompi y renovaciones manuales.
            </p>
          </div>
          <button
            type="button"
            onClick={load}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Actualizar
          </button>
        </div>

        {billingEvents.length === 0 ? (
          <div className="text-slate-500 text-center py-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
            Aún no se registran renovaciones SaaS ni pagos automáticos de Wompi.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11.5px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase text-[10px]">
                  <th className="py-2 pr-3">Fecha</th>
                  <th className="py-2 pr-3">Origen</th>
                  <th className="py-2 pr-3">Dueño / Correo</th>
                  <th className="py-2 pr-3">Alcance</th>
                  <th className="py-2 pr-3">Monto</th>
                  <th className="py-2 pr-3">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
                {billingEvents.map((ev) => (
                  <tr key={ev.id}>
                    <td className="py-2 pr-3 font-mono text-slate-500 whitespace-nowrap">
                      {ev.created_at ? new Date(ev.created_at).toLocaleString('es-CO') : '—'}
                    </td>
                    <td className="py-2 pr-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          ev.provider === 'WOMPI'
                            ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
                            : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {ev.provider}
                      </span>
                    </td>
                    <td className="py-2 pr-3">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {ev.owner_name || 'Sin asignar'}
                      </div>
                      <div className="text-[10.5px] text-slate-500 font-mono">{ev.owner_email || ev.payer_email || '—'}</div>
                    </td>
                    <td className="py-2 pr-3">
                      <span className="font-semibold">{ev.scope}</span> · +{ev.days_added}d
                    </td>
                    <td className="py-2 pr-3 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      ${Number(ev.amount_cop || 0).toLocaleString('es-CO')}
                    </td>
                    <td className="py-2 pr-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          ev.status === 'APPLIED'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                            : 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                        }`}
                      >
                        {ev.status === 'APPLIED' ? 'APLICADO' : 'REVISAR'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 3C. MONITOR DE ERRORES EN PRODUCCIÓN (500s & CRASHES UI) */}
      <div className="floating-container p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className={`w-4 h-4 ${unresolvedErrors > 0 ? 'text-rose-500' : 'text-emerald-500'}`} />
              Monitor de Errores en Producción (500s & Crashes UI)
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  unresolvedErrors > 0
                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                    : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                }`}
              >
                {unresolvedErrors > 0 ? `${unresolvedErrors} pendientes` : '0 errores abiertos'}
              </span>
            </h2>
            <p className="text-slate-500 mt-0.5">
              Captura automática de excepciones no controladas en backend y React ErrorBoundary.
            </p>
          </div>
          <button
            type="button"
            onClick={load}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Actualizar
          </button>
        </div>

        {errorLogs.length === 0 ? (
          <div className="text-emerald-600 dark:text-emerald-400 text-center py-4 rounded-xl border border-dashed border-emerald-500/30 bg-emerald-500/[0.03]">
            ✓ Sin errores 500 ni crashes de interfaz registrados.
          </div>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {errorLogs.map((er) => (
              <div
                key={er.id}
                className={`rounded-xl border p-3 flex flex-wrap items-center justify-between gap-2 ${
                  er.is_resolved
                    ? 'border-slate-200/60 dark:border-slate-800 opacity-60'
                    : 'border-rose-500/30 bg-rose-500/[0.04]'
                }`}
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-300">
                      {er.source}
                    </span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {er.method} {er.path}
                    </span>
                    <span className="text-[10.5px] text-slate-500">
                      {er.created_at ? new Date(er.created_at).toLocaleString('es-CO') : ''}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                    <strong>{er.error_type}:</strong> {er.message}
                  </div>
                </div>
                {!er.is_resolved && (
                  <button
                    type="button"
                    onClick={async () => {
                      await apiClient.post(`/superadmin/error-logs/${er.id}/resolve`);
                      toast.success('Incidente marcado como resuelto.');
                      load();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] cursor-pointer shrink-0"
                  >
                    Marcar resuelto
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. PLANES SAAS REUTILIZABLES */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Crown className="w-5 h-5 text-amber-500" /> Planes SaaS Reutilizables
          </h2>
          <p className="text-slate-500">
            Define planes (Starter, Pro, Enterprise) y asígnalos en 1 clic a cualquier dueño nuevo.
          </p>
        </div>
        <select
          value={assignOwnerId}
          onChange={(e) => setAssignOwnerId(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
        >
          <option value="">-- Dueño destino para asignar plan --</option>
          {owners.map((o) => (
            <option key={o.id} value={o.id}>
              {o.first_name} {o.last_name} ({o.email})
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <form onSubmit={createPlan} className="floating-container p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Nuevo Plan SaaS</h3>
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              placeholder="Código (ej. PRO)"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
            />
            <input
              required
              placeholder="Nombre (ej. Plan Pro)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
          <input
            placeholder="Descripción breve"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
          <input
            placeholder="Link Wompi específico del plan (opcional)"
            value={form.payment_url}
            onChange={(e) => setForm({ ...form, payment_url: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-slate-500">Precio mensual</label>
              <input
                type="number"
                value={form.monthly_price}
                onChange={(e) => setForm({ ...form, monthly_price: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">Moneda</label>
              <input
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">Máx. Sedes</label>
              <input
                type="number"
                value={form.max_businesses}
                onChange={(e) => setForm({ ...form, max_businesses: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-500">Máx. Encargados</label>
              <input
                type="number"
                value={form.max_staff}
                onChange={(e) => setForm({ ...form, max_staff: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Crear Plan
          </button>
        </form>

        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {loading ? (
            <div className="p-6 text-slate-500">Cargando planes...</div>
          ) : plans.length === 0 ? (
            <div className="floating-container p-8 text-center text-slate-500 sm:col-span-2">
              Aún no has creado planes SaaS reutilizables.
            </div>
          ) : (
            plans.map((p) => (
              <div key={p.id} className="floating-container p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 font-bold">
                      {p.code}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiClient.delete(`/settings/plans/${p.id}`);
                        load();
                      }}
                      className="text-rose-500 p-1 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white mt-2">{p.name}</h4>
                  <p className="text-slate-500 mt-0.5">{p.description}</p>
                  <p className="text-xl font-black text-sky-600 mt-2">
                    ${Number(p.monthly_price || 0).toLocaleString()}{' '}
                    <span className="text-xs font-normal">{p.currency}/mes</span>
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Hasta {p.max_businesses ?? '∞'} sedes · {p.max_staff ?? '∞'} encargados ·{' '}
                    {p.ai_monthly_limit ?? '∞'} consultas IA
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => assignPlan(p.id)}
                  className="w-full py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Asignar al Dueño Seleccionado
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function SuperAdminGeoPanel() {
  const [countries, setCountries] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [branches, setBranches] = useState<any[]>([]);
  const [selectedIso, setSelectedIso] = useState('CO');
  const [ownerFilter, setOwnerFilter] = useState('');
  const [editingBranch, setEditingBranch] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({
    country_iso2: 'CO',
    city_dane_code: '11001',
    city: '',
    formatted_address: '',
    latitude: null as number | null,
    longitude: null as number | null,
    coverage_radius_km: 15,
  });
  const [savingLoc, setSavingLoc] = useState(false);

  const loadGeoAll = async () => {
    const [cRes, bRes] = await Promise.all([
      apiClient.get('/geo/countries').catch(() => ({ data: [] })),
      apiClient.get('/geo/businesses-map').catch(() => ({ data: [] })),
    ]);
    setCountries(cRes.data || []);
    setBranches(bRes.data || []);
  };

  useEffect(() => {
    loadGeoAll();
  }, []);

  useEffect(() => {
    apiClient
      .get(`/geo/cities?country_iso2=${selectedIso}`)
      .then((r) => setCities(r.data || []))
      .catch(() => {});
  }, [selectedIso]);

  const ownerNames = useMemo(() => {
    const set = new Set<string>();
    branches.forEach((b) => {
      if (b.owner_name) set.add(b.owner_name);
    });
    return Array.from(set).sort();
  }, [branches]);

  const filteredBranches = useMemo(
    () =>
      branches.filter((b) => {
        if (ownerFilter && b.owner_name !== ownerFilter) return false;
        return true;
      }),
    [branches, ownerFilter]
  );

  const markers: MapMarkerItem[] = useMemo(
    () =>
      filteredBranches
        .filter((b) => b.latitude != null && b.longitude != null)
        .map((b) => ({
          id: b.id,
          name: `${b.name} (${b.owner_name})`,
          lat: Number(b.latitude),
          lng: Number(b.longitude),
          subtitle: b.address || b.city || b.country_iso2,
          badge: `${b.products_count ?? 0} productos · ${Number(b.total_stock ?? 0).toLocaleString()} unid.`,
        })),
    [filteredBranches]
  );

  const geolocatedCount = filteredBranches.filter((b) => b.latitude != null && b.longitude != null).length;

  const startEditBranch = (b: any) => {
    setEditingBranch(b);
    setEditForm({
      country_iso2: b.country_iso2 || 'CO',
      city_dane_code: b.city_dane_code || '11001',
      city: b.city || '',
      formatted_address: b.address || '',
      latitude: b.latitude != null ? Number(b.latitude) : null,
      longitude: b.longitude != null ? Number(b.longitude) : null,
      coverage_radius_km: Number(b.coverage_radius_km || 15),
    });
  };

  const saveBranchLocation = async () => {
    if (!editingBranch) return;
    setSavingLoc(true);
    try {
      await apiClient.put(`/geo/businesses/${editingBranch.id}/location`, editForm);
      toast.success(`Ubicación de "${editingBranch.name}" guardada y publicada en el mapa global.`);
      setEditingBranch(null);
      await loadGeoAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'No se pudo guardar la ubicación.');
    } finally {
      setSavingLoc(false);
    }
  };

  return (
    <div className="space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-teal-500" /> Mapa Global de Todas las Sedes y Países
          </h2>
          <p className="text-slate-500">
            Visualiza en tiempo real todas las sedes de todos los dueños en OpenStreetMap y asigna coordenadas GPS directamente.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={ownerFilter}
            onChange={(e) => setOwnerFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option value="">Todos los dueños ({branches.length} sedes)</option>
            {ownerNames.map((name) => (
              <option key={name} value={name}>
                Dueño: {name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={loadGeoAll}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Refrescar mapa"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* MAPA GLOBAL DE TODAS LAS SEDES + SELECTOR/EDITOR DE SEDE */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 floating-container p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300 font-bold">
                {geolocatedCount} / {filteredBranches.length} sedes en el mapa
              </span>
              {editingBranch && (
                <span className="px-2.5 py-1 rounded-full bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300 font-semibold">
                  Editando: {editingBranch.name} (haz clic en el mapa para fijar pin)
                </span>
              )}
            </div>
            {editingBranch && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingBranch(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={savingLoc}
                  onClick={saveBranchLocation}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1"
                >
                  <Save className="w-3.5 h-3.5" /> {savingLoc ? 'Guardando...' : 'Guardar GPS'}
                </button>
              </div>
            )}
          </div>

          <BranchMapPicker
            interactive={Boolean(editingBranch)}
            markers={markers}
            latitude={editingBranch ? editForm.latitude : markers[0]?.lat ?? 4.711}
            longitude={editingBranch ? editForm.longitude : markers[0]?.lng ?? -74.0721}
            height="430px"
            onSelectLocation={(lat, lng, addr) => {
              if (!editingBranch) return;
              setEditForm((prev) => ({
                ...prev,
                latitude: lat,
                longitude: lng,
                formatted_address: addr || prev.formatted_address,
              }));
            }}
          />

          {editingBranch && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Ciudad DANE (ubica rápido)</label>
                <select
                  value={editForm.city_dane_code}
                  onChange={(e) => {
                    const ct = cities.find((x) => x.code === e.target.value);
                    setEditForm((prev) => ({
                      ...prev,
                      city_dane_code: e.target.value,
                      city: ct?.name || prev.city,
                      latitude: ct?.latitude ?? prev.latitude,
                      longitude: ct?.longitude ?? prev.longitude,
                    }));
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  {cities.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name} ({c.code})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 mb-1">Dirección</label>
                <input
                  value={editForm.formatted_address}
                  onChange={(e) => setEditForm({ ...editForm, formatted_address: e.target.value })}
                  placeholder="Dirección de la sede"
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Latitud</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={editForm.latitude ?? ''}
                    onChange={(e) =>
                      setEditForm({ ...editForm, latitude: e.target.value ? Number(e.target.value) : null })
                    }
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Longitud</label>
                  <input
                    type="number"
                    step="0.000001"
                    value={editForm.longitude ?? ''}
                    onChange={(e) =>
                      setEditForm({ ...editForm, longitude: e.target.value ? Number(e.target.value) : null })
                    }
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* LISTADO DE TODAS LAS SEDES DE TODOS LOS NEGOCIOS */}
        <div className="xl:col-span-4 floating-container p-4 flex flex-col max-h-[540px]">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-sky-500" /> Todas las Sedes ({filteredBranches.length})
            </h3>
            <span className="text-[11px] text-slate-500">Clic para ubicar</span>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 mt-1">
            {filteredBranches.map((b) => {
              const hasGeo = b.latitude != null && b.longitude != null;
              const isSelected = editingBranch?.id === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => startEditBranch(b)}
                  className={`w-full text-left py-2.5 px-2 rounded-lg transition flex items-start justify-between gap-2 ${
                    isSelected
                      ? 'bg-sky-50 dark:bg-sky-900/30 ring-1 ring-sky-500'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 dark:text-white truncate">{b.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      Dueño: {b.owner_name} · {b.products_count ?? 0} ítems
                    </div>
                    {b.address && (
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">{b.address}</div>
                    )}
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      hasGeo
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                    }`}
                  >
                    <Crosshair className="w-3 h-3" /> {hasGeo ? 'En mapa' : 'Ubicar'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* CENTRALIZACIÓN DE PAÍSES Y MUNICIPIOS DANE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 floating-container overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-[10px] uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2.5 text-left">País</th>
                <th className="px-3 py-2.5 text-left">Moneda</th>
                <th className="px-3 py-2.5 text-left">Zona Horaria</th>
                <th className="px-3 py-2.5 text-left">Impuesto</th>
                <th className="px-3 py-2.5 text-left">Ente Fiscal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {countries.map((c) => (
                <tr
                  key={c.iso2}
                  onClick={() => setSelectedIso(c.iso2)}
                  className={`cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                    selectedIso === c.iso2 ? 'bg-teal-50/50 dark:bg-teal-900/20' : ''
                  }`}
                >
                  <td className="px-3 py-2.5 font-semibold">
                    {c.name} ({c.iso2})
                  </td>
                  <td className="px-3 py-2.5 font-mono">
                    {c.default_currency} ({c.currency_symbol})
                  </td>
                  <td className="px-3 py-2.5 text-slate-500">{c.default_timezone}</td>
                  <td className="px-3 py-2.5">
                    {c.default_tax_name} {c.default_tax_rate}%
                  </td>
                  <td className="px-3 py-2.5 font-mono font-bold text-teal-600">{c.fiscal_authority || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="floating-container p-4 space-y-2.5">
          <h4 className="font-bold text-sm flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-teal-500" /> Ciudades / Municipios ({selectedIso}) · {cities.length}
          </h4>
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {cities.length === 0 ? (
              <p className="text-slate-500 py-6 text-center">Sin municipios sembrados para {selectedIso}.</p>
            ) : (
              cities.map((ct) => (
                <div key={ct.code} className="py-2 flex items-center justify-between">
                  <div>
                    <div className="font-semibold">{ct.name}</div>
                    <div className="text-[10px] text-slate-500">{ct.region_name}</div>
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">DANE {ct.code}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function SuperAdminPaymentsPanel() {
  const [data, setData] = useState<{
    owners: Array<{
      id: string;
      name: string;
      email: string;
      brand_name: string;
      businesses: Array<{ id: string; name: string }>;
    }>;
    gateways: any[];
    links: any[];
    transactions: any[];
  }>({
    owners: [],
    gateways: [],
    links: [],
    transactions: [],
  });
  const [loading, setLoading] = useState(true);
  const [ownerFilter, setOwnerFilter] = useState<string>('ALL');
  const [saving, setSaving] = useState(false);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [lastWebhookTested, setLastWebhookTested] = useState<{ id: string; url: string; msg: string } | null>(null);

  const [form, setForm] = useState({
    owner_id: '',
    business_id: '',
    provider: 'WOMPI',
    display_name: 'Wompi Principal',
    environment: 'SANDBOX',
    public_key: '',
    secret_key: '',
    integrity_secret: '',
    webhook_secret: '',
    bre_b_key: '',
    instructions: '',
    is_default: true,
    is_active: true,
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/superadmin/payments-overview');
      const payload = res.data || { owners: [], gateways: [], links: [], transactions: [] };
      const owners = payload.owners || [];
      setData({
        owners,
        gateways: payload.gateways || [],
        links: payload.links || [],
        transactions: payload.transactions || [],
      });
      setForm((prev) => ({
        ...prev,
        owner_id: prev.owner_id || (owners[0]?.id ?? ''),
      }));
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'No se pudo cargar el panel de pagos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const selectedOwnerObj = useMemo(
    () => data.owners.find((o) => o.id === form.owner_id) || null,
    [data.owners, form.owner_id],
  );

  const filteredGateways = useMemo(() => {
    if (ownerFilter === 'ALL') return data.gateways;
    return data.gateways.filter((g) => g.owner_id === ownerFilter);
  }, [data.gateways, ownerFilter]);

  const resetForm = (targetOwnerId?: string) => {
    setEditingId(null);
    setForm({
      owner_id: targetOwnerId || (ownerFilter !== 'ALL' ? ownerFilter : data.owners[0]?.id || ''),
      business_id: '',
      provider: 'WOMPI',
      display_name: 'Wompi Principal',
      environment: 'SANDBOX',
      public_key: '',
      secret_key: '',
      integrity_secret: '',
      webhook_secret: '',
      bre_b_key: '',
      instructions: '',
      is_default: true,
      is_active: true,
    });
  };

  const startEdit = (gw: any) => {
    setEditingId(gw.id);
    setForm({
      owner_id: gw.owner_id || '',
      business_id: gw.business_id || '',
      provider: gw.provider || 'WOMPI',
      display_name: gw.display_name || '',
      environment: gw.environment || 'SANDBOX',
      public_key: gw.public_key || '',
      secret_key: '',
      integrity_secret: '',
      webhook_secret: '',
      bre_b_key: gw.extra_config?.bre_b_key || '',
      instructions: gw.extra_config?.instructions || '',
      is_default: Boolean(gw.is_default),
      is_active: Boolean(gw.is_active),
    });
  };

  const saveGateway = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.owner_id) {
      toast.warning('Selecciona el dueño para asociar esta pasarela.');
      return;
    }
    setSaving(true);
    try {
      const enabledMethods =
        form.provider === 'WOMPI'
          ? ['CARD', 'PSE', 'NEQUI', 'BANCOLOMBIA_QR', 'BRE_B']
          : form.provider === 'MANUAL_QR'
            ? ['QR', 'BRE_B', 'NEQUI', 'TRANSFER']
            : ['CARD', 'PSE'];

      const payload: Record<string, any> = {
        owner_id: form.owner_id,
        business_id: form.business_id || null,
        provider: form.provider,
        display_name: form.display_name.trim() || `${form.provider} Principal`,
        environment: form.environment,
        public_key: form.public_key.trim() || null,
        secret_key: form.secret_key.trim() || undefined,
        integrity_secret: form.integrity_secret.trim() || undefined,
        webhook_secret: form.webhook_secret.trim() || undefined,
        enabled_methods: enabledMethods,
        extra_config:
          form.provider === 'MANUAL_QR'
            ? {
                bre_b_key: form.bre_b_key.trim(),
                instructions: form.instructions.trim(),
              }
            : {},
        is_default: form.is_default,
        is_active: form.is_active,
      };

      if (editingId) {
        await apiClient.put(`/payments/gateways/${editingId}`, payload);
        toast.success('Pasarela actualizada con cifrado Fernet.');
      } else {
        await apiClient.post('/payments/gateways', payload);
        toast.success('Pasarela configurada y activada para el dueño.');
      }
      resetForm(form.owner_id);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'No se pudo guardar la pasarela.');
    } finally {
      setSaving(false);
    }
  };

  const testGateway = async (gw: any) => {
    setTestingId(gw.id);
    try {
      const { data: res } = await apiClient.post(`/payments/gateways/${gw.id}/test`);
      const warn = res.warnings?.length ? ` · Avisos: ${res.warnings.join(', ')}` : '';
      toast.success(`${res.message}${warn}`);
      if (res.webhook_url) {
        setLastWebhookTested({ id: gw.id, url: res.webhook_url, msg: res.message });
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Error al probar conexión con la pasarela.');
    } finally {
      setTestingId(null);
    }
  };

  const deleteGateway = async (gw: any) => {
    if (!window.confirm(`¿Eliminar la pasarela "${gw.display_name}" de ${gw.owner_name}?`)) return;
    try {
      await apiClient.delete(`/payments/gateways/${gw.id}`);
      toast.success('Pasarela eliminada.');
      if (editingId === gw.id) resetForm();
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'No se pudo eliminar la pasarela.');
    }
  };

  const copyWebhook = (relativeOrFull: string) => {
    const full = relativeOrFull.startsWith('http')
      ? relativeOrFull
      : `${window.location.origin}${relativeOrFull}`;
    navigator.clipboard?.writeText(full);
    toast.success(`Webhook copiado: ${full}`);
  };

  return (
    <div className="space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-sky-500" /> Centro Asistido de Pasarelas Omnicanales (SuperAdmin)
          </h2>
          <p className="text-slate-500">
            Configura o prueba las credenciales propias de Wompi, Mercado Pago, Stripe o QR Bre-B de cada dueño (el dinero cae directo a la cuenta del dueño, quien también puede editarlas).
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Actualizar
        </button>
      </div>

      {loading ? (
        <div className="floating-container p-8 text-center text-slate-500">Cargando monitoreo de pagos...</div>
      ) : (
        <div className="space-y-5">
          {/* Configurador asistido + Pasarelas conectadas */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Formulario crear / editar pasarela para cualquier dueño */}
            <form onSubmit={saveGateway} className="xl:col-span-5 floating-container p-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-sky-500" />
                  {editingId ? 'Editar Pasarela de Pago' : 'Configurar Pasarela para un Dueño'}
                </h3>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => resetForm()}
                    className="text-[11px] font-semibold text-sky-600 hover:underline cursor-pointer"
                  >
                    + Nueva
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 mb-1">Dueño / Empresa</label>
                  <select
                    value={form.owner_id}
                    disabled={Boolean(editingId)}
                    onChange={(e) =>
                      setForm({ ...form, owner_id: e.target.value, business_id: '' })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium"
                  >
                    {data.owners.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name} ({o.businesses.length} sedes)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Alcance (Sedes)</label>
                  <select
                    value={form.business_id}
                    onChange={(e) => setForm({ ...form, business_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    <option value="">Todas las sedes del dueño</option>
                    {(selectedOwnerObj?.businesses || []).map((b) => (
                      <option key={b.id} value={b.id}>
                        Solo sede: {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 mb-1">Proveedor</label>
                  <select
                    value={form.provider}
                    disabled={Boolean(editingId)}
                    onChange={(e) => {
                      const p = e.target.value;
                      const label =
                        p === 'WOMPI'
                          ? 'Wompi Principal'
                          : p === 'MERCADOPAGO'
                            ? 'Mercado Pago'
                            : p === 'STRIPE'
                              ? 'Stripe Internacional'
                              : 'QR Directo / Bre-B';
                      setForm({ ...form, provider: p, display_name: label });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
                  >
                    <option value="WOMPI">Wompi (PSE · Nequi · QR · Bre-B)</option>
                    <option value="MERCADOPAGO">Mercado Pago Colombia</option>
                    <option value="STRIPE">Stripe (Tarjetas globales)</option>
                    <option value="MANUAL_QR">QR Manual / Llave Bre-B</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Ambiente</label>
                  <select
                    value={form.environment}
                    onChange={(e) => setForm({ ...form, environment: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    <option value="SANDBOX">Sandbox / Pruebas</option>
                    <option value="PRODUCTION">Producción Real</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Nombre visible</label>
                <input
                  required
                  value={form.display_name}
                  onChange={(e) => setForm({ ...form, display_name: e.target.value })}
                  placeholder="Ej. Wompi Principal"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>

              {form.provider === 'MANUAL_QR' ? (
                <div className="space-y-2.5 p-3.5 rounded-2xl bg-sky-50/40 dark:bg-sky-950/20 border border-sky-200/70 dark:border-sky-800/40">
                  <div>
                    <label className="block text-slate-500 mb-1">Llave Bre-B / Nequi / Cuenta</label>
                    <input
                      value={form.bre_b_key}
                      onChange={(e) => setForm({ ...form, bre_b_key: e.target.value })}
                      placeholder="Ej. @tunegocio o 3103690094"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Instrucciones para el cliente</label>
                    <textarea
                      rows={2}
                      value={form.instructions}
                      onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                      placeholder="Escanea el QR o transfiere a la llave Bre-B y envía comprobante..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5 p-3.5 rounded-2xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200/80 dark:border-slate-800">
                  <div className="text-[11px] font-semibold text-slate-500">
                    Credenciales de la cuenta {form.provider} del dueño {editingId ? '(deja en blanco si no deseas cambiar un secreto)' : ''}
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">
                      {form.provider === 'STRIPE' ? 'Publishable Key (pk_...)' : 'Llave Pública (pub_...)'}
                    </label>
                    <input
                      value={form.public_key}
                      onChange={(e) => setForm({ ...form, public_key: e.target.value })}
                      placeholder={form.provider === 'WOMPI' ? 'pub_test_... / pub_prod_...' : 'Public Key'}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-[11px]"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">
                      {form.provider === 'MERCADOPAGO'
                        ? 'Access Token Privado'
                        : form.provider === 'STRIPE'
                          ? 'Secret Key (sk_...)'
                          : 'Llave Privada (prv_...)'}
                    </label>
                    <input
                      type="password"
                      value={form.secret_key}
                      onChange={(e) => setForm({ ...form, secret_key: e.target.value })}
                      placeholder="Cifrada con Fernet en servidor"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  {form.provider === 'WOMPI' && (
                    <div>
                      <label className="block text-slate-500 mb-1">Secreto de Integridad (Wompi)</label>
                      <input
                        type="password"
                        value={form.integrity_secret}
                        onChange={(e) => setForm({ ...form, integrity_secret: e.target.value })}
                        placeholder="test_integrity_... / prod_integrity_..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>
                  )}
                  <div>
                    <label className="block text-slate-500 mb-1">Secreto de Eventos / Webhook</label>
                    <input
                      type="password"
                      value={form.webhook_secret}
                      onChange={(e) => setForm({ ...form, webhook_secret: e.target.value })}
                      placeholder={form.provider === 'WOMPI' ? 'test_events_... / prod_events_...' : 'Webhook Secret'}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_default}
                    onChange={(e) => setForm({ ...form, is_default: e.target.checked })}
                  />
                  Predeterminada
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  />
                  Activa
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                {saving
                  ? 'Guardando...'
                  : editingId
                    ? 'Guardar Cambios de Pasarela'
                    : 'Guardar y Activar Pasarela'}
              </button>
            </form>

            {/* Listado de pasarelas conectadas con filtro por dueño, prueba en vivo y copia de Webhook */}
            <div className="xl:col-span-7 space-y-4">
              <div className="floating-container p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Pasarelas Conectadas ({filteredGateways.length})
                  </h3>
                  <select
                    value={ownerFilter}
                    onChange={(e) => setOwnerFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  >
                    <option value="ALL">Todos los dueños ({data.gateways.length})</option>
                    {data.owners.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                </div>

                {lastWebhookTested && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-emerald-700 dark:text-emerald-300">
                        ✓ {lastWebhookTested.msg}
                      </div>
                      <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300 truncate">
                        Webhook: {lastWebhookTested.url}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyWebhook(lastWebhookTested.url)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" /> Copiar Webhook
                    </button>
                  </div>
                )}

                {filteredGateways.length === 0 ? (
                  <p className="text-slate-500 py-8 text-center">
                    No hay pasarelas configuradas para este filtro. Crea una desde el formulario de la izquierda.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {filteredGateways.map((g) => (
                      <div
                        key={g.id}
                        className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white flex flex-wrap items-center gap-1.5">
                              <span>{g.display_name}</span>
                              <span className="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300 font-bold text-[10px]">
                                {g.provider} · {g.environment}
                              </span>
                              {g.is_default && (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                                  PREDETERMINADA
                                </span>
                              )}
                              {!g.is_active && (
                                <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 font-bold text-[10px]">
                                  INACTIVA
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              Dueño: <strong>{g.owner_name}</strong> · Alcance: {g.business_name}
                            </div>
                            <div className="text-[10.5px] text-slate-500 mt-0.5">
                              {g.provider === 'MANUAL_QR'
                                ? `Llave Bre-B / Nequi: ${g.extra_config?.bre_b_key || 'Sin especificar'}`
                                : `Pública: ${g.public_key ? '✓' : '—'} · Privada: ${g.has_secret_key ? '✓' : '—'} · Integridad: ${g.has_integrity_secret ? '✓' : '—'} · Webhook: ${g.has_webhook_secret ? '✓' : '—'}`}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              disabled={testingId === g.id}
                              onClick={() => testGateway(g)}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              {testingId === g.id ? 'Probando...' : 'Probar'}
                            </button>
                            {g.provider !== 'MANUAL_QR' && g.webhook_url && (
                              <button
                                type="button"
                                onClick={() => copyWebhook(g.webhook_url)}
                                className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                                title="Copiar URL oficial de Webhook para pegarla en Wompi/MP/Stripe"
                              >
                                <Copy className="w-3 h-3" /> Webhook
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => startEdit(g)}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sky-500 cursor-pointer"
                              title="Editar pasarela"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteGateway(g)}
                              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-500 cursor-pointer"
                              title="Eliminar pasarela"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="floating-container p-4 space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Links de Pago Recientes ({data.links.length})
                </h3>
                {data.links.length === 0 ? (
                  <p className="text-slate-500 py-5 text-center">Aún no se han generado links de pago en la plataforma.</p>
                ) : (
                  <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {data.links.map((lk) => (
                      <div key={lk.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-mono font-bold">
                            {lk.code} · {lk.title}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {lk.business_name} ({lk.provider})
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">
                            ${Number(lk.total).toLocaleString()} {lk.currency}
                          </div>
                          <span className="text-[10px] font-bold text-emerald-600">{lk.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function SuperAdminFiscalPanel() {
  const [data, setData] = useState<{
    owners: any[];
    businesses: any[];
    configs: any[];
    documents: any[];
  }>({
    owners: [],
    businesses: [],
    configs: [],
    documents: [],
  });
  const [loading, setLoading] = useState(true);
  const [ownerFilter, setOwnerFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [selectedBizId, setSelectedBizId] = useState<string>('');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/superadmin/fiscal-overview');
      const payload = res.data || { owners: [], businesses: [], configs: [], documents: [] };
      const businesses = payload.businesses || [];
      setData({
        owners: payload.owners || [],
        businesses,
        configs: payload.configs || [],
        documents: payload.documents || [],
      });
      if (!selectedBizId && businesses.length > 0) {
        setSelectedBizId(businesses[0].id);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'No se pudieron cargar las sedes fiscales.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filteredBusinesses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.businesses.filter((b) => {
      if (ownerFilter !== 'ALL' && b.owner_id !== ownerFilter) return false;
      if (!q) return true;
      return (
        (b.name || '').toLowerCase().includes(q) ||
        (b.owner_name || '').toLowerCase().includes(q) ||
        (b.owner_email || '').toLowerCase().includes(q) ||
        (b.owner_brand || '').toLowerCase().includes(q) ||
        (b.nit || '').toLowerCase().includes(q)
      );
    });
  }, [data.businesses, ownerFilter, search]);

  // Mantener una sede activa dentro del filtro de dueño actual
  useEffect(() => {
    if (filteredBusinesses.length > 0 && !filteredBusinesses.some((b) => b.id === selectedBizId)) {
      setSelectedBizId(filteredBusinesses[0].id);
    }
  }, [filteredBusinesses, selectedBizId]);

  const selectedBiz = useMemo(
    () =>
      filteredBusinesses.find((b) => b.id === selectedBizId) ||
      data.businesses.find((b) => b.id === selectedBizId) ||
      null,
    [filteredBusinesses, data.businesses, selectedBizId],
  );

  const visibleIds = useMemo(() => filteredBusinesses.map((b) => b.id), [filteredBusinesses]);
  const allVisibleChecked =
    visibleIds.length > 0 && visibleIds.every((id) => checkedIds.includes(id));

  const toggleSelectAllVisible = () => {
    if (allVisibleChecked) {
      setCheckedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
    } else {
      setCheckedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
      if (filteredBusinesses.length > 0 && !selectedBizId) {
        setSelectedBizId(filteredBusinesses[0].id);
      }
    }
  };

  const toggleChecked = (bizId: string) => {
    setCheckedIds((prev) =>
      prev.includes(bizId) ? prev.filter((id) => id !== bizId) : [...prev, bizId],
    );
  };

  const checkedBusinessNames = useMemo(
    () => data.businesses.filter((b) => checkedIds.includes(b.id)).map((b) => b.name),
    [data.businesses, checkedIds],
  );

  const configuredCount = useMemo(
    () => filteredBusinesses.filter((b) => b.configured && b.is_active).length,
    [filteredBusinesses],
  );

  return (
    <div className="space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-500" /> Centro de Parametrización DIAN / Factus (SuperAdmin)
          </h2>
          <p className="text-slate-500">
            Filtra por dueño, selecciona una o todas sus sedes y configura Factus API (OAuth2) o DIAN Directo (.p12) en bloque o individualmente.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Actualizar
        </button>
      </div>

      {loading ? (
        <div className="floating-container p-8 text-center text-slate-500">Cargando sedes y estado fiscal...</div>
      ) : (
        <div className="space-y-5">
          {/* Selector por dueño + selección múltiple de sedes */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div className="xl:col-span-4 floating-container p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-sky-500" />
                  Sedes ({configuredCount}/{filteredBusinesses.length} activas)
                </h3>
                {checkedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCheckedIds([])}
                    className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    Limpiar ({checkedIds.length})
                  </button>
                )}
              </div>

              {/* Filtro por Dueño */}
              <div className="space-y-1">
                <label className="block text-[11px] font-semibold text-slate-500">
                  Filtrar por Dueño / Empresa
                </label>
                <select
                  value={ownerFilter}
                  onChange={(e) => {
                    setOwnerFilter(e.target.value);
                    setCheckedIds([]);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium"
                >
                  <option value="ALL">
                    Todos los dueños ({data.businesses.length} sedes)
                  </option>
                  {data.owners.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                      {o.brand_name && o.brand_name !== o.name ? ` · ${o.brand_name}` : ''} (
                      {o.businesses_count} {o.businesses_count === 1 ? 'sede' : 'sedes'})
                    </option>
                  ))}
                </select>
              </div>

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar sede, dueño o NIT..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />

              {/* Barra Seleccionar todas */}
              {filteredBusinesses.length > 0 && (
                <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08]">
                  <label className="flex items-center gap-2 cursor-pointer select-none font-semibold text-slate-700 dark:text-slate-200">
                    <input
                      type="checkbox"
                      checked={allVisibleChecked}
                      onChange={toggleSelectAllVisible}
                    />
                    <span>
                      Seleccionar todas ({filteredBusinesses.length})
                    </span>
                  </label>
                  <span className="text-[10.5px] text-slate-500">
                    {checkedIds.length > 0 ? `${checkedIds.length} marcadas` : 'Individual'}
                  </span>
                </div>
              )}

              <div className="max-h-[520px] overflow-y-auto space-y-2 pr-1">
                {filteredBusinesses.length === 0 ? (
                  <p className="text-slate-500 py-6 text-center">No se encontraron sedes.</p>
                ) : (
                  filteredBusinesses.map((b) => {
                    const isSelected = b.id === selectedBizId;
                    const isChecked = checkedIds.includes(b.id);
                    return (
                      <div
                        key={b.id}
                        className={`p-3 rounded-xl border transition flex items-start gap-2.5 ${
                          isChecked
                            ? 'border-sky-500 bg-sky-50/50 dark:bg-sky-950/25'
                            : isSelected
                              ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30 shadow-sm'
                              : 'border-slate-200 dark:border-slate-700 hover:border-sky-400 dark:hover:border-sky-600'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleChecked(b.id)}
                          aria-label={`Seleccionar ${b.name}`}
                          className="mt-0.5 shrink-0"
                        />
                        <button
                          type="button"
                          onClick={() => setSelectedBizId(b.id)}
                          className="flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-900 dark:text-white truncate">
                              {b.name}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                                b.configured && b.is_active
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              {b.configured ? `${b.provider_mode} · ${b.environment}` : 'SIN CONFIGURAR'}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-1 truncate">
                            Dueño: {b.owner_name}
                            {b.owner_brand && b.owner_brand !== b.owner_name ? ` (${b.owner_brand})` : ''}
                            {b.nit ? ` · NIT ${b.nit}${b.dv ? `-${b.dv}` : ''}` : ''}
                          </div>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Consola completa de configuración DIAN / Factus (individual o masiva) */}
            <div className="xl:col-span-8">
              {selectedBiz ? (
                <ElectronicInvoicingPage
                  key={selectedBiz.id}
                  managedBusinessId={selectedBiz.id}
                  managedBusinessName={selectedBiz.name}
                  bulkBusinessIds={checkedIds.length > 1 ? checkedIds : undefined}
                  bulkBusinessNames={checkedIds.length > 1 ? checkedBusinessNames : undefined}
                  onClearBulk={() => setCheckedIds([])}
                  defaultTab="config"
                  onConfigChanged={load}
                />
              ) : (
                <div className="floating-container p-10 text-center text-slate-500">
                  Selecciona una o varias sedes a la izquierda para parametrizar su conexión Factus API o DIAN Directo.
                </div>
              )}
            </div>
          </div>

          {/* Monitor Global de Documentos Emitidos en toda la plataforma */}
          <div className="floating-container p-4 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Monitor Global de Documentos Electrónicos Emitidos ({data.documents.length})
            </h3>
            {data.documents.length === 0 ? (
              <p className="text-slate-500 py-5 text-center">Aún no se han emitido facturas electrónicas en ninguna sede.</p>
            ) : (
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {data.documents.map((d) => (
                  <div key={d.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-mono font-bold">
                        {d.full_number} ({d.doc_type})
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {d.business_name} · {d.provider_mode}
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                      {d.status === 'ACCEPTED' ? (
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <AlertTriangle className="w-3 h-3" />
                      )}
                      {d.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
