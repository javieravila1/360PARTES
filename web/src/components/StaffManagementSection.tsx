import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import { toast } from 'react-toastify';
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
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [businesses, setBusinesses] = useState<OwnerBusiness[]>([]);
  const [schema, setSchema] = useState<StaffSchema>({ modules: [], permissions: [], presets: [] });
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
      const [staffRes, bizRes, schemaRes] = await Promise.all([
        apiClient.get<StaffMember[]>('/staff/'),
        apiClient.get('/businesses/'),
        apiClient.get<StaffSchema>('/staff/schema'),
      ]);
      setStaffList(staffRes.data);
      setSchema(schemaRes.data);
      setBusinesses(
        bizRes.data
          .filter((item: any) => item.role === 'OWNER' || item.role === 'SUPERADMIN')
          .map((item: any) => ({ id: item.business.id, name: item.business.name }))
          .sort((a: OwnerBusiness, b: OwnerBusiness) => a.name.localeCompare(b.name, 'es'))
      );
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || 'Error al cargar encargados');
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
      enabled_modules: buildEmptyModules(schema, { availability: true }),
      permissions_matrix: buildEmptyPerms(schema, {}),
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
    toast.info(`Perfil "${preset.label}" aplicado`);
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
      toast.warning('Selecciona al menos un negocio o marca "Todos mis negocios"');
      return;
    }
    if (!editingStaff && form.password.length < 6) {
      toast.warning('La contraseña debe tener al menos 6 caracteres');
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
        toast.success('Encargado y permisos actualizados');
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
        toast.success('Encargado creado con permisos personalizados');
      }
      setShowModal(false);
      fetchAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Error al guardar encargado');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingStaff) return;
    try {
      await apiClient.delete(`/staff/${deletingStaff.id}`);
      toast.success('Encargado eliminado');
      setDeletingStaff(null);
      fetchAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Error al eliminar encargado');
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
            <h2 className="text-base font-semibold">Encargados y Parametrización de Permisos</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Define exactamente qué módulos, acciones y negocios puede usar cada colaborador.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={openCreate} className="btn-primary text-xs px-3.5 py-2">
            <UserPlus size={15} /> Nuevo Encargado
          </button>
          {onClose && (
            <button onClick={onClose} className="btn-secondary p-2">
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="py-10 text-center text-sm text-slate-500">Cargando encargados...</div>
      ) : staffList.length === 0 ? (
        <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-lg py-10 px-6 text-center">
          <ShieldCheck size={32} className="mx-auto text-slate-400 mb-2" />
          <p className="text-sm font-medium">Aún no has creado ningún encargado</p>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Puedes crear encargados de solo consulta, cajeros, bodegueros o administradores de sucursal con permisos a la medida.
          </p>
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
                      {member.is_active ? 'Activo' : 'Inactivo'}
                    </span>
                    <span className="erp-badge bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {member.has_business_access ? `${activeMods.length} módulos` : 'Solo consulta'}
                    </span>
                  </div>
                  <div className="text-xs font-mono-num text-slate-500">{member.email}</div>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                      <Store size={11} />
                      {member.has_all_businesses
                        ? 'Todos los negocios'
                        : `${member.business_names.length} negocio(s)`}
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
                      <span className="text-[10.5px] text-slate-400">+{activeMods.length - 4} más</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => openEdit(member)}
                    className="btn-secondary text-xs px-3 py-1.5"
                    title="Editar datos y permisos"
                  >
                    <Edit2 size={13} /> Permisos / Editar
                  </button>
                  <button
                    onClick={() => setDeletingStaff(member)}
                    className="p-2 rounded-md border border-rose-200 dark:border-rose-900/60 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                    title="Eliminar"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Crear / Editar Encargado con Matriz de Módulos y Permisos */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="floating-container w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold">
                  {editingStaff ? `Configurar Encargado — ${editingStaff.first_name}` : 'Nuevo Encargado'}
                </h3>
                <p className="text-xs text-slate-500">
                  Asigna negocios, selecciona un perfil rápido o personaliza cada módulo y acción.
                </p>
              </div>
              <button onClick={() => setShowModal(false)} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800">
                <X size={18} />
              </button>
            </div>

            {/* Sub-tabs */}
            <div className="px-5 pt-3 border-b border-slate-200 dark:border-slate-800 flex gap-2">
              {[
                { k: 'account', label: 'Datos y Negocios', icon: Users },
                { k: 'modules', label: 'Módulos habilitados', icon: Layers },
                { k: 'permissions', label: 'Matriz de Permisos', icon: KeyRound },
              ].map((t) => {
                const Icon = t.icon;
                const active = modalTab === t.k;
                return (
                  <button
                    key={t.k}
                    type="button"
                    onClick={() => setModalTab(t.k as any)}
                    className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition ${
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

            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Perfiles rápidos visibles siempre en pestañas módulos/permisos */}
              {schema.presets.length > 0 && modalTab !== 'account' && (
                <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                    <Sparkles size={12} /> Perfiles rápidos (1 clic)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {schema.presets.map((pr) => (
                      <button
                        key={pr.key}
                        type="button"
                        onClick={() => applyPreset(pr)}
                        className="text-left p-2.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-400 transition"
                      >
                        <div className="text-xs font-semibold">{pr.label}</div>
                        <div className="text-[10.5px] text-slate-500 mt-0.5 line-clamp-2">{pr.description}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {modalTab === 'account' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="label-field">Nombre *</label>
                      <input
                        required
                        value={form.first_name}
                        onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-field">Apellido *</label>
                      <input
                        required
                        value={form.last_name}
                        onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-field">Correo electrónico *</label>
                      <input
                        required
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="label-field">Teléfono</label>
                      <input
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="label-field">
                        {editingStaff ? 'Nueva contraseña (opcional)' : 'Contraseña *'}
                      </label>
                      <div className="relative">
                        <input
                          required={!editingStaff}
                          type={showPassword ? 'text' : 'password'}
                          value={form.password}
                          onChange={(e) => setForm({ ...form, password: e.target.value })}
                          className="input-field pr-10"
                          placeholder={editingStaff ? 'Dejar vacío para mantener' : 'Mínimo 6 caracteres'}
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
                      <span>Cuenta activa</span>
                    </label>
                  )}

                  <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
                    <label className="flex items-center gap-2 text-sm font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.all_businesses}
                        onChange={(e) => setForm({ ...form, all_businesses: e.target.checked })}
                      />
                      <span>Acceso a todos mis negocios actuales y futuros</span>
                    </label>

                    {!form.all_businesses && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto p-2 rounded border border-slate-200 dark:border-slate-700">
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
                          <div className="text-xs font-semibold">{m.label}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{m.description}</div>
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
                        {res.label}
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
                              {act.label}
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">
                  Cancelar
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Guardando...' : editingStaff ? 'Guardar cambios' : 'Crear encargado'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmar eliminación */}
      {deletingStaff && (
        <div className="fixed inset-0 bg-slate-950/60 flex items-center justify-center z-50 p-4">
          <div className="floating-container p-6 w-full max-w-sm space-y-4">
            <h3 className="text-base font-semibold">Eliminar encargado</h3>
            <p className="text-sm text-slate-500">
              ¿Seguro que deseas eliminar a <strong>{deletingStaff.first_name} {deletingStaff.last_name}</strong>? Perderá acceso inmediato.
            </p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setDeletingStaff(null)} className="btn-secondary">Cancelar</button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 rounded-md bg-rose-600 text-white text-sm font-medium hover:bg-rose-700"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
