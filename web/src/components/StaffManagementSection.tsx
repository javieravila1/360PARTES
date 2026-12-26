import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import { toast } from 'react-toastify';
import { SideDrawer } from './SideDrawer';
import {
  Users,
  UserPlus,
  Edit2,
  Trash2,
  ShieldCheck,
  Store,
  X,
  Eye,
  EyeOff,
  CheckCircle2,
  Ban,
  Layers,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface StaffMember {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string | null;
  is_active: boolean;
  role: string;
  business_ids: string[];
  business_names: string[];
  has_all_businesses: boolean;
  enabled_modules?: Record<string, boolean>;
  permissions_matrix?: Record<string, Record<string, boolean>>;
  has_business_access?: boolean;
  created_at?: string | null;
}

interface OwnerBusiness {
  id: string;
  name: string;
}

interface StaffSchema {
  modules: { key: string; label: string; category: string; description: string }[];
  permissions: { resource: string; label: string; actions: { key: string; label: string }[] }[];
  presets: {
    key: string;
    label: string;
    description: string;
    enabled_modules: Record<string, boolean>;
    permissions_matrix: Record<string, Record<string, boolean>>;
  }[];
}

export default function StaffManagementSection({ onClose }: { onClose?: () => void } = {}) {
  const { t } = useTranslation();
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [businesses, setBusinesses] = useState<OwnerBusiness[]>([]);
  const [schema, setSchema] = useState<StaffSchema>({ modules: [], permissions: [], presets: [] });
  const [customTemplates, setCustomTemplates] = useState<
    { id: string; name: string; description?: string | null; enabled_modules: Record<string, boolean>; permissions_matrix: Record<string, Record<string, boolean>> }[]
  >([]);
  const [defaultEmployeePolicy, setDefaultEmployeePolicy] = useState<{
    default_modules: Record<string, boolean>;
    default_permissions: Record<string, Record<string, boolean>>;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [modalTab, setModalTab] = useState<'account' | 'modules' | 'permissions'>('account');
  const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);
  const [deletingStaff, setDeletingStaff] = useState<StaffMember | null>(null);
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    is_active: true,
    all_businesses: true,
    business_ids: [] as string[],
    enabled_modules: { availability: true } as Record<string, boolean>,
    permissions_matrix: {} as Record<string, Record<string, boolean>>,
  });

  const buildEmptyModules = (sch: StaffSchema, defaults: Record<string, boolean> = { availability: true }) => {
    const out: Record<string, boolean> = {};
    for (const m of sch.modules) {
      out[m.key] = Boolean(defaults[m.key]);
    }
    return out;
  };

  const buildEmptyPerms = (
    sch: StaffSchema,
    defaults: Record<string, Record<string, boolean>> = {}
  ) => {
    const out: Record<string, Record<string, boolean>> = {};
    for (const r of sch.permissions) {
      out[r.resource] = {};
      for (const a of r.actions) {
        out[r.resource][a.key] = Boolean(defaults[r.resource]?.[a.key]);
      }
    }
    return out;
  };

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [staffRes, bizRes, schemaRes, policyRes] = await Promise.all([
        apiClient.get<StaffMember[]>('/staff/'),
        apiClient.get('/businesses/'),
        apiClient.get<StaffSchema>('/staff/schema'),
        apiClient.get('/staff/employee-policy').catch(() => ({ data: null })),
      ]);
      setStaffList(staffRes.data);
      setSchema(schemaRes.data);
      if (policyRes.data) {
        setCustomTemplates(policyRes.data.role_templates || []);
        setDefaultEmployeePolicy(policyRes.data.policy || null);
      }
      setBusinesses(
        bizRes.data
          .filter((item: any) => item.role === 'OWNER' || item.role === 'SUPERADMIN')
          .map((item: any) => ({ id: item.business.id, name: item.business.name }))
          .sort((a: OwnerBusiness, b: OwnerBusiness) => a.name.localeCompare(b.name, 'es'))
      );
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('Error al cargar encargados'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const openCreate = () => {
    setEditingStaff(null);
    setModalTab('account');
    setShowPassword(false);
    setForm({
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      password: '',
      is_active: true,
      all_businesses: true,
      business_ids: businesses.map((b) => b.id),
      enabled_modules: buildEmptyModules(
        schema,
        defaultEmployeePolicy?.default_modules || { availability: true }
      ),
      permissions_matrix: buildEmptyPerms(
        schema,
        defaultEmployeePolicy?.default_permissions || {}
      ),
    });
    setShowModal(true);
  };

  const openEdit = (member: StaffMember) => {
    setEditingStaff(member);
    setModalTab('account');
    setShowPassword(false);
    setForm({
      first_name: member.first_name,
      last_name: member.last_name,
      email: member.email,
      phone: member.phone || '',
      password: '',
      is_active: member.is_active,
      all_businesses: member.has_all_businesses,
      business_ids: member.business_ids || [],
      enabled_modules: buildEmptyModules(schema, member.enabled_modules || { availability: true }),
      permissions_matrix: buildEmptyPerms(schema, member.permissions_matrix || {}),
    });
    setShowModal(true);
  };

  const applyPreset = (preset: StaffSchema['presets'][number]) => {
    setForm((prev) => ({
      ...prev,
      enabled_modules: buildEmptyModules(schema, preset.enabled_modules),
      permissions_matrix: buildEmptyPerms(schema, preset.permissions_matrix),
    }));
    toast.info(t('Perfil "{{v0}}" aplicado', { v0: preset.label }));
  };

  const toggleBusiness = (bid: string) => {
    setForm((prev) => {
      const exists = prev.business_ids.includes(bid);
      const next = exists ? prev.business_ids.filter((id) => id !== bid) : [...prev.business_ids, bid];
      return { ...prev, business_ids: next };
    });
  };

  const toggleModule = (modKey: string) => {
    setForm((prev) => ({
      ...prev,
      enabled_modules: { ...prev.enabled_modules, [modKey]: !prev.enabled_modules[modKey] },
    }));
  };

  const togglePermission = (resource: string, action: string) => {
    setForm((prev) => ({
      ...prev,
      permissions_matrix: {
        ...prev.permissions_matrix,
        [resource]: {
          ...(prev.permissions_matrix[resource] || {}),
          [action]: !prev.permissions_matrix[resource]?.[action],
        },
      },
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.all_businesses && form.business_ids.length === 0) {
      toast.warning(t('Selecciona al menos un negocio o marca "Todos mis negocios"'));
      return;
    }
    if (!editingStaff && form.password.length < 6) {
      toast.warning(t('La contraseña debe tener al menos 6 caracteres'));
      return;
    }

    setSaving(true);
    try {
      if (editingStaff) {
        await apiClient.put(`/staff/${editingStaff.id}`, {
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || null,
          is_active: form.is_active,
          new_password: form.password.trim() || null,
          all_businesses: form.all_businesses,
          business_ids: form.all_businesses ? [] : form.business_ids,
          enabled_modules: form.enabled_modules,
          permissions_matrix: form.permissions_matrix,
        });
        toast.success(t('Encargado y permisos actualizados'));
      } else {
        await apiClient.post('/staff/', {
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || null,
          password: form.password.trim(),
          all_businesses: form.all_businesses,
          business_ids: form.all_businesses ? [] : form.business_ids,
          enabled_modules: form.enabled_modules,
          permissions_matrix: form.permissions_matrix,
        });
        toast.success(t('Encargado creado con permisos personalizados'));
      }
      setShowModal(false);
      fetchAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('Error al guardar encargado'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingStaff) return;
    try {
      await apiClient.delete(`/staff/${deletingStaff.id}`);
      toast.success(t('Encargado eliminado'));
      setDeletingStaff(null);
      fetchAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('Error al eliminar encargado'));
    }
  };

  return (
    <div className="floating-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div
            className="p-2.5 rounded-lg text-white"
            style={{ backgroundColor: 'var(--brand-primary)' }}
          >
            <Users size={20} />
          </div>
          <div>
            <h2 className="text-base font-semibold">{t('Encargados y Parametrización de Permisos')}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
               {t('Define exactamente qué módulos, acciones y negocios puede usar cada colaborador.')} </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={openCreate} className="btn-primary text-xs px-3.5 py-2">
            <UserPlus size={15} />  {t('Nuevo Encargado')} </button>
          {onClose && (
            <button onClick={onClose} className="btn-secondary p-2">
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="py-10 text-center text-sm text-slate-500">{t('Cargando encargados...')}</div>
      ) : staffList.length === 0 ? (
        <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-lg py-10 px-6 text-center">
          <ShieldCheck size={32} className="mx-auto text-slate-400 mb-2" />
          <p className="text-sm font-medium">{t('Aún no has creado ningún encargado')}</p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
             {t('Puedes crear encargados de solo consulta, cajeros, bodegueros o administradores de sucursal con permisos a la medida.')} </p>
        </div>
      ) : (
        <div className="space-y-3">
          {staffList.map((member) => {
            const activeMods = Object.entries(member.enabled_modules || {})
              .filter(([, v]) => Boolean(v))
              .map(([k]) => schema.modules.find((m) => m.key === k)?.label || k);
            return (
              <div
                key={member.id}
                className="p-4 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm">
                      {member.first_name} {member.last_name}
                    </span>
                    <span
                      className={`erp-badge ${
                        member.is_active
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {member.is_active ? <CheckCircle2 size={10} /> : <Ban size={10} />}
                      {member.is_active ? t('Activo') : t('Inactivo')}
                    </span>
                    <span className="erp-badge bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {member.has_business_access ? t('{{v0}} módulos', { v0: activeMods.length }) : t('Solo consulta')}
                    </span>
                  </div>
                  <div className="text-xs font-mono-num text-slate-500">{member.email}</div>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                      <Store size={11} />
                      {member.has_all_businesses
                        ? t('Todos los negocios')
                        : t('{{v0}} negocio(s)', { v0: member.business_names.length })}
                    </span>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    {activeMods.slice(0, 4).map((label) => (
                      <span
                        key={label}
                        className="text-[10.5px] px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                      >
                        {label}
                      </span>
                    ))}
                    {activeMods.length > 4 && (
                      <span className="text-[10.5px] text-slate-400">+{activeMods.length - 4}  {t('más')}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => openEdit(member)}
                    className="btn-secondary text-xs px-3 py-1.5"
                    title={t('Editar datos y permisos')}
                  >
                    <Edit2 size={13} />  {t('Permisos / Editar')} </button>
                  <button
                    onClick={() => setDeletingStaff(member)}
                    className="p-2 rounded-md border border-rose-200 dark:border-rose-900/60 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                    title={t('Eliminar')}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Drawer Crear / Editar Encargado con Matriz de Módulos y Permisos */}
      <SideDrawer
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editingStaff ? `Configurar Encargado — ${editingStaff.first_name}` : t('Nuevo Encargado')}
        subtitle={t('Asigna negocios, selecciona un perfil rápido o personaliza cada módulo y acción')}
        size="xl"
        footer={
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
               {t('Cancelar')} </button>
            <button type="submit" form="staff-member-form" disabled={saving} className="btn-primary disabled:opacity-50">
              {saving ? t('Guardando...') : editingStaff ? t('Guardar cambios') : t('Crear encargado')}
            </button>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Sub-tabs */}
          <div className="border-b border-slate-200 dark:border-slate-800 flex gap-2 -mt-2">
            {[
              { k: 'account', label: t('Datos y Negocios'), icon: Users },
              { k: 'modules', label: t('Módulos habilitados'), icon: Layers },
              { k: 'permissions', label: t('Matriz de Permisos'), icon: KeyRound },
            ].map((t) => {
              const Icon = t.icon;
              const active = modalTab === t.k;
              return (
                <button
                  key={t.k}
                  type="button"
                  onClick={() => setModalTab(t.k as any)}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition cursor-pointer ${
                    active
                      ? 'border-current text-slate-900 dark:text-white'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                  style={active ? { color: 'var(--brand-primary)' } : undefined}
                >
                  <Icon size={14} /> {t.label}
                </button>
              );
            })}
          </div>

          <form id="staff-member-form" onSubmit={handleSave} className="space-y-5">
            {/* Perfiles rápidos y plantillas propias del dueño */}
            {(schema.presets.length > 0 || customTemplates.length > 0) && modalTab !== 'account' && (
              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                  <Sparkles size={12} />  {t('Perfiles rápidos y plantillas propias (1 clic)')} </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {schema.presets.map((pr) => (
                    <button
                      key={pr.key}
                      type="button"
                      onClick={() => applyPreset(pr)}
                      className="text-left p-2.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-400 transition cursor-pointer"
                    >
                      <div className="text-xs font-semibold">{t(pr.label)}</div>
                      <div className="text-[10.5px] text-slate-500 mt-0.5 line-clamp-2">{t(pr.description)}</div>
                    </button>
                  ))}
                  {customTemplates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() =>
                        applyPreset({
                          key: tpl.id,
                          label: tpl.name,
                          description: tpl.description || 'Plantilla propia',
                          enabled_modules: tpl.enabled_modules,
                          permissions_matrix: tpl.permissions_matrix,
                        })
                      }
                      className="text-left p-2.5 rounded border border-sky-500/35 bg-sky-500/[0.06] hover:border-sky-500 transition cursor-pointer"
                    >
                      <div className="text-xs font-semibold text-sky-700 dark:text-sky-300">{tpl.name}</div>
                      <div className="text-[10.5px] text-slate-500 mt-0.5 line-clamp-2">
                        {tpl.description || t('Plantilla personalizada del dueño')}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {modalTab === 'account' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="label-field">{t('Nombre *')}</label>
                    <input
                      required
                      value={form.first_name}
                      onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">{t('Apellido *')}</label>
                    <input
                      required
                      value={form.last_name}
                      onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">{t('Correo electrónico *')}</label>
                    <input
                      required
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">{t('Teléfono')}</label>
                    <input
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label-field">
                      {editingStaff ? t('Nueva contraseña (opcional)') : t('Contraseña *')}
                    </label>
                    <div className="relative">
                      <input
                        required={!editingStaff}
                        type={showPassword ? 'text' : 'password'}
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        className="input-field pr-10"
                        placeholder={editingStaff ? t('Dejar vacío para mantener') : t('Mínimo 6 caracteres')}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-400"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                </div>

                {editingStaff && (
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.is_active}
                      onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    />
                    <span>{t('Cuenta activa')}</span>
                  </label>
                )}

                <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
                  <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.all_businesses}
                      onChange={(e) => setForm({ ...form, all_businesses: e.target.checked })}
                    />
                    <span>{t('Acceso a todos mis negocios actuales y futuros')}</span>
                  </label>

                  {!form.all_businesses && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-52 overflow-y-auto p-2 rounded border border-slate-200 dark:border-slate-700">
                      {businesses.map((b) => {
                        const checked = form.business_ids.includes(b.id);
                        return (
                          <label
                            key={b.id}
                            className={`flex items-center gap-2 p-2 rounded text-xs cursor-pointer border ${
                              checked
                                ? 'border-blue-500/50 bg-blue-500/5 font-medium'
                                : 'border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleBusiness(b.id)}
                            />
                            <span className="truncate">{b.name}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {modalTab === 'modules' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {schema.modules.map((m) => {
                  const active = Boolean(form.enabled_modules[m.key]);
                  return (
                    <label
                      key={m.key}
                      className={`p-3 rounded-lg border cursor-pointer flex items-start justify-between gap-3 transition ${
                        active
                          ? 'border-emerald-500/50 bg-emerald-500/5'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold">{t(m.label)}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{t(m.description)}</div>
                      </div>
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={() => toggleModule(m.key)}
                        className="mt-1"
                      />
                    </label>
                  );
                })}
              </div>
            )}

            {modalTab === 'permissions' && (
              <div className="space-y-3">
                {schema.permissions.map((res) => (
                  <div
                    key={res.resource}
                    className="p-3 rounded-lg border border-slate-200 dark:border-slate-700 space-y-2"
                  >
                    <div className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      {t(res.label)}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {res.actions.map((act) => {
                        const ok = Boolean(form.permissions_matrix[res.resource]?.[act.key]);
                        return (
                          <label
                            key={act.key}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs cursor-pointer border transition ${
                              ok
                                ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-medium'
                                : 'border-slate-200 dark:border-slate-700 text-slate-500'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={ok}
                              onChange={() => togglePermission(res.resource, act.key)}
                            />
                            {t(act.label)}
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </form>
        </div>
      </SideDrawer>

      {/* Confirmar eliminación */}
      <SideDrawer
        open={!!deletingStaff}
        onClose={() => setDeletingStaff(null)}
        title={t('Eliminar encargado')}
        subtitle={t('Confirmación de revocación de acceso')}
        size="sm"
        footer={
          <div className="flex justify-end gap-2.5">
            <button onClick={() => setDeletingStaff(null)} className="btn-secondary">{t('Cancelar')}</button>
            <button
              onClick={handleDelete}
              className="px-4 py-2 rounded-md bg-rose-600 text-white text-sm font-medium hover:bg-rose-700 cursor-pointer"
            >
               {t('Eliminar')} </button>
          </div>
        }
      >
        {deletingStaff && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25">
            <div className="w-10 h-10 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <Trash2 size={20} />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
               {t('¿Seguro que deseas eliminar a')} <strong className="text-slate-900 dark:text-white">{deletingStaff.first_name} {deletingStaff.last_name}</strong>{t('? Perderá acceso inmediato a la plataforma.')} </p>
          </div>
        )}
      </SideDrawer>
    </div>
  );
}
