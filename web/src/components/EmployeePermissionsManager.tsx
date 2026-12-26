import { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  Users,
  Sparkles,
  Check,
  Lock,
  Save,
  Plus,
  Trash2,
  Layers,
  KeyRound,
  UserCheck,
  RefreshCw,
  Clock,
  EyeOff,
  Percent,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../api/client';
import type { EmployeeOperationalRules } from '../store/authStore';
import { useTranslation } from 'react-i18next';

interface DelegableModule {
  key: string;
  label: string;
  category: string;
  description: string;
}

interface DelegableResource {
  resource: string;
  label: string;
  actions: { key: string; label: string }[];
}

interface StaffPreset {
  key: string;
  label: string;
  description: string;
  enabled_modules: Record<string, boolean>;
  permissions_matrix: Record<string, Record<string, boolean>>;
}

interface CustomRoleTemplate {
  id: string;
  name: string;
  description?: string | null;
  enabled_modules: Record<string, boolean>;
  permissions_matrix: Record<string, Record<string, boolean>>;
}

interface StaffMemberSummary {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  is_active: boolean;
  business_names: string[];
  has_all_businesses: boolean;
  enabled_modules: Record<string, boolean>;
  permissions_matrix: Record<string, Record<string, boolean>>;
}

interface EmployeePolicyResponse {
  schema: {
    modules: DelegableModule[];
    permissions: DelegableResource[];
    presets: StaffPreset[];
  };
  policy: {
    default_modules: Record<string, boolean>;
    default_permissions: Record<string, Record<string, boolean>>;
    enforce_ceiling: boolean;
    operational_rules?: EmployeeOperationalRules;
  };
  role_templates: CustomRoleTemplate[];
  staff: StaffMemberSummary[];
}

export default function EmployeePermissionsManager() {
  const { t } = useTranslation();
  const [data, setData] = useState<EmployeePolicyResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // '__POLICY__' = Política Global/Base de Empleados, o UUID de un empleado específico
  const [targetId, setTargetId] = useState<string>('__POLICY__');
  const [modulesMap, setModulesMap] = useState<Record<string, boolean>>({});
  const [permsMap, setPermsMap] = useState<Record<string, Record<string, boolean>>>({});
  const [enforceCeiling, setEnforceCeiling] = useState<boolean>(false);
  const [opRules, setOpRules] = useState<EmployeeOperationalRules>({
    hide_costs_and_margins: false,
    max_discount_pct: 15,
    require_supervisor_pin_cancel: false,
    require_supervisor_pin_discount: false,
    has_supervisor_pin: false,
    work_schedule_enabled: false,
    work_schedule_start: '07:00',
    work_schedule_end: '20:00',
    work_schedule_days: [1, 2, 3, 4, 5, 6],
    work_schedule_timezone: 'America/Bogota',
  });
  const [supervisorPinInput, setSupervisorPinInput] = useState('');
  const [clearSupervisorPin, setClearSupervisorPin] = useState(false);

  // Guardar como plantilla reutilizable del dueño
  const [showNewTemplate, setShowNewTemplate] = useState(false);
  const [newTplName, setNewTplName] = useState('');
  const [newTplDesc, setNewTplDesc] = useState('');
  const [savingTpl, setSavingTpl] = useState(false);

  const normalizeModules = (
    mods: DelegableModule[],
    source?: Record<string, boolean>
  ): Record<string, boolean> => {
    const out: Record<string, boolean> = {};
    for (const m of mods) {
      out[m.key] = Boolean(source?.[m.key]);
    }
    return out;
  };

  const normalizePerms = (
    resources: DelegableResource[],
    source?: Record<string, Record<string, boolean>>
  ): Record<string, Record<string, boolean>> => {
    const out: Record<string, Record<string, boolean>> = {};
    for (const r of resources) {
      out[r.resource] = {};
      for (const a of r.actions) {
        out[r.resource][a.key] = Boolean(source?.[r.resource]?.[a.key]);
      }
    }
    return out;
  };

  const syncEditorFromSelection = (res: EmployeePolicyResponse, selectedId: string) => {
    if (selectedId === '__POLICY__') {
      setModulesMap(normalizeModules(res.schema.modules, res.policy.default_modules));
      setPermsMap(normalizePerms(res.schema.permissions, res.policy.default_permissions));
      setEnforceCeiling(Boolean(res.policy.enforce_ceiling));
      if (res.policy.operational_rules) {
        setOpRules({
          hide_costs_and_margins: Boolean(res.policy.operational_rules.hide_costs_and_margins),
          max_discount_pct: Number(res.policy.operational_rules.max_discount_pct ?? 15),
          require_supervisor_pin_cancel: Boolean(res.policy.operational_rules.require_supervisor_pin_cancel),
          require_supervisor_pin_discount: Boolean(res.policy.operational_rules.require_supervisor_pin_discount),
          has_supervisor_pin: Boolean(res.policy.operational_rules.has_supervisor_pin),
          work_schedule_enabled: Boolean(res.policy.operational_rules.work_schedule_enabled),
          work_schedule_start: res.policy.operational_rules.work_schedule_start || '07:00',
          work_schedule_end: res.policy.operational_rules.work_schedule_end || '20:00',
          work_schedule_days: Array.isArray(res.policy.operational_rules.work_schedule_days)
            ? res.policy.operational_rules.work_schedule_days
            : [1, 2, 3, 4, 5, 6],
          work_schedule_timezone: res.policy.operational_rules.work_schedule_timezone || 'America/Bogota',
        });
      }
      setSupervisorPinInput('');
      setClearSupervisorPin(false);
      return;
    }
    const emp = res.staff.find((s) => s.id === selectedId);
    if (emp) {
      setModulesMap(normalizeModules(res.schema.modules, emp.enabled_modules));
      setPermsMap(normalizePerms(res.schema.permissions, emp.permissions_matrix));
    }
  };

  const loadPolicy = async (preserveTarget = true) => {
    setLoading(true);
    try {
      const res = await apiClient.get<EmployeePolicyResponse>('/staff/employee-policy');
      setData(res.data);
      const nextTarget =
        preserveTarget &&
        (targetId === '__POLICY__' || res.data.staff.some((s) => s.id === targetId))
          ? targetId
          : '__POLICY__';
      setTargetId(nextTarget);
      syncEditorFromSelection(res.data, nextTarget);
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('No se pudieron cargar los permisos de empleados'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPolicy(false);
  }, []);

  const handleSelectTarget = (nextId: string) => {
    setTargetId(nextId);
    if (data) syncEditorFromSelection(data, nextId);
  };

  const toggleModule = (key: string) => {
    setModulesMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleAction = (resource: string, action: string) => {
    setPermsMap((prev) => ({
      ...prev,
      [resource]: {
        ...(prev[resource] || {}),
        [action]: !prev[resource]?.[action],
      },
    }));
  };

  const toggleWholeResource = (res: DelegableResource) => {
    const allEnabled = res.actions.every((a) => Boolean(permsMap[res.resource]?.[a.key]));
    setPermsMap((prev) => ({
      ...prev,
      [res.resource]: Object.fromEntries(res.actions.map((a) => [a.key, !allEnabled])),
    }));
  };

  const applyTemplate = (
    label: string,
    enabledModules: Record<string, boolean>,
    permissionsMatrix: Record<string, Record<string, boolean>>
  ) => {
    if (!data) return;
    setModulesMap(normalizeModules(data.schema.modules, enabledModules));
    setPermsMap(normalizePerms(data.schema.permissions, permissionsMatrix));
    toast.info(t('Plantilla "{{v0}}" cargada. Recuerda guardar los cambios.', { v0: label }));
  };

  const handleSave = async (applyToAllExisting = false) => {
    setSaving(true);
    try {
      if (targetId === '__POLICY__') {
        const res = await apiClient.put('/staff/employee-policy', {
          default_modules: modulesMap,
          default_permissions: permsMap,
          enforce_ceiling: enforceCeiling,
          apply_to_all_existing: applyToAllExisting,
          operational_rules: {
            hide_costs_and_margins: opRules.hide_costs_and_margins,
            max_discount_pct: Number(opRules.max_discount_pct),
            require_supervisor_pin_cancel: opRules.require_supervisor_pin_cancel,
            require_supervisor_pin_discount: opRules.require_supervisor_pin_discount,
            work_schedule_enabled: opRules.work_schedule_enabled,
            work_schedule_start: opRules.work_schedule_start,
            work_schedule_end: opRules.work_schedule_end,
            work_schedule_days: opRules.work_schedule_days,
            work_schedule_timezone: opRules.work_schedule_timezone,
          },
          supervisor_pin: supervisorPinInput.trim() || undefined,
          clear_supervisor_pin: clearSupervisorPin,
        });
        setSupervisorPinInput('');
        setClearSupervisorPin(false);
        toast.success(
          applyToAllExisting
            ? t('Política guardada y aplicada a {{v0}} empleado(s).', { v0: res.data?.applied_count ?? 0 })
            : t('Política de permisos y control operativo guardada correctamente.')
        );
      } else {
        await apiClient.put(`/staff/${targetId}/permissions`, {
          enabled_modules: modulesMap,
          permissions_matrix: permsMap,
        });
        const emp = data?.staff.find((s) => s.id === targetId);
        toast.success(
          t('Permisos actualizados solo para {{v0}}.', { v0: emp ? `${emp.first_name} ${emp.last_name}`.trim() : 'el empleado' })
        );
      }
      await loadPolicy(true);
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('No se pudieron guardar los permisos'));
    } finally {
      setSaving(false);
    }
  };

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newTplName.trim().length < 2) {
      toast.warning(t('Escribe un nombre para la plantilla de rol'));
      return;
    }
    setSavingTpl(true);
    try {
      await apiClient.post('/settings/role-templates', {
        name: newTplName.trim(),
        description: newTplDesc.trim() || null,
        enabled_modules: modulesMap,
        permissions_matrix: permsMap,
      });
      toast.success(t('Plantilla "{{v0}}" guardada', { v0: newTplName.trim() }));
      setNewTplName('');
      setNewTplDesc('');
      setShowNewTemplate(false);
      await loadPolicy(true);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo guardar la plantilla'));
    } finally {
      setSavingTpl(false);
    }
  };

  const handleDeleteTemplate = async (id: string, name: string) => {
    try {
      await apiClient.delete(`/settings/role-templates/${id}`);
      toast.success(t('Plantilla "{{v0}}" eliminada', { v0: name }));
      await loadPolicy(true);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo eliminar la plantilla'));
    }
  };

  const groupedModules = useMemo(() => {
    const out: Record<string, DelegableModule[]> = {};
    for (const m of data?.schema.modules || []) {
      out[m.category] = out[m.category] || [];
      out[m.category].push(m);
    }
    return out;
  }, [data?.schema.modules]);

  if (loading) {
    return (
      <div className="floating-card p-8 text-center text-sm text-slate-500">
         {t('Cargando gestor de permisos de empleados...')} </div>
    );
  }

  if (!data) return null;

  const isGlobalPolicy = targetId === '__POLICY__';
  const activeEmployee = !isGlobalPolicy ? data.staff.find((s) => s.id === targetId) : null;
  const activeModCount = Object.values(modulesMap).filter(Boolean).length;

  return (
    <div className="space-y-5">
      {/* Aviso de seguridad: solo aplica a empleados */}
      <div className="floating-card p-4 border border-emerald-500/25 bg-emerald-500/[0.05] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <ShieldCheck size={18} className="text-emerald-500 shrink-0 mt-0.5" />
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white">
               {t('Control exclusivo para tus empleados / encargados')} </div>
            <p className="text-[11.5px] text-slate-600 dark:text-slate-300 mt-0.5">
               {t('Cualquier restricción o permiso que configures aquí aplica')} <strong>{t('únicamente a tus empleados')}</strong>{t('. Tus permisos como Dueño permanecen intactos y ningún empleado podrá exceder lo que tu plan habilita.')} </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => loadPolicy(true)}
          className="btn-secondary text-xs px-3 py-1.5"
        >
          <RefreshCw size={13} />  {t('Actualizar')} </button>
      </div>

      {/* Selector de objetivo: Política Global o Empleado individual */}
      <div className="floating-card p-4 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Users size={14} />  {t('¿A quién deseas personalizar los permisos?')} </div>
          <span className="text-[11px] text-slate-500 font-mono-num">
            {data.staff.length}  {t('empleado')}{data.staff.length === 1 ? '' : 's'}  {t('registrado')}{data.staff.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleSelectTarget('__POLICY__')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition flex items-center gap-2 cursor-pointer ${
              isGlobalPolicy
                ? 'text-white border-transparent shadow-sm'
                : 'border-slate-200 dark:border-white/[0.1] bg-slate-50/70 dark:bg-white/[0.03] text-slate-700 dark:text-slate-200 hover:border-slate-400'
            }`}
            style={isGlobalPolicy ? { backgroundColor: 'var(--brand-primary)' } : undefined}
          >
            <ShieldCheck size={14} />
            <span>{t('Política Base / Global de Empleados')}</span>
          </button>

          {data.staff.map((emp) => {
            const active = targetId === emp.id;
            const fullName = `${emp.first_name} ${emp.last_name}`.trim() || emp.email;
            return (
              <button
                key={emp.id}
                type="button"
                onClick={() => handleSelectTarget(emp.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition flex items-center gap-2 cursor-pointer ${
                  active
                    ? 'text-white border-transparent shadow-sm'
                    : 'border-slate-200 dark:border-white/[0.1] bg-slate-50/70 dark:bg-white/[0.03] text-slate-700 dark:text-slate-200 hover:border-slate-400'
                }`}
                style={active ? { backgroundColor: 'var(--brand-primary)' } : undefined}
              >
                <UserCheck size={14} />
                <span>{fullName}</span>
                {!emp.is_active && (
                  <span className="px-1.5 py-0.5 rounded-full text-[9px] bg-rose-500/20 text-rose-300">
                     {t('Inactivo')} </span>
                )}
              </button>
            );
          })}
        </div>

        {isGlobalPolicy && (
          <label className="mt-2 p-3 rounded-xl border border-amber-500/25 bg-amber-500/[0.05] flex items-start justify-between gap-3 cursor-pointer">
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                 {t('Activar como tope máximo obligatorio para todos mis empleados')} </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                 {t('Si está activado, aunque un empleado tenga un permiso marcado individualmente, ningún empleado podrá usar módulos o acciones desmarcadas en esta política base.')} </p>
            </div>
            <input
              type="checkbox"
              checked={enforceCeiling}
              onChange={(e) => setEnforceCeiling(e.target.checked)}
              className="mt-0.5 rounded cursor-pointer"
            />
          </label>
        )}

        {activeEmployee && (
          <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 pt-1">
            <span>
               {t('Editando permisos individuales de')}{' '}
              <strong className="text-slate-900 dark:text-white">
                {activeEmployee.first_name} {activeEmployee.last_name}
              </strong>{' '}
              ({activeEmployee.email})
            </span>
            <span>·</span>
            <span>
              {activeEmployee.has_all_businesses
                ? t('Todas tus sedes')
                : activeEmployee.business_names.join(', ') || 'Sin sedes'}
            </span>
          </div>
        )}
      </div>

      {/* Plantillas rápidas + Plantillas personalizadas del dueño */}
      <div className="floating-card p-4 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Sparkles size={14} className="text-amber-500" />
             {t('Perfiles rápidos y plantillas de rol propias')} </div>
          <button
            type="button"
            onClick={() => setShowNewTemplate((v) => !v)}
            className="btn-secondary text-xs px-3 py-1.5"
          >
            <Plus size={13} />  {t('Guardar matriz actual como plantilla')} </button>
        </div>

        {showNewTemplate && (
          <form
            onSubmit={handleCreateTemplate}
            className="p-3.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-slate-50/80 dark:bg-white/[0.03] grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
          >
            <div className="sm:col-span-4">
              <label className="label-field">{t('Nombre de la plantilla *')}</label>
              <input
                required
                value={newTplName}
                onChange={(e) => setNewTplName(e.target.value)}
                placeholder={t('Ej. Cajero Turno Tarde')}
                className="input-field text-xs"
              />
            </div>
            <div className="sm:col-span-5">
              <label className="label-field">{t('Descripción (opcional)')}</label>
              <input
                value={newTplDesc}
                onChange={(e) => setNewTplDesc(e.target.value)}
                placeholder={t('Vende en POS, consulta inventario y clientes')}
                className="input-field text-xs"
              />
            </div>
            <div className="sm:col-span-3 flex gap-2">
              <button
                type="submit"
                disabled={savingTpl}
                className="btn-primary text-xs py-2 flex-1"
              >
                {savingTpl ? t('Guardando...') : t('Crear')}
              </button>
              <button
                type="button"
                onClick={() => setShowNewTemplate(false)}
                className="btn-secondary text-xs py-2 px-3"
              >
                 {t('Cancelar')} </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {data.schema.presets.map((pr) => (
            <button
              key={pr.key}
              type="button"
              onClick={() => applyTemplate(t(pr.label), pr.enabled_modules, pr.permissions_matrix)}
              className="text-left p-3 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.03] hover:border-sky-500/50 transition cursor-pointer"
            >
              <div className="text-xs font-semibold text-slate-900 dark:text-white">{t(pr.label)}</div>
              <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                {t(pr.description)}
              </div>
            </button>
          ))}

          {data.role_templates.map((tpl) => (
            <div
              key={tpl.id}
              className="p-3 rounded-xl border border-sky-500/30 bg-sky-500/[0.05] flex items-start justify-between gap-2"
            >
              <button
                type="button"
                onClick={() => applyTemplate(tpl.name, tpl.enabled_modules, tpl.permissions_matrix)}
                className="text-left flex-1 min-w-0 cursor-pointer"
              >
                <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {tpl.name}
                </div>
                <div className="text-[10.5px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                  {tpl.description || t('Plantilla personalizada')}
                </div>
              </button>
              <button
                type="button"
                onClick={() => handleDeleteTemplate(tpl.id, tpl.name)}
                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 transition cursor-pointer shrink-0"
                title={t('Eliminar plantilla')}
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Reglas de Seguridad y Control Operativo (solo en Política Base) */}
      {isGlobalPolicy && (
        <div className="floating-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <ShieldCheck size={15} className="text-amber-500" />
                 {t('Reglas de Seguridad y Control Operativo para Empleados')} </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                 {t('Protege tus márgenes, limita descuentos en caja, exige PIN de supervisor y restringe horarios de acceso (nunca afecta al Dueño).')} </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
            {/* Costos + Descuentos + PIN */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700/80 space-y-3.5">
              <label className="flex items-start justify-between gap-3 cursor-pointer">
                <div className="flex items-start gap-2">
                  <EyeOff size={15} className="text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">
                       {t('Ocultar costos de compra y márgenes a empleados')} </div>
                    <p className="text-[11px] text-slate-500">
                       {t('Los empleados solo verán precio de venta y stock; el costo de compra y la utilidad quedan enmascarados desde el servidor.')} </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={opRules.hide_costs_and_margins}
                  onChange={(e) => setOpRules({ ...opRules, hide_costs_and_margins: e.target.checked })}
                  className="mt-0.5"
                />
              </label>

              <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="label-field flex items-center gap-1">
                    <Percent size={12} />  {t('Tope máximo de descuento POS (%)')} </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step={0.5}
                    value={opRules.max_discount_pct}
                    onChange={(e) =>
                      setOpRules({
                        ...opRules,
                        max_discount_pct: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                      })
                    }
                    className="input-field font-mono-num"
                  />
                </div>
                <div>
                  <label className="label-field flex items-center justify-between">
                    <span>{t('PIN Supervisor (4–8 dígitos)')}</span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                        opRules.has_supervisor_pin && !clearSupervisorPin
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                      }`}
                    >
                      {opRules.has_supervisor_pin && !clearSupervisorPin ? t('Configurado') : t('Sin configurar')}
                    </span>
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={8}
                      value={supervisorPinInput}
                      onChange={(e) => {
                        setSupervisorPinInput(e.target.value.replace(/\D/g, '').slice(0, 8));
                        setClearSupervisorPin(false);
                      }}
                      placeholder={opRules.has_supervisor_pin ? t('Nuevo PIN (opcional)') : 'Ej. 4829'}
                      className="input-field font-mono-num flex-1"
                    />
                    {opRules.has_supervisor_pin && !clearSupervisorPin && (
                      <button
                        type="button"
                        onClick={() => {
                          setClearSupervisorPin(true);
                          setSupervisorPinInput('');
                        }}
                        className="btn-secondary text-[11px] px-2 text-rose-500"
                        title={t('Quitar PIN')}
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={opRules.require_supervisor_pin_discount}
                    onChange={(e) =>
                      setOpRules({ ...opRules, require_supervisor_pin_discount: e.target.checked })
                    }
                  />
                   {t('Permitir superar el tope de descuento en POS con PIN de supervisor')} </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={opRules.require_supervisor_pin_cancel}
                    onChange={(e) =>
                      setOpRules({ ...opRules, require_supervisor_pin_cancel: e.target.checked })
                    }
                  />
                   {t('Exigir PIN de supervisor para anulaciones o devoluciones críticas')} </label>
              </div>
            </div>

            {/* Horario laboral permitido */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700/80 space-y-3.5">
              <label className="flex items-start justify-between gap-3 cursor-pointer">
                <div className="flex items-start gap-2">
                  <Clock size={15} className="text-sky-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">
                       {t('Restringir acceso por horario laboral')} </div>
                    <p className="text-[11px] text-slate-500">
                       {t('Bloquea automáticamente el ingreso y sesiones de empleados fuera de los días y horas autorizadas.')} </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={opRules.work_schedule_enabled}
                  onChange={(e) => setOpRules({ ...opRules, work_schedule_enabled: e.target.checked })}
                  className="mt-0.5"
                />
              </label>

              <div className={`space-y-3 transition ${opRules.work_schedule_enabled ? '' : 'opacity-50 pointer-events-none'}`}>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label-field">{t('Hora de inicio')}</label>
                    <input
                      type="time"
                      value={opRules.work_schedule_start}
                      onChange={(e) => setOpRules({ ...opRules, work_schedule_start: e.target.value })}
                      className="input-field font-mono-num"
                    />
                  </div>
                  <div>
                    <label className="label-field">{t('Hora de cierre')}</label>
                    <input
                      type="time"
                      value={opRules.work_schedule_end}
                      onChange={(e) => setOpRules({ ...opRules, work_schedule_end: e.target.value })}
                      className="input-field font-mono-num"
                    />
                  </div>
                </div>

                <div>
                  <label className="label-field">{t('Días permitidos')}</label>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { d: 1, l: 'Lun' },
                      { d: 2, l: 'Mar' },
                      { d: 3, l: 'Mié' },
                      { d: 4, l: 'Jue' },
                      { d: 5, l: 'Vie' },
                      { d: 6, l: 'Sáb' },
                      { d: 7, l: 'Dom' },
                    ].map(({ d, l }) => {
                      const active = opRules.work_schedule_days.includes(d);
                      return (
                        <button
                          key={d}
                          type="button"
                          data-no-auto-icon="true"
                          onClick={() => {
                            const next = active
                              ? opRules.work_schedule_days.filter((x) => x !== d)
                              : [...opRules.work_schedule_days, d].sort((a, b) => a - b);
                            setOpRules({ ...opRules, work_schedule_days: next });
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                            active
                              ? 'bg-sky-600 text-white border-sky-600'
                              : 'border-slate-200 dark:border-slate-700 text-slate-500'
                          }`}
                        >
                          {l}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Módulos delegables */}
      <div className="floating-card p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Layers size={15} style={{ color: 'var(--brand-primary)' }} />
               {t('Módulos permitidos para empleados (')}{activeModCount}/{data.schema.modules.length})
            </h3>
            <p className="text-xs text-slate-500">
               {t('Activa o desactiva los módulos del menú que podrá ver este perfil de empleado.')} </p>
          </div>
        </div>

        <div className="space-y-4">
          {Object.entries(groupedModules).map(([cat, list]) => (
            <div key={cat} className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">{t(cat)}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {list.map((m) => {
                  const enabled = Boolean(modulesMap[m.key]);
                  return (
                    <label
                      key={m.key}
                      className={`p-3 rounded-xl border flex items-start justify-between gap-2.5 cursor-pointer transition ${
                        enabled
                          ? 'border-sky-500/40 bg-sky-500/[0.06]'
                          : 'border-slate-200 dark:border-white/[0.08] bg-slate-50/40 dark:bg-white/[0.02] opacity-80'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {t(m.label)}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                          {t(m.description)}
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={() => toggleModule(m.key)}
                        className="mt-0.5 rounded cursor-pointer shrink-0"
                      />
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Matriz granular de acciones */}
      <div className="table-container overflow-x-auto">
        <div className="p-4 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <KeyRound size={15} style={{ color: 'var(--brand-primary)' }} />
               {t('Acciones granulares por recurso (Ver, Crear, Editar, Eliminar, Exportar)')} </h3>
            <p className="text-xs text-slate-500">
               {t('Haz clic en cada permiso para habilitarlo o restringirlo a tus empleados.')} </p>
          </div>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-left text-xs uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3 font-semibold">{t('Recurso')}</th>
              <th className="px-4 py-3 font-semibold">{t('Permisos para empleados')}</th>
              <th className="px-4 py-3 font-semibold text-right">{t('Rápido')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
            {data.schema.permissions.map((res) => {
              const allOn = res.actions.every((a) => Boolean(permsMap[res.resource]?.[a.key]));
              return (
                <tr key={res.resource} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-medium whitespace-nowrap text-xs sm:text-sm">
                    {t(res.label)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      {res.actions.map((act) => {
                        const ok = Boolean(permsMap[res.resource]?.[act.key]);
                        return (
                          <button
                            key={act.key}
                            type="button"
                            data-no-auto-icon="true"
                            onClick={() => toggleAction(res.resource, act.key)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                              ok
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                            }`}
                          >
                            {ok ? <Check size={12} /> : <Lock size={11} />}
                            {t(act.label)}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      data-no-auto-icon="true"
                      onClick={() => toggleWholeResource(res)}
                      className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      {allOn ? t('Quitar todos') : t('Marcar todos')}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Barra inferior de guardado */}
      <div className="flex flex-wrap items-center justify-end gap-2.5">
        {isGlobalPolicy ? (
          <>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(false)}
              className="btn-secondary text-xs px-4 py-2.5"
            >
              <Save size={14} />
              {saving ? t('Guardando...') : t('Guardar política base de empleados')}
            </button>
            {data.staff.length > 0 && (
              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(true)}
                className="btn-primary text-xs px-4 py-2.5"
              >
                <Users size={14} />
                {saving
                  ? t('Aplicando...')
                  : t('Guardar y aplicar a todos los empleados ({{v0}})', { v0: data.staff.length })}
              </button>
            )}
          </>
        ) : (
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(false)}
            className="btn-primary text-xs px-5 py-2.5"
          >
            <Save size={14} />
            {saving
              ? t('Guardando...')
              : t('Guardar permisos de {{v0}}', { v0: activeEmployee?.first_name || 'empleado' })}
          </button>
        )}
      </div>
    </div>
  );
}
