import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/client';
import { useBusinessStore } from '../../store/businessStore';
import {
  Store,
  Plus,
  Edit2,
  Trash2,
  LogOut,
  BarChart3,
  Search,
  Users,
  Shield,
  Sliders,
  ArrowUpRight,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuthStore } from '../../store/authStore';
import ConsolidatedReportModal from '../../components/ConsolidatedReportModal';
import StaffManagementSection from '../../components/StaffManagementSection';
import { SideDrawer } from '../../components/SideDrawer';
import { SearchableSelect } from '../../components/SearchableSelect';

interface Business {
  id: string;
  name: string;
  logo?: string;
  currency: string;
}

interface BusinessResponse {
  business: Business;
  role: string;
}

export default function BusinessSelect() {
  const [businesses, setBusinesses] = useState<BusinessResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const setCurrentBusiness = useBusinessStore((state) => state.setCurrentBusiness);
  const { logout, user, hasModule, hasPermission } = useAuthStore();
  const branding = user?.tenant_config?.branding;
  const primaryColor = branding?.primary_color || '#0F4C81';
  const bizPlural = branding?.business_label_plural || 'Negocios';
  const bizSingular = branding?.business_label_singular || 'Negocio';

  const [editingBusiness, setEditingBusiness] = useState<Business | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deletingBusiness, setDeletingBusiness] = useState<Business | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showStaffModal, setShowStaffModal] = useState(false);

  const fetchBusinesses = async () => {
    try {
      const response = await apiClient.get('/businesses/');
      setBusinesses(response.data);
    } catch (error) {
      toast.error('Error al cargar negocios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinesses();
  }, []);

  const handleDelete = async () => {
    if (!deletingBusiness) return;
    try {
      await apiClient.delete(`/businesses/${deletingBusiness.id}`);
      toast.success('Negocio eliminado');
      setShowDeleteModal(false);
      setDeletingBusiness(null);
      fetchBusinesses();
    } catch (error) {
      toast.error('Error al eliminar negocio (solo el dueño puede)');
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBusiness) return;
    try {
      await apiClient.put(`/businesses/${editingBusiness.id}`, editingBusiness);
      toast.success('Negocio actualizado');
      setShowEditModal(false);
      setEditingBusiness(null);
      fetchBusinesses();
    } catch (error) {
      toast.error('Error al actualizar negocio (solo el dueño puede)');
    }
  };

  const handleSelect = (business: Business) => {
    setCurrentBusiness(business);
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        Cargando sedes y permisos...
      </div>
    );
  }

  return (
    <div className="min-h-screen p-5 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Encabezado arquitectónico */}
        <div className="floating-container p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className="w-12 h-12 rounded-lg text-white flex items-center justify-center font-mono-num font-semibold text-sm shrink-0 overflow-hidden"
              style={{ backgroundColor: primaryColor }}
            >
              {branding?.logo_url ? (
                <img src={branding.logo_url} alt={branding.brand_name} className="w-full h-full object-cover" />
              ) : (
                (branding?.brand_name || '360').slice(0, 3).toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-mono-num uppercase tracking-[0.14em] text-slate-500">
                {branding?.brand_name || '360PARTES'} · {businesses.length} {bizPlural.toUpperCase()}
              </div>
              <h1 className="text-2xl font-semibold tracking-tight truncate">Mis {bizPlural}</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Selecciona el {bizSingular.toLowerCase()} que deseas operar o gestiona tu entorno global.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user?.is_superadmin && (
              <button onClick={() => navigate('/superadmin')} className="btn-primary text-xs px-3.5 py-2">
                <Shield size={15} /> Panel SuperAdmin
              </button>
            )}
            <button onClick={() => navigate('/my-system')} className="btn-secondary text-xs px-3.5 py-2">
              <Sliders size={15} /> Mi Plan y Apariencia
            </button>
            {hasModule('availability') && (
              <button onClick={() => navigate('/availability')} className="btn-secondary text-xs px-3.5 py-2">
                <Search size={15} /> Disponibilidad Global
              </button>
            )}
            {!user?.is_employee && hasModule('staff') && hasPermission('staff', 'view') && (
              <button onClick={() => setShowStaffModal(true)} className="btn-secondary text-xs px-3.5 py-2">
                <Users size={15} /> Encargados
              </button>
            )}
            {!user?.is_employee &&
              hasModule('consolidated_report') &&
              hasPermission('reports', 'view_consolidated') && (
                <button onClick={() => setShowReportModal(true)} className="btn-secondary text-xs px-3.5 py-2">
                  <BarChart3 size={15} /> Informe General
                </button>
              )}
            <button
              onClick={() => logout().then(() => navigate('/login'))}
              className="btn-secondary text-xs px-3 py-2 text-rose-600 dark:text-rose-400"
            >
              <LogOut size={15} /> Salir
            </button>
          </div>
        </div>

        {/* Grilla de negocios */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {businesses.map(({ business, role }) => (
            <div
              key={business.id}
              onClick={() => handleSelect(business)}
              className="floating-card p-5 cursor-pointer group flex flex-col justify-between min-h-[146px] relative"
            >
              <div className="flex items-start justify-between gap-2">
                <div
                  className="w-10 h-10 rounded-md flex items-center justify-center text-white shrink-0"
                  style={{ backgroundColor: primaryColor }}
                >
                  <Store size={19} />
                </div>
                <div className="flex items-center gap-1">
                  {!user?.is_employee && hasPermission('businesses', 'edit') && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingBusiness(business);
                        setShowEditModal(true);
                      }}
                      className="p-1.5 rounded text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                      title="Editar"
                    >
                      <Edit2 size={14} />
                    </button>
                  )}
                  {!user?.is_employee && hasPermission('businesses', 'delete') && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeletingBusiness(business);
                        setShowDeleteModal(true);
                      }}
                      className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                      title="Eliminar"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold truncate">{business.name}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="erp-badge bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {role}
                    </span>
                    <span className="font-mono-num text-[11px] text-slate-400">{business.currency}</span>
                  </div>
                </div>
                <ArrowUpRight
                  size={18}
                  className="text-slate-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0"
                />
              </div>
            </div>
          ))}

          {!user?.is_employee && hasPermission('businesses', 'create') && (
            <button
              onClick={() => navigate('/businesses/new')}
              className="min-h-[146px] border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg p-5 hover:border-slate-500 transition flex flex-col items-center justify-center gap-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              <Plus size={26} />
              <span className="text-sm font-medium">Crear Nuevo {bizSingular}</span>
            </button>
          )}
        </div>
      </div>

      <SideDrawer
        open={showEditModal && !!editingBusiness}
        onClose={() => setShowEditModal(false)}
        title={`Editar ${bizSingular}`}
        subtitle="Actualiza el nombre y la moneda operativa de la sede"
        size="sm"
        footer={
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setShowEditModal(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" form="edit-business-form" className="btn-primary">
              Guardar
            </button>
          </div>
        }
      >
        {editingBusiness && (
          <form id="edit-business-form" onSubmit={handleEdit} className="space-y-4">
            <div>
              <label className="label-field">Nombre</label>
              <input
                required
                value={editingBusiness.name}
                onChange={(e) => setEditingBusiness({ ...editingBusiness, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Moneda</label>
              <SearchableSelect
                value={editingBusiness.currency}
                onChange={(v) => setEditingBusiness({ ...editingBusiness, currency: v })}
                allowClear={false}
                searchPlaceholder="Buscar moneda..."
                options={[
                  { value: 'COP', label: 'COP — Pesos Colombianos' },
                  { value: 'USD', label: 'USD — Dólares Estadounidenses' },
                  { value: 'MXN', label: 'MXN — Pesos Mexicanos' },
                  { value: 'PEN', label: 'PEN — Soles Peruanos' },
                  { value: 'CLP', label: 'CLP — Pesos Chilenos' },
                  { value: 'EUR', label: 'EUR — Euros' },
                ]}
              />
            </div>
          </form>
        )}
      </SideDrawer>

      <SideDrawer
        open={showDeleteModal && !!deletingBusiness}
        onClose={() => setShowDeleteModal(false)}
        title={`Eliminar ${bizSingular}`}
        subtitle="Confirmación de eliminación permanente"
        size="sm"
        footer={
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setShowDeleteModal(false)} className="btn-secondary">
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="px-4 py-2 rounded-md bg-rose-600 text-white text-sm font-medium hover:bg-rose-700 cursor-pointer"
            >
              Eliminar
            </button>
          </div>
        }
      >
        {deletingBusiness && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25">
            <div className="w-10 h-10 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <Trash2 size={20} />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              ¿Estás seguro de eliminar <strong className="text-slate-900 dark:text-white">{deletingBusiness.name}</strong>? Esta acción es irreversible y eliminará todos sus registros asociados.
            </p>
          </div>
        )}
      </SideDrawer>

      <ConsolidatedReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        onSelectBusiness={(businessId) => {
          const match = businesses.find((b) => b.business.id === businessId);
          if (match) handleSelect(match.business);
        }}
      />

      <SideDrawer
        open={showStaffModal}
        onClose={() => setShowStaffModal(false)}
        title="Gestión de Encargados"
        subtitle="Crea, edita y parametriza los módulos y permisos de tus ayudantes"
        size="xl"
      >
        <StaffManagementSection onClose={() => setShowStaffModal(false)} />
      </SideDrawer>
    </div>
  );
}
