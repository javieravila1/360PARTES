import { useEffect, useMemo, useState } from 'react';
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
  ShieldCheck,
  Square,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import apiClient from '../../api/client';
import ModuleQuickGuide from '../../components/ModuleQuickGuide';

interface ModuleMeta {
  key: string;
  label: string;
  category: string;
  description: string;
  default?: boolean;
}

interface PermissionResourceMeta {
  resource: string;
  label: string;
  actions: { key: string; label: string }[];
}

interface GlobalRoleRecord {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  target_scope: 'OWNER' | 'STAFF_BASE' | string;
  enabled_modules: Record<string, boolean>;
  permissions_matrix: Record<string, Record<string, boolean>>;
  is_system: boolean;
  is_active: boolean;
  assigned_owner_ids: string[];
  assigned_count: number;
  created_at?: string | null;
  updated_at?: string | null;
}

interface OwnerSummary {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  businesses_count: number;
  tenant_config?: {
    branding?: {
      brand_name?: string;
    };
  };
}

interface Props {
  owners: OwnerSummary[];
  onRefresh?: () => Promise<void> | void;
}

export default function SuperAdminRolesPanel({ owners, onRefresh }: Props) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [roles, setRoles] = useState<GlobalRoleRecord[]>([]);
  const [modulesCatalog, setModulesCatalog] = useState<ModuleMeta[]>([]);
  const [permissionsCatalog, setPermissionsCatalog] = useState<PermissionResourceMeta[]>([]);

  const [roleSearch, setRoleSearch] = useState('');
  const [ownerSearch, setOwnerSearch] = useState('');
  const [selectedRoleId, setSelectedRoleId] = useState<string | 'NEW'>('NEW');
  const [editorTab, setEditorTab] = useState<'MODULES' | 'PERMISSIONS' | 'ASSIGN'>('MODULES');

  // Form state
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [targetScope, setTargetScope] = useState<'OWNER' | 'STAFF_BASE'>('OWNER');
  const [isActive, setIsActive] = useState(true);
  const [syncAssignedOwners, setSyncAssignedOwners] = useState(true);
  const [enabledModules, setEnabledModules] = useState<Record<string, boolean>>({});
  const [permissionsMatrix, setPermissionsMatrix] = useState<Record<string, Record<string, boolean>>>({});
  const [assignedOwnerIds, setAssignedOwnerIds] = useState<string[]>([]);

  const buildDefaultModules = (catalog: ModuleMeta[], allTrue = false) => {
    const out: Record<string, boolean> = {};
    for (const m of catalog) {
      out[m.key] = allTrue ? true : Boolean(m.default);
    }
    return out;
  };

  const buildDefaultPermissions = (catalog: PermissionResourceMeta[], allTrue = true) => {
    const out: Record<string, Record<string, boolean>> = {};
    for (const res of catalog) {
      out[res.resource] = {};
      for (const act of res.actions) {
        out[res.resource][act.key] = allTrue;
      }
    }
    return out;
  };

  const selectRoleIntoForm = (role: GlobalRoleRecord) => {
    setSelectedRoleId(role.id);
    setName(role.name);
    setCode(role.code);
    setDescription(role.description || '');
    setTargetScope(role.target_scope === 'STAFF_BASE' ? 'STAFF_BASE' : 'OWNER');
    setIsActive(Boolean(role.is_active));
    setSyncAssignedOwners(true);
    setEnabledModules({ ...(role.enabled_modules || {}) });
    const clonedPerms: Record<string, Record<string, boolean>> = {};
    for (const [resKey, actionsMap] of Object.entries(role.permissions_matrix || {})) {
      clonedPerms[resKey] = { ...(actionsMap || {}) };
    }
    setPermissionsMatrix(clonedPerms);
    setAssignedOwnerIds([...(role.assigned_owner_ids || [])]);
  };

  const startNewRole = (modsCatalog = modulesCatalog, permsCatalog = permissionsCatalog) => {
    setSelectedRoleId('NEW');
    setEditorTab('MODULES');
    setName('');
    setCode('');
    setDescription('');
    setTargetScope('OWNER');
    setIsActive(true);
    setSyncAssignedOwners(true);
    setEnabledModules(buildDefaultModules(modsCatalog, false));
    setPermissionsMatrix(buildDefaultPermissions(permsCatalog, true));
    setAssignedOwnerIds([]);
  };

  const loadRoles = async (keepSelectedId?: string) => {
    setLoading(true);
    try {
      const res = await apiClient.get('/superadmin/roles/');
      const nextMods: ModuleMeta[] = res.data?.schema?.modules || [];
      const nextPerms: PermissionResourceMeta[] = res.data?.schema?.permissions || [];
      const nextRoles: GlobalRoleRecord[] = res.data?.roles || [];
      setModulesCatalog(nextMods);
      setPermissionsCatalog(nextPerms);
      setRoles(nextRoles);

      const targetId = keepSelectedId || (selectedRoleId !== 'NEW' ? selectedRoleId : undefined);
      const found = targetId ? nextRoles.find((r) => r.id === targetId) : nextRoles[0];
      if (found) {
        selectRoleIntoForm(found);
      } else {
        startNewRole(nextMods, nextPerms);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudieron cargar los roles globales'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoles();
  }, []);

  const filteredRoles = useMemo(() => {
    const q = roleSearch.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q)
    );
  }, [roles, roleSearch]);

  const filteredOwners = useMemo(() => {
    const q = ownerSearch.trim().toLowerCase();
    if (!q) return owners;
    return owners.filter((o) => {
      const full = `${o.first_name} ${o.last_name} ${o.email} ${o.tenant_config?.branding?.brand_name || ''}`.toLowerCase();
      return full.includes(q);
    });
  }, [owners, ownerSearch]);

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

  const totalAssignedOwners = useMemo(() => {
    const s = new Set<string>();
    for (const r of roles) {
      for (const oid of r.assigned_owner_ids || []) s.add(oid);
    }
    return s.size;
  }, [roles]);

  const toggleModule = (key: string) => {
    setEnabledModules((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const setAllModules = (val: boolean) => {
    const next: Record<string, boolean> = {};
    for (const m of modulesCatalog) next[m.key] = val;
    setEnabledModules(next);
  };

  const setCategoryModules = (catModules: ModuleMeta[], val: boolean) => {
    setEnabledModules((prev) => {
      const next = { ...prev };
      for (const m of catModules) next[m.key] = val;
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
      for (const act of res.actions) nextActions[act.key] = val;
      return { ...prev, [res.resource]: nextActions };
    });
  };

  const setAllPermissions = (val: boolean) => {
    setPermissionsMatrix(buildDefaultPermissions(permissionsCatalog, val));
  };

  const handleDuplicate = (role: GlobalRoleRecord) => {
    setSelectedRoleId('NEW');
    setEditorTab('MODULES');
    setName(`${role.name} (Copia)`);
    setCode(`${role.code}_COPIA`);
    setDescription(role.description || '');
    setTargetScope(role.target_scope === 'STAFF_BASE' ? 'STAFF_BASE' : 'OWNER');
    setIsActive(true);
    setEnabledModules({ ...(role.enabled_modules || {}) });
    const clonedPerms: Record<string, Record<string, boolean>> = {};
    for (const [rk, rv] of Object.entries(role.permissions_matrix || {})) {
      clonedPerms[rk] = { ...(rv || {}) };
    }
    setPermissionsMatrix(clonedPerms);
    setAssignedOwnerIds([]);
    toast.info(t('Rol duplicado en el editor. Ajusta el nombre y guarda para crearlo.'));
  };

  const handleSaveRole = async () => {
    if (name.trim().length < 2) {
      toast.warning(t('Ingresa un nombre válido para el rol'));
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        code: code.trim() || undefined,
        description: description.trim() || null,
        target_scope: targetScope,
        enabled_modules: enabledModules,
        permissions_matrix: permissionsMatrix,
        is_active: isActive,
        sync_assigned_owners: syncAssignedOwners,
      };
      if (selectedRoleId === 'NEW') {
        const res = await apiClient.post('/superadmin/roles/', payload);
        toast.success(t('Rol global creado correctamente'));
        await loadRoles(res.data?.id);
      } else {
        const res = await apiClient.put(`/superadmin/roles/${selectedRoleId}`, payload);
        const synced = res.data?.synced_owners_count || 0;
        toast.success(
          synced > 0
            ? t('Rol actualizado y sincronizado a {{count}} dueño(s)', { count: synced })
            : t('Rol global actualizado correctamente')
        );
        await loadRoles(selectedRoleId);
        if (onRefresh) await onRefresh();
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo guardar el rol global'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRole = async (role: GlobalRoleRecord) => {
    const ok = window.confirm(
      `¿Eliminar el rol global "${role.name}"? Los dueños asignados conservarán sus permisos actuales pero quedarán desvinculados del rol.`
    );
    if (!ok) return;
    setDeletingId(role.id);
    try {
      await apiClient.delete(`/superadmin/roles/${role.id}`);
      toast.success(t('Rol global eliminado'));
      await loadRoles(selectedRoleId === role.id ? undefined : selectedRoleId);
      if (onRefresh) await onRefresh();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo eliminar el rol'));
    } finally {
      setDeletingId(null);
    }
  };

  const toggleOwnerAssignment = (ownerId: string) => {
    setAssignedOwnerIds((prev) =>
      prev.includes(ownerId) ? prev.filter((id) => id !== ownerId) : [...prev, ownerId]
    );
  };

  const handleSaveAssignments = async () => {
    if (selectedRoleId === 'NEW') {
      toast.warning(t('Primero guarda el rol antes de asignarlo a dueños'));
      return;
    }
    setAssigning(true);
    try {
      const res = await apiClient.post(`/superadmin/roles/${selectedRoleId}/assign`, {
        owner_ids: assignedOwnerIds,
        replace_existing: true,
      });
      toast.success(
        t('Asignación guardada: {{count}} dueño(s) ahora usan este rol y sus permisos', {
          count: res.data?.assigned_count ?? assignedOwnerIds.length,
        })
      );
      await loadRoles(selectedRoleId);
      if (onRefresh) await onRefresh();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo asignar el rol a los dueños'));
    } finally {
      setAssigning(false);
    }
  };

  const currentRoleObj = useMemo(
    () => (selectedRoleId === 'NEW' ? null : roles.find((r) => r.id === selectedRoleId) || null),
    [roles, selectedRoleId]
  );

  if (loading) {
    return (
      <div className="floating-container p-10 flex items-center justify-center gap-3 text-slate-500">
        <Loader2 size={20} className="animate-spin text-sky-500" />
        <span className="text-sm">{t('Cargando módulo de Roles y Permisos Globales...')}</span>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <ModuleQuickGuide
        moduleKey="superadmin_roles"
        title="¿Cómo funcionan los Roles Globales de Plataforma?"
        subtitle="Crea perfiles reutilizables de módulos y permisos y asígnalos a uno o varios dueños en 1 clic."
        firstVisitTitle="Módulo de Roles y Permisos Globales"
        firstVisitMessage="En lugar de configurar dueño por dueño a mano, aquí creas perfiles estándar (ej. Comercial, Pro DIAN, Empresarial) y los asignas en bloque. Si editas un rol, puedes propagar el cambio a todos sus dueños."
        aiPrompt="Explícame en 3 pasos cómo organizar roles globales para mis dueños en el Panel SuperAdmin."
        steps={[
          {
            title: 'Crea o edita un perfil global',
            detail: 'Usa los 3 roles base incluidos o pulsa "+ Nuevo Rol" para armar uno a tu medida.',
          },
          {
            title: 'Activa módulos y permisos',
            detail: 'Define exactamente qué módulos y acciones tendrá cualquier dueño que reciba este rol.',
          },
          {
            title: 'Asigna a tus dueños',
            detail: 'Ve a "Asignar a Dueños", selecciona las cuentas y guarda para aplicar los permisos al instante.',
          },
        ]}
      />

      {/* Header + KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="floating-container p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center shrink-0">
            <KeyRound size={20} />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-semibold">
              {t('Roles Globales')}
            </p>
            <p className="text-xl font-bold">{roles.length}</p>
          </div>
        </div>
        <div className="floating-container p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
            <ShieldCheck size={20} />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-semibold">
              {t('Roles Activos')}
            </p>
            <p className="text-xl font-bold">{roles.filter((r) => r.is_active).length}</p>
          </div>
        </div>
        <div className="floating-container p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/15 text-violet-500 flex items-center justify-center shrink-0">
            <UserCheck size={20} />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-semibold">
              {t('Dueños con Rol')}
            </p>
            <p className="text-xl font-bold">{totalAssignedOwners}</p>
          </div>
        </div>
        <div className="floating-container p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
            <Layers size={20} />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 uppercase font-semibold">
              {t('Módulos / Recursos')}
            </p>
            <p className="text-xl font-bold">
              {modulesCatalog.length} / {permissionsCatalog.length}
            </p>
          </div>
        </div>
      </div>

      {/* Master-Detail Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left List: Roles */}
        <div className="xl:col-span-4 floating-container p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold flex items-center gap-2">
                <KeyRound size={16} className="text-sky-500" />
                {t('Catálogo de Roles')}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {t('Crea, edita, elimina y asigna perfiles globales')}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => loadRoles()}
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
              placeholder={t('Buscar rol o código...')}
              className="input-field pl-8 py-2 text-xs w-full"
            />
          </div>

          <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1">
            {filteredRoles.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                {t('No hay roles que coincidan. Crea uno nuevo con el botón superior.')}
              </div>
            ) : (
              filteredRoles.map((r) => {
                const isSelected = selectedRoleId === r.id;
                const modsCount = countEnabledModules(r.enabled_modules);
                const permsCount = countEnabledPermissions(r.permissions_matrix);
                return (
                  <div
                    key={r.id}
                    onClick={() => selectRoleIntoForm(r)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-sky-500 bg-sky-500/10 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white/50 dark:bg-slate-900/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold truncate">{r.name}</span>
                          {!r.is_active && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-500">
                              {t('Inactivo')}
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] font-mono text-sky-600 dark:text-sky-400 mt-0.5">
                          {r.code}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(r)}
                          title={t('Duplicar rol')}
                          className="p-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 text-slate-500"
                        >
                          <Copy size={13} />
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === r.id}
                          onClick={() => handleDeleteRole(r)}
                          title={t('Eliminar rol')}
                          className="p-1.5 rounded-lg hover:bg-rose-500/15 text-rose-500 disabled:opacity-50"
                        >
                          {deletingId === r.id ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}
                        </button>
                      </div>
                    </div>

                    {r.description && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">
                        {r.description}
                      </p>
                    )}

                    <div className="flex items-center flex-wrap gap-1.5 mt-2.5">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                        {modsCount} {t('módulos')}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                        {permsCount} {t('permisos')}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300 font-semibold">
                        {r.assigned_count} {r.assigned_count === 1 ? t('dueño') : t('dueños')}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Detail: Editor & Assignment */}
        <div className="xl:col-span-8 floating-container p-5 space-y-5">
          {/* Top Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-sky-500">
                {selectedRoleId === 'NEW' ? t('Creando nuevo perfil') : t('Editando rol global')}
              </span>
              <h3 className="text-base font-bold mt-0.5">
                {selectedRoleId === 'NEW' ? t('Nuevo Rol y Matriz de Permisos') : name || currentRoleObj?.name}
              </h3>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {currentRoleObj && (
                <button
                  type="button"
                  onClick={() => setEditorTab('ASSIGN')}
                  className="px-3 py-2 rounded-xl text-xs font-semibold border border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-300 hover:bg-violet-500/20 flex items-center gap-1.5"
                >
                  <Users size={14} />
                  {t('Asignar a Dueños')} ({currentRoleObj.assigned_count})
                </button>
              )}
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

          {/* Basic Fields */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {t('Nombre del Rol')} *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('Ej: Dueño Pro Facturación')}
                className="input-field w-full text-xs py-2"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {t('Código Único')}
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder={t('AUTO (Ej: OWNER_PRO)')}
                className="input-field w-full text-xs py-2 font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {t('Alcance del Rol')}
              </label>
              <select
                value={targetScope}
                onChange={(e) => setTargetScope(e.target.value as 'OWNER' | 'STAFF_BASE')}
                className="input-field w-full text-xs py-2"
              >
                <option value="OWNER">{t('Dueños / Tenants')}</option>
                <option value="STAFF_BASE">{t('Plantilla Base de Empleados')}</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                {t('Descripción')}
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t('Describe qué abarca este rol y para qué tipo de negocio está pensado...')}
                className="input-field w-full text-xs py-2"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-1">
            <label className="inline-flex items-center gap-2 text-xs cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
              />
              <span>{t('Rol activo y disponible')}</span>
            </label>
            {currentRoleObj && currentRoleObj.assigned_count > 0 && (
              <label className="inline-flex items-center gap-2 text-xs cursor-pointer select-none text-amber-600 dark:text-amber-400 font-medium">
                <input
                  type="checkbox"
                  checked={syncAssignedOwners}
                  onChange={(e) => setSyncAssignedOwners(e.target.checked)}
                  className="rounded border-amber-400 text-amber-600 focus:ring-amber-500"
                />
                <span>
                  {t('Propagar estos módulos y permisos a los {{count}} dueño(s) asignados al guardar', {
                    count: currentRoleObj.assigned_count,
                  })}
                </span>
              </label>
            )}
          </div>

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
              disabled={selectedRoleId === 'NEW'}
              onClick={() => setEditorTab('ASSIGN')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-40 ${
                editorTab === 'ASSIGN'
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Users size={14} />
              {t('Asignar a Dueños')} ({assignedOwnerIds.length})
            </button>
          </div>

          {/* Sub-tab 1: Modules */}
          {editorTab === 'MODULES' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t('Activa o desactiva los módulos habilitados para este rol global.')}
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
                    <Square size={13} /> {t('Desactivar todos')}
                  </button>
                </div>
              </div>

              <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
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

          {/* Sub-tab 2: Granular Permissions */}
          {editorTab === 'PERMISSIONS' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t('Define qué acciones exactas (Ver, Crear, Editar, Eliminar, Anular, etc.) permite este rol.')}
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

              <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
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

          {/* Sub-tab 3: Assign to Owners */}
          {editorTab === 'ASSIGN' && selectedRoleId !== 'NEW' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t(
                    'Selecciona los dueños a los que deseas aplicar este rol. Al guardar la asignación, recibirán inmediatamente los módulos y permisos configurados.'
                  )}
                </p>
                <button
                  type="button"
                  disabled={assigning}
                  onClick={handleSaveAssignments}
                  className="btn-primary text-xs py-2 px-4"
                >
                  {assigning ? <Loader2 size={14} className="animate-spin" /> : <UserCheck size={14} />}
                  {t('Aplicar a {{count}} Dueño(s)', { count: assignedOwnerIds.length })}
                </button>
              </div>

              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={ownerSearch}
                  onChange={(e) => setOwnerSearch(e.target.value)}
                  placeholder={t('Filtrar dueño por nombre, marca o correo...')}
                  className="input-field pl-8 py-2 text-xs w-full"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[400px] overflow-y-auto pr-1">
                {filteredOwners.map((owner) => {
                  const checked = assignedOwnerIds.includes(owner.id);
                  const brand = owner.tenant_config?.branding?.brand_name || `${owner.first_name} ${owner.last_name}`;
                  return (
                    <button
                      key={owner.id}
                      type="button"
                      onClick={() => toggleOwnerAssignment(owner.id)}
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
                        <p className="text-xs font-bold truncate">{brand}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {owner.first_name} {owner.last_name} · {owner.email}
                        </p>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                        {owner.businesses_count} {t('sedes')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
