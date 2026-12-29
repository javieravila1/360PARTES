import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  CheckSquare,
  Copy,
  Grid3X3,
  KeyRound,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import apiClient from '../../api/client';
import { useBusinessStore } from '../../store/businessStore';
import { businessPath } from '../../utils/routes';
import EmployeePermissionsManager from '../../components/EmployeePermissionsManager';
import ModuleQuickGuide from '../../components/ModuleQuickGuide';

interface ModuleMeta {
  key: string;
  label: string;
  category: string;
  description: string;
}

interface PermissionResourceMeta {
  resource: string;
  label: string;
  actions: { key: string; label: string }[];
}

interface PresetMeta {
  key: string;
  label: string;
  description: string;
  enabled_modules: Record<string, boolean>;
  permissions_matrix: Record<string, Record<string, boolean>>;
}

interface RoleTemplateRecord {
  id: string;
  name: string;
  description?: string | null;
  enabled_modules: Record<string, boolean>;
  permissions_matrix: Record<string, Record<string, boolean>>;
  assigned_staff_ids: string[];
  assigned_count: number;
}

interface StaffMemberRecord {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  business_names: string[];
  role_template_id?: string | null;
  role_template_name?: string | null;
}

export default function OwnerRolesPage() {
  const { t } = useTranslation();
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);

  const [mainTab, setMainTab] = useState<'ROLES' | 'POLICY'>('ROLES');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [modulesCatalog, setModulesCatalog] = useState<ModuleMeta[]>([]);
  const [permissionsCatalog, setPermissionsCatalog] = useState<PermissionResourceMeta[]>([]);
  const [presets, setPresets] = useState<PresetMeta[]>([]);
  const [templates, setTemplates] = useState<RoleTemplateRecord[]>([]);
  const [staffList, setStaffList] = useState<StaffMemberRecord[]>([]);

  const [roleSearch, setRoleSearch] = useState('');
  const [staffSearch, setStaffSearch] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState<string | 'NEW'>('NEW');
  const [editorTab, setEditorTab] = useState<'MODULES' | 'PERMISSIONS' | 'ASSIGN'>('MODULES');

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [syncAssignedStaff, setSyncAssignedStaff] = useState(true);
  const [enabledModules, setEnabledModules] = useState<Record<string, boolean>>({});
  const [permissionsMatrix, setPermissionsMatrix] = useState<Record<string, Record<string, boolean>>>({});
  const [assignedStaffIds, setAssignedStaffIds] = useState<string[]>([]);

  const buildEmptyModules = (catalog: ModuleMeta[], val = false) => {
    const out: Record<string, boolean> = {};
    for (const m of catalog) out[m.key] = val;
    return out;
  };

  const buildEmptyPermissions = (catalog: PermissionResourceMeta[], val = false) => {
    const out: Record<string, Record<string, boolean>> = {};
    for (const r of catalog) {
      out[r.resource] = {};
      for (const a of r.actions) out[r.resource][a.key] = val;
    }
    return out;
  };

  const selectTemplateIntoForm = (tpl: RoleTemplateRecord) => {
    setSelectedRoleId(tpl.id);
    setName(tpl.name);
    setDescription(tpl.description || '');
    setSyncAssignedStaff(true);
    setEnabledModules({ ...(tpl.enabled_modules || {}) });
    const clonedPerms: Record<string, Record<string, boolean>> = {};
    for (const [rk, rv] of Object.entries(tpl.permissions_matrix || {})) {
      clonedPerms[rk] = { ...(rv || {}) };
    }
    setPermissionsMatrix(clonedPerms);
    setAssignedStaffIds([...(tpl.assigned_staff_ids || [])]);
  };

  const startNewRole = (
    modsCat = modulesCatalog,
    permsCat = permissionsCatalog,
    fromPreset?: PresetMeta
  ) => {
    setSelectedRoleId('NEW');
    setEditorTab('MODULES');
    if (fromPreset) {
      setName(fromPreset.label);
      setDescription(fromPreset.description || '');
      setEnabledModules({ ...buildEmptyModules(modsCat, false), ...(fromPreset.enabled_modules || {}) });
      const basePerms = buildEmptyPermissions(permsCat, false);
      for (const [rk, rv] of Object.entries(fromPreset.permissions_matrix || {})) {
        if (basePerms[rk]) {
          basePerms[rk] = { ...basePerms[rk], ...(rv || {}) };
        }
      }
      setPermissionsMatrix(basePerms);
    } else {
      setName('');
      setDescription('');
      setEnabledModules(buildEmptyModules(modsCat, false));
      setPermissionsMatrix(buildEmptyPermissions(permsCat, false));
    }
    setAssignedStaffIds([]);
  };

  const loadData = async (keepSelectedId?: string) => {
    setLoading(true);
    try {
      const res = await apiClient.get('/staff/employee-policy');
      const nextMods: ModuleMeta[] = res.data?.schema?.modules || [];
      const nextPerms: PermissionResourceMeta[] = res.data?.schema?.permissions || [];
      const nextPresets: PresetMeta[] = res.data?.schema?.presets || [];
      const nextTpls: RoleTemplateRecord[] = res.data?.role_templates || [];
      const nextStaff: StaffMemberRecord[] = res.data?.staff || [];

      setModulesCatalog(nextMods);
      setPermissionsCatalog(nextPerms);
      setPresets(nextPresets);
      setTemplates(nextTpls);
      setStaffList(nextStaff);

      const targetId = keepSelectedId || (selectedRoleId !== 'NEW' ? selectedRoleId : undefined);
      const found = targetId ? nextTpls.find((r) => r.id === targetId) : nextTpls[0];
      if (found) {
        selectTemplateIntoForm(found);
      } else {
        startNewRole(nextMods, nextPerms);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudieron cargar los roles y permisos'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredTemplates = useMemo(() => {
    const q = roleSearch.trim().toLowerCase();
    if (!q) return templates;
    return templates.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q)
    );
  }, [templates, roleSearch]);

  const filteredStaff = useMemo(() => {
    const q = staffSearch.trim().toLowerCase();
    if (!q) return staffList;
    return staffList.filter((s) =>
      `${s.first_name} ${s.last_name} ${s.email} ${(s.business_names || []).join(' ')}`
        .toLowerCase()
        .includes(q)
    );
  }, [staffList, staffSearch]);

  const groupedModules = useMemo(() => {
    const groups: Record<string, ModuleMeta[]> = {};
    for (const m of modulesCatalog) {
      const cat = m.category || 'General';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(m);
    }
    return groups;
  }, [modulesCatalog]);

  const countEnabledModules = (mods: Record<string, boolean>) =>
    Object.values(mods || {}).filter(Boolean).length;

  const countEnabledPermissions = (perms: Record<string, Record<string, boolean>>) =>
    Object.values(perms || {}).reduce(
      (acc, actions) => acc + Object.values(actions || {}).filter(Boolean).length,
      0
    );

  const staffWithRoleCount = useMemo(
    () => staffList.filter((s) => Boolean(s.role_template_id)).length,
    [staffList]
  );

  const toggleModule = (key: string) => {
    setEnabledModules((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const setAllModules = (val: boolean) => {
    setEnabledModules(buildEmptyModules(modulesCatalog, val));
  };

  const setCategoryModules = (catMods: ModuleMeta[], val: boolean) => {
    setEnabledModules((prev) => {
      const next = { ...prev };
      for (const m of catMods) next[m.key] = val;
      return next;
    });
  };

  const togglePermission = (resource: string, action: string) => {
    setPermissionsMatrix((prev) => ({
      ...prev,
      [resource]: {
        ...(prev[resource] || {}),
        [action]: !prev[resource]?.[action],
      },
    }));
  };

  const setResourcePermissions = (res: PermissionResourceMeta, val: boolean) => {
    setPermissionsMatrix((prev) => {
      const nextActions: Record<string, boolean> = {};
      for (const a of res.actions) nextActions[a.key] = val;
      return { ...prev, [res.resource]: nextActions };
    });
  };

  const setAllPermissions = (val: boolean) => {
    setPermissionsMatrix(buildEmptyPermissions(permissionsCatalog, val));
  };

  const handleDuplicate = (tpl: RoleTemplateRecord) => {
    setSelectedRoleId('NEW');
    setEditorTab('MODULES');
    setName(`${tpl.name} (Copia)`);
    setDescription(tpl.description || '');
    setEnabledModules({ ...(tpl.enabled_modules || {}) });
    const clonedPerms: Record<string, Record<string, boolean>> = {};
    for (const [rk, rv] of Object.entries(tpl.permissions_matrix || {})) {
      clonedPerms[rk] = { ...(rv || {}) };
    }
    setPermissionsMatrix(clonedPerms);
    setAssignedStaffIds([]);
    toast.info(t('Rol duplicado. Ajusta el nombre o permisos y guarda para crearlo.'));
  };

  const handleSaveRole = async () => {
    if (name.trim().length < 2) {
      toast.warning(t('Ingresa un nombre para el rol (mínimo 2 caracteres)'));
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim() || null,
        enabled_modules: enabledModules,
        permissions_matrix: permissionsMatrix,
        sync_assigned_staff: syncAssignedStaff,
        staff_ids: selectedRoleId === 'NEW' && assignedStaffIds.length > 0 ? assignedStaffIds : undefined,
      };
      if (selectedRoleId === 'NEW') {
        const res = await apiClient.post('/settings/role-templates', payload);
        toast.success(t('Rol personalizado creado correctamente'));
        await loadData(res.data?.id);
      } else {
        const res = await apiClient.put(`/settings/role-templates/${selectedRoleId}`, payload);
        const synced = res.data?.synced_staff_count || 0;
        toast.success(
          synced > 0
            ? t('Rol actualizado y aplicado automáticamente a {{count}} empleado(s)', { count: synced })
            : t('Rol personalizado actualizado')
        );
        await loadData(selectedRoleId);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo guardar el rol'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRole = async (tpl: RoleTemplateRecord) => {
    const ok = window.confirm(
      `¿Eliminar el rol "${tpl.name}"? Los empleados asignados conservarán sus permisos actuales, pero ya no estarán vinculados a este rol.`
    );
    if (!ok) return;
    setDeletingId(tpl.id);
    try {
      await apiClient.delete(`/settings/role-templates/${tpl.id}`);
      toast.success(t('Rol eliminado correctamente'));
      await loadData(selectedRoleId === tpl.id ? undefined : selectedRoleId);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo eliminar el rol'));
    } finally {
      setDeletingId(null);
    }
  };

  const toggleStaffSelection = (staffId: string) => {
    setAssignedStaffIds((prev) =>
      prev.includes(staffId) ? prev.filter((id) => id !== staffId) : [...prev, staffId]
    );
  };

  const handleSaveStaffAssignment = async () => {
    if (selectedRoleId === 'NEW') {
      toast.info(t('Los empleados seleccionados se asignarán automáticamente al guardar el rol'));
      return;
    }
    setAssigning(true);
    try {
      const res = await apiClient.post(`/settings/role-templates/${selectedRoleId}/assign`, {
        staff_ids: assignedStaffIds,
        replace_existing: true,
      });
      toast.success(
        t('Rol asignado correctamente a {{count}} empleado(s)', {
          count: res.data?.assigned_count ?? assignedStaffIds.length,
        })
      );
      await loadData(selectedRoleId);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo actualizar la asignación de empleados'));
    } finally {
      setAssigning(false);
    }
  };

  const currentTplObj = useMemo(
    () => (selectedRoleId === 'NEW' ? null : templates.find((r) => r.id === selectedRoleId) || null),
    [templates, selectedRoleId]
  );

  return (
    <div className="space-y-5 pb-10">
      {/* Header */}
      <div className="floating-container p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-sky-500/15 text-sky-500 flex items-center justify-center shrink-0">
            <KeyRound size={22} />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight">
              {t('Roles y Permisos del Equipo')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {t(
                'Crea, modifica, elimina y asigna roles personalizados a tus empleados dentro de los módulos habilitados en tu plan.'
              )}
            </p>
          </div>
        </div>

        {/* Main Switcher */}
        <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-900/70 p-1 rounded-xl border border-slate-200 dark:border-slate-800 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setMainTab('ROLES')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              mainTab === 'ROLES'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <KeyRound size={14} />
            {t('Roles Personalizados')} ({templates.length})
          </button>
          <button
            type="button"
            onClick={() => setMainTab('POLICY')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              mainTab === 'POLICY'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Shield size={14} />
            {t('Política Base y Reglas Operativas')}
          </button>
        </div>
      </div>

      {/* Guía contextual en 3 pasos + tarjeta de primera visita */}
      <ModuleQuickGuide
        moduleKey="owner_roles_permissions"
        title="¿Cómo crear y asignar roles a tu equipo en 3 pasos?"
        subtitle="Controla qué puede ver y hacer cada empleado (Cajero, Bodeguero, Supervisor) sin complicaciones."
        firstVisitTitle="¡Bienvenido a Roles y Permisos!"
        firstVisitMessage="Aquí defines exactamente qué puede tocar cada persona de tu equipo. Por ejemplo, puedes crear un rol 'Cajero' que solo venda y consulte stock, sin poder ver costos ni borrar facturas."
        aiPrompt="Soy dueño de negocio y quiero crear roles para mi equipo (por ejemplo Cajero y Bodeguero). Explícame en 3 pasos simples cómo hacerlo en esta pantalla."
        steps={[
          {
            title: 'Crea un rol o usa una plantilla',
            detail: 'Pulsa "+ Nuevo Rol" o haz clic en una plantilla sugerida abajo (Cajero, Bodeguero, Supervisor).',
          },
          {
            title: 'Elige módulos y acciones',
            detail: 'Marca en qué secciones puede entrar y qué botones puede usar (Ver, Crear, Editar, Anular).',
          },
          {
            title: 'Asigna tus empleados',
            detail: 'Abre la pestaña "Asignar Empleados", marca quiénes usarán este rol y guarda. ¡Listo!',
          },
        ]}
      />

      {mainTab === 'POLICY' ? (
        <EmployeePermissionsManager />
      ) : loading ? (
        <div className="floating-container p-12 flex items-center justify-center gap-3 text-slate-500">
          <Loader2 size={20} className="animate-spin text-sky-500" />
          <span className="text-sm">{t('Cargando roles y equipo...')}</span>
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="floating-container p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center shrink-0">
                <KeyRound size={19} />
              </div>
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-semibold">
                  {t('Mis Roles Creados')}
                </p>
                <p className="text-xl font-bold">{templates.length}</p>
              </div>
            </div>
            <div className="floating-container p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                <Users size={19} />
              </div>
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-semibold">
                  {t('Empleados Activos')}
                </p>
                <p className="text-xl font-bold">{staffList.length}</p>
              </div>
            </div>
            <div className="floating-container p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-500/15 text-violet-500 flex items-center justify-center shrink-0">
                <UserCheck size={19} />
              </div>
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-semibold">
                  {t('Con Rol Asignado')}
                </p>
                <p className="text-xl font-bold">
                  {staffWithRoleCount} / {staffList.length}
                </p>
              </div>
            </div>
            <div className="floating-container p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                <Layers size={19} />
              </div>
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-semibold">
                  {t('Módulos Delegables')}
                </p>
                <p className="text-xl font-bold">{modulesCatalog.length}</p>
              </div>
            </div>
          </div>

          {/* Master-Detail */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Left: Roles list */}
            <div className="xl:col-span-4 floating-container p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold flex items-center gap-2">
                    <ShieldCheck size={16} className="text-sky-500" />
                    {t('Roles de tu Negocio')}
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t('Selecciona un rol para editar o asignar')}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => loadData()}
                    title={t('Recargar')}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                  >
                    <RefreshCw size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => startNewRole()}
                    className="btn-primary text-xs py-1.5 px-3"
                  >
                    <Plus size={14} />
                    {t('Nuevo Rol')}
                  </button>
                </div>
              </div>

              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={roleSearch}
                  onChange={(e) => setRoleSearch(e.target.value)}
                  placeholder={t('Buscar rol...')}
                  className="input-field pl-8 py-2 text-xs w-full"
                />
              </div>

              <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
                {filteredTemplates.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-5 text-center space-y-2">
                    <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {t('Aún no tienes roles creados')}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t('Usa una plantilla rápida abajo o crea tu primer rol desde cero.')}
                    </p>
                  </div>
                ) : (
                  filteredTemplates.map((tpl) => {
                    const isSelected = selectedRoleId === tpl.id;
                    return (
                      <div
                        key={tpl.id}
                        onClick={() => selectTemplateIntoForm(tpl)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'border-sky-500 bg-sky-500/10 shadow-sm'
                            : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white/50 dark:bg-slate-900/40'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs font-bold truncate">{tpl.name}</p>
                            {tpl.description && (
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                                {tpl.description}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => handleDuplicate(tpl)}
                              title={t('Duplicar rol')}
                              className="p-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-500"
                            >
                              <Copy size={13} />
                            </button>
                            <button
                              type="button"
                              disabled={deletingId === tpl.id}
                              onClick={() => handleDeleteRole(tpl)}
                              title={t('Eliminar rol')}
                              className="p-1.5 rounded-lg hover:bg-rose-500/15 text-rose-500 disabled:opacity-50"
                            >
                              {deletingId === tpl.id ? (
                                <Loader2 size={13} className="animate-spin" />
                              ) : (
                                <Trash2 size={13} />
                              )}
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center flex-wrap gap-1.5 mt-2.5">
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                            {countEnabledModules(tpl.enabled_modules)} {t('módulos')}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                            {countEnabledPermissions(tpl.permissions_matrix)} {t('permisos')}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300 font-semibold">
                            {tpl.assigned_count} {tpl.assigned_count === 1 ? t('empleado') : t('empleados')}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Quick-Start Presets */}
              {presets.length > 0 && (
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Sparkles size={12} className="text-amber-500" />
                    {t('Crear desde plantilla sugerida')}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {presets.map((p) => (
                      <button
                        key={p.key}
                        type="button"
                        onClick={() => startNewRole(modulesCatalog, permissionsCatalog, p)}
                        className="text-[11px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-400 transition"
                      >
                        + {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Role Editor & Staff Assignment */}
            <div className="xl:col-span-8 floating-container p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-500">
                    {selectedRoleId === 'NEW' ? t('Creando nuevo rol') : t('Editando rol personalizado')}
                  </span>
                  <h3 className="text-base font-bold mt-0.5">
                    {selectedRoleId === 'NEW' ? t('Nuevo Rol para Empleados') : name || currentTplObj?.name}
                  </h3>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setEditorTab('ASSIGN')}
                    className="px-3 py-2 rounded-xl text-xs font-semibold border border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-300 hover:bg-violet-500/20 flex items-center gap-1.5"
                  >
                    <Users size={14} />
                    {t('Asignar Empleados')} ({assignedStaffIds.length})
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveRole}
                    className="btn-primary text-xs py-2 px-4"
                  >
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                    {selectedRoleId === 'NEW' ? t('Crear Rol') : t('Guardar Cambios')}
                  </button>
                </div>
              </div>

              {/* Name & Description */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t('Nombre del Rol')} *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('Ej: Cajero Turno Mañana, Jefe de Bodega...')}
                    className="input-field w-full text-xs py-2"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {t('Descripción')}
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t('Responsabilidades y alcance de este rol...')}
                    className="input-field w-full text-xs py-2"
                  />
                </div>
              </div>

              {currentTplObj && currentTplObj.assigned_count > 0 && (
                <label className="inline-flex items-center gap-2 text-xs cursor-pointer select-none text-amber-600 dark:text-amber-400 font-medium">
                  <input
                    type="checkbox"
                    checked={syncAssignedStaff}
                    onChange={(e) => setSyncAssignedStaff(e.target.checked)}
                    className="rounded border-amber-400 text-amber-600 focus:ring-amber-500"
                  />
                  <span>
                    {t('Aplicar automáticamente estos cambios a los {{count}} empleado(s) con este rol', {
                      count: currentTplObj.assigned_count,
                    })}
                  </span>
                </label>
              )}

              {/* Sub-tabs */}
              <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setEditorTab('MODULES')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                    editorTab === 'MODULES'
                      ? 'bg-sky-500 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Grid3X3 size={14} />
                  {t('Módulos')} ({countEnabledModules(enabledModules)}/{modulesCatalog.length})
                </button>
                <button
                  type="button"
                  onClick={() => setEditorTab('PERMISSIONS')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                    editorTab === 'PERMISSIONS'
                      ? 'bg-sky-500 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <KeyRound size={14} />
                  {t('Permisos Granulares')} ({countEnabledPermissions(permissionsMatrix)})
                </button>
                <button
                  type="button"
                  onClick={() => setEditorTab('ASSIGN')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                    editorTab === 'ASSIGN'
                      ? 'bg-violet-600 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Users size={14} />
                  {t('Asignar Empleados')} ({assignedStaffIds.length})
                </button>
              </div>

              {/* Sub-tab 1: Modules */}
              {editorTab === 'MODULES' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t('Solo se muestran los módulos habilitados para tu empresa y delegables a empleados.')}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAllModules(true)}
                        className="text-xs px-2.5 py-1 rounded-lg border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10 flex items-center gap-1"
                      >
                        <CheckSquare size={13} /> {t('Activar todos')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAllModules(false)}
                        className="text-xs px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1"
                      >
                        <Square size={13} /> {t('Quitar todos')}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
                    {Object.entries(groupedModules).map(([category, mods]) => {
                      const allOn = mods.every((m) => Boolean(enabledModules[m.key]));
                      return (
                        <div
                          key={category}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                              {category}
                            </span>
                            <button
                              type="button"
                              onClick={() => setCategoryModules(mods, !allOn)}
                              className="text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline"
                            >
                              {allOn ? t('Quitar sección') : t('Activar sección')}
                            </button>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {mods.map((m) => {
                              const on = Boolean(enabledModules[m.key]);
                              return (
                                <button
                                  key={m.key}
                                  type="button"
                                  onClick={() => toggleModule(m.key)}
                                  className={`text-left p-2.5 rounded-xl border transition-all flex items-start gap-2.5 ${
                                    on
                                      ? 'border-sky-500/60 bg-sky-500/10'
                                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                                  }`}
                                >
                                  <div
                                    className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                                      on
                                        ? 'bg-sky-500 text-white'
                                        : 'border border-slate-300 dark:border-slate-600'
                                    }`}
                                  >
                                    {on && <Check size={11} strokeWidth={3} />}
                                  </div>
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold truncate">{m.label}</p>
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                                      {m.description}
                                    </p>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Sub-tab 2: Permissions */}
              {editorTab === 'PERMISSIONS' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {t('Marca qué acciones puede ejecutar un empleado con este rol en cada módulo.')}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAllPermissions(true)}
                        className="text-xs px-2.5 py-1 rounded-lg border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/10"
                      >
                        {t('Marcar todos')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAllPermissions(false)}
                        className="text-xs px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        {t('Limpiar todos')}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
                    {permissionsCatalog.map((res) => {
                      const resPerms = permissionsMatrix[res.resource] || {};
                      const allOn = res.actions.every((a) => Boolean(resPerms[a.key]));
                      return (
                        <div
                          key={res.resource}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="min-w-[180px]">
                            <p className="text-xs font-bold">{res.label}</p>
                            <button
                              type="button"
                              onClick={() => setResourcePermissions(res, !allOn)}
                              className="text-[10px] text-sky-600 dark:text-sky-400 hover:underline mt-0.5"
                            >
                              {allOn ? t('Quitar todos') : t('Marcar todos')}
                            </button>
                          </div>
                          <div className="flex items-center flex-wrap gap-1.5">
                            {res.actions.map((act) => {
                              const on = Boolean(resPerms[act.key]);
                              return (
                                <button
                                  key={act.key}
                                  type="button"
                                  onClick={() => togglePermission(res.resource, act.key)}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all flex items-center gap-1 ${
                                    on
                                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-700 dark:text-emerald-300'
                                      : 'border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                                  }`}
                                >
                                  {on && <Check size={11} strokeWidth={3} />}
                                  {act.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Sub-tab 3: Assign Staff */}
              {editorTab === 'ASSIGN' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {selectedRoleId === 'NEW'
                        ? t('Selecciona empleados ahora y se asignarán automáticamente cuando guardes este nuevo rol.')
                        : t('Marca los empleados que tendrán este rol. Sus módulos y permisos se sincronizarán de inmediato.')}
                    </p>
                    {selectedRoleId !== 'NEW' && (
                      <button
                        type="button"
                        disabled={assigning}
                        onClick={handleSaveStaffAssignment}
                        className="btn-primary text-xs py-2 px-4"
                      >
                        {assigning ? <Loader2 size={14} className="animate-spin" /> : <UserCheck size={14} />}
                        {t('Guardar Asignación ({{count}})', { count: assignedStaffIds.length })}
                      </button>
                    )}
                  </div>

                  {staffList.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
                      <Users size={28} className="mx-auto text-slate-400" />
                      <p className="text-sm font-semibold">
                        {t('Todavía no tienes empleados registrados')}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                        {t('Crea tus encargados o vendedores en Configuración y luego asígnales cualquiera de tus roles desde aquí en un clic.')}
                      </p>
                      {currentBusiness && (
                        <Link
                          to={businessPath(currentBusiness.id, 'configuracion')}
                          className="btn-primary inline-flex text-xs py-2 px-4"
                        >
                          {t('Ir a Configuración para crear empleados')}
                        </Link>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="relative">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          value={staffSearch}
                          onChange={(e) => setStaffSearch(e.target.value)}
                          placeholder={t('Buscar empleado por nombre, correo o sede...')}
                          className="input-field pl-8 py-2 text-xs w-full"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[380px] overflow-y-auto pr-1">
                        {filteredStaff.map((emp) => {
                          const checked = assignedStaffIds.includes(emp.id);
                          const hasOtherRole =
                            emp.role_template_id && emp.role_template_id !== selectedRoleId;
                          return (
                            <button
                              key={emp.id}
                              type="button"
                              onClick={() => toggleStaffSelection(emp.id)}
                              className={`text-left p-3 rounded-xl border transition-all flex items-center gap-3 ${
                                checked
                                  ? 'border-violet-500 bg-violet-500/10'
                                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                              }`}
                            >
                              <div
                                className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                                  checked
                                    ? 'bg-violet-600 text-white'
                                    : 'border border-slate-300 dark:border-slate-600'
                                }`}
                              >
                                {checked && <Check size={13} strokeWidth={3} />}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold truncate">
                                  {emp.first_name} {emp.last_name}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                  {emp.email}
                                </p>
                                <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                                  {emp.business_names?.slice(0, 2).map((bn) => (
                                    <span
                                      key={bn}
                                      className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                                    >
                                      {bn}
                                    </span>
                                  ))}
                                  {hasOtherRole && emp.role_template_name && (
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-300">
                                      {t('Actual')}: {emp.role_template_name}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
