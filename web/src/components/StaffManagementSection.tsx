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
  created_at?: string | null;
}

interface OwnerBusiness {
  id: string;
  name: string;
}

export default function StaffManagementSection({ onClose }: { onClose?: () => void } = {}) {
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [businesses, setBusinesses] = useState<OwnerBusiness[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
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
  });

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [staffRes, bizRes] = await Promise.all([
        apiClient.get<StaffMember[]>('/staff/'),
        apiClient.get('/businesses/'),
      ]);
      setStaffList(staffRes.data);
      setBusinesses(
        bizRes.data
          .filter((item: any) => item.role === 'OWNER')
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
    });
    setShowModal(true);
  };

  const openEdit = (member: StaffMember) => {
    setEditingStaff(member);
    setShowPassword(false);
    setForm({
      first_name: member.first_name,
      last_name: member.last_name,
      email: member.email,
      phone: member.phone || '',
      password: '',
      is_active: member.is_active,
      all_businesses: member.has_all_businesses,
      business_ids: member.business_ids,
    });
    setShowModal(true);
  };

  const toggleBusinessSelection = (bid: string) => {
    setForm((prev) => {
      const exists = prev.business_ids.includes(bid);
      const nextIds = exists ? prev.business_ids.filter((id) => id !== bid) : [...prev.business_ids, bid];
      return {
        ...prev,
        all_businesses: nextIds.length === businesses.length,
        business_ids: nextIds,
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.all_businesses && form.business_ids.length === 0) {
      toast.warning('Selecciona al menos un negocio para el encargado');
      return;
    }
    if (!editingStaff && form.password.length < 6) {
      toast.warning('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    if (editingStaff && form.password && form.password.length < 6) {
      toast.warning('La nueva contraseña debe tener al menos 6 caracteres');
      return;
    }

    setSaving(true);
    try {
      if (editingStaff) {
        const payload: any = {
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || null,
          is_active: form.is_active,
          all_businesses: form.all_businesses,
          business_ids: form.all_businesses ? businesses.map((b) => b.id) : form.business_ids,
        };
        if (form.password.trim()) {
          payload.new_password = form.password.trim();
        }
        await apiClient.put(`/staff/${editingStaff.id}`, payload);
        toast.success('Encargado actualizado correctamente');
      } else {
        await apiClient.post('/staff/', {
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || null,
          password: form.password.trim(),
          all_businesses: form.all_businesses,
          business_ids: form.all_businesses ? businesses.map((b) => b.id) : form.business_ids,
        });
        toast.success('Encargado creado correctamente');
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
    setSaving(true);
    try {
      await apiClient.delete(`/staff/${deletingStaff.id}`);
      toast.success('Encargado eliminado');
      setDeletingStaff(null);
      fetchAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Error al eliminar encargado');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 md:col-span-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <Users size={24} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">
              Encargados / Ayudantes (Solo Consulta)
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Crea usuarios que únicamente pueden consultar disponibilidad y precios de venta en tiempo real
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm transition shadow-sm cursor-pointer whitespace-nowrap"
          >
            <UserPlus size={18} /> Nuevo Encargado
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-500 hover:text-slate-800 dark:text-slate-300 dark:hover:text-white transition cursor-pointer"
              title="Cerrar"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="py-8 text-center text-sm text-slate-400">Cargando encargados...</div>
      ) : staffList.length === 0 ? (
        <div className="py-10 px-4 text-center rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-dashed border-slate-200 dark:border-slate-700">
          <ShieldCheck size={32} className="mx-auto text-slate-400 mb-2" />
          <p className="font-semibold text-slate-700 dark:text-slate-200 text-sm">
            Aún no has creado ningún encargado
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
            Los encargados solo ven el stock disponible, precios de venta, marcas y categorías en Web y Móvil, sin acceso a ventas, costos ni reportes financieros.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {staffList.map((member) => (
            <div
              key={member.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-700"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-800 dark:text-white">
                    {member.first_name} {member.last_name}
                  </span>
                  {member.is_active ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                      <CheckCircle2 size={11} /> Activo
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400">
                      <Ban size={11} /> Suspendido
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {member.email}
                  {member.phone ? ` · ${member.phone}` : ''}
                </p>
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <Store size={12} className="text-indigo-500" />
                  {member.has_all_businesses ? (
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      Todos los negocios ({member.business_ids.length})
                    </span>
                  ) : (
                    <span className="text-xs text-slate-600 dark:text-slate-300">
                      {member.business_names.join(', ')}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => openEdit(member)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-500 hover:text-indigo-600 transition cursor-pointer"
                >
                  <Edit2 size={14} /> Editar
                </button>
                <button
                  onClick={() => setDeletingStaff(member)}
                  className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition cursor-pointer"
                  title="Eliminar encargado"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Crear / Editar Encargado */}
      {showModal && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-lg max-h-[90vh] overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                  {editingStaff ? 'Editar Encargado' : 'Nuevo Encargado'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Rol de solo consulta: ve stock, marcas, categorías y precios de venta
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Nombre
                  </label>
                  <input
                    required
                    value={form.first_name}
                    onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                    placeholder="Ej. Carlos"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 dark:text-white p-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Apellido
                  </label>
                  <input
                    required
                    value={form.last_name}
                    onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                    placeholder="Ej. Pérez"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 dark:text-white p-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Correo electrónico (para iniciar sesión)
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="encargado@correo.com"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 dark:text-white p-2.5 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Teléfono (opcional)
                  </label>
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="300 000 0000"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 dark:text-white p-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="relative">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    {editingStaff ? 'Nueva contraseña (opcional)' : 'Contraseña'}
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required={!editingStaff}
                    minLength={editingStaff ? undefined : 6}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder={editingStaff ? 'Dejar vacío para mantener' : 'Mínimo 6 caracteres'}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 dark:text-white p-2.5 pr-9 text-sm outline-none focus:border-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-8 text-slate-400"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {editingStaff && (
                <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="w-4 h-4 rounded text-emerald-600"
                  />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Cuenta activa (desmarca para suspender temporalmente el acceso)
                  </span>
                </label>
              )}

              <div className="pt-2 border-t border-slate-100 dark:border-slate-700 space-y-2.5">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.all_businesses}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        all_businesses: e.target.checked,
                        business_ids: e.target.checked ? businesses.map((b) => b.id) : [],
                      })
                    }
                    className="w-4 h-4 rounded text-indigo-600"
                  />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Acceso a TODOS mis negocios ({businesses.length}) — recomendado
                  </span>
                </label>

                {!form.all_businesses && (
                  <div className="grid grid-cols-2 gap-2 max-h-44 overflow-y-auto p-2 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                    {businesses.map((b) => (
                      <label
                        key={b.id}
                        className="flex items-center gap-2 p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 cursor-pointer text-xs font-medium"
                      >
                        <input
                          type="checkbox"
                          checked={form.business_ids.includes(b.id)}
                          onChange={() => toggleBusinessSelection(b.id)}
                          className="rounded text-indigo-600"
                        />
                        <span className="truncate">{b.name}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold disabled:opacity-50"
                >
                  {saving ? 'Guardando...' : editingStaff ? 'Guardar Cambios' : 'Crear Encargado'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Confirmar Eliminación */}
      {deletingStaff && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setDeletingStaff(null)}
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-sm p-6 text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-100 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center mb-4">
              <Trash2 size={26} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">¿Eliminar Encargado?</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
              Se revocará el acceso de{' '}
              <strong className="text-slate-700 dark:text-slate-200">
                {deletingStaff.first_name} {deletingStaff.last_name}
              </strong>{' '}
              ({deletingStaff.email}).
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setDeletingStaff(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                disabled={saving}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold disabled:opacity-50"
              >
                {saving ? 'Eliminando...' : 'Sí, Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
