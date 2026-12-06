import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/client';
import { useBusinessStore } from '../../store/businessStore';
import { Store, Plus, Edit2, Trash2, LogOut, BarChart3, Search, Users, Shield } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuthStore } from '../../store/authStore';
import ConsolidatedReportModal from '../../components/ConsolidatedReportModal';
import StaffManagementSection from '../../components/StaffManagementSection';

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
    navigate('/dashboard');
  };

  if (loading) return <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 flex items-center justify-center">Cargando...</div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-8 transition-colors">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100 mb-1">Mis {bizPlural}</h1>
            <p className="text-slate-600 dark:text-slate-300">
              {branding?.brand_name ? `${branding.brand_name} · ` : ''}¿Qué {bizSingular.toLowerCase()} quieres administrar?
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            {user?.is_superadmin && (
              <button
                onClick={() => navigate('/superadmin')}
                className="flex-1 sm:flex-none flex items-center justify-center text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 font-bold px-4 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
              >
                <Shield size={18} className="mr-2" /> Panel SuperAdmin
              </button>
            )}
            {hasModule('availability') && (
              <button 
                onClick={() => navigate('/availability')}
                className="flex-1 sm:flex-none flex items-center justify-center text-emerald-700 dark:text-emerald-400 hover:text-white hover:bg-emerald-600 dark:hover:bg-emerald-600 font-semibold px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 shadow-sm transition cursor-pointer"
                title="Consultar disponibilidad de stock de todos los negocios sin entrar a cada uno"
              >
                <Search size={18} className="mr-2" /> Disponibilidad General
              </button>
            )}
            {hasModule('staff') && hasPermission('staff', 'view') && (
              <button 
                onClick={() => setShowStaffModal(true)}
                className="flex-1 sm:flex-none flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-white hover:bg-slate-800 dark:hover:bg-slate-700 font-semibold px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm transition cursor-pointer"
                title="Crear y gestionar cuentas de encargados (solo consulta)"
              >
                <Users size={18} className="mr-2" /> Encargados
              </button>
            )}
            {hasModule('consolidated_report') && hasPermission('reports', 'view_consolidated') && (
              <button 
                onClick={() => setShowReportModal(true)}
                className="flex-1 sm:flex-none flex items-center justify-center text-indigo-600 dark:text-indigo-400 hover:text-white hover:bg-indigo-600 dark:hover:bg-indigo-600 font-semibold px-4 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/60 shadow-sm transition cursor-pointer"
                title="Ver informe general de todos los negocios con ganancias, ventas, gastos y exportación"
              >
                <BarChart3 size={18} className="mr-2" /> Informe General
              </button>
            )}
            <button 
              onClick={() => logout().then(() => navigate('/login'))}
              className="flex-1 sm:flex-none flex items-center justify-center text-slate-500 hover:text-red-600 dark:hover:text-red-400 font-semibold px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm transition"
            >
              <LogOut size={18} className="mr-2" /> Salir al Login
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {businesses.map(({ business, role }) => (
            <div 
              key={business.id} 
              onClick={() => handleSelect(business)}
              className="relative bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-lg dark:hover:shadow-slate-900/50 hover:border-blue-500 dark:hover:border-blue-400 transition cursor-pointer flex flex-col items-center text-center group"
            >
              <div className="absolute top-4 right-4 flex space-x-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setEditingBusiness(business);
                    setShowEditModal(true);
                  }}
                  className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-700 rounded-lg transition"
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setDeletingBusiness(business);
                    setShowDeleteModal(true);
                  }}
                  className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-slate-700 rounded-lg transition"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition">
                <Store size={32} />
              </div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{business.name}</h2>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mt-2 bg-slate-100 dark:bg-slate-700 px-3 py-1 rounded-full">
                {role}
              </span>
            </div>
          ))}

          {hasPermission('businesses', 'create') && (
            <div 
              onClick={() => navigate('/businesses/new')}
              className="bg-slate-100 dark:bg-slate-800/50 border-2 border-dashed border-slate-300 dark:border-slate-700 p-6 rounded-2xl hover:border-blue-500 dark:hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition cursor-pointer flex flex-col items-center justify-center text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
            >
              <Plus size={48} className="mb-2" />
              <span className="font-semibold">Crear Nuevo {bizSingular}</span>
            </div>
          )}
        </div>
      </div>

      {showEditModal && editingBusiness && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="floating-container p-8 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Editar Negocio</h2>
            <form onSubmit={handleEdit} className="space-y-4">
              <div>
                <label className="block label-field dark:text-slate-200">Nombre</label>
                <input 
                  required
                  value={editingBusiness.name}
                  onChange={(e) => setEditingBusiness({...editingBusiness, name: e.target.value})}
                  className="mt-1 block w-full rounded-lg input-field" 
                />
              </div>
              <div>
                <label className="block label-field dark:text-slate-200">Moneda</label>
                <input 
                  required
                  value={editingBusiness.currency}
                  onChange={(e) => setEditingBusiness({...editingBusiness, currency: e.target.value})}
                  className="mt-1 block w-full rounded-lg input-field" 
                />
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 rounded-lg">Cancelar</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteModal && deletingBusiness && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="floating-container p-8 w-full max-w-sm text-center">
            <div className="w-16 h-16 rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center mx-auto mb-5 border-4 border-white dark:border-slate-800 shadow-sm">
              <Trash2 size={28} className="text-rose-600 dark:text-rose-400" />
            </div>
            <h2 className="text-xl font-bold mb-2 text-slate-800 dark:text-slate-100">Eliminar Negocio</h2>
            <p className="mb-8 text-sm text-slate-500 dark:text-slate-400">¿Estás seguro de que quieres eliminar <strong className="text-slate-700 dark:text-slate-200">{deletingBusiness.name}</strong>? Esta acción no se puede deshacer.</p>
            <div className="flex gap-3 justify-center w-full">
              <button type="button" onClick={() => setShowDeleteModal(false)} className="flex-1 px-4 py-2.5 text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl font-semibold transition-colors">Cancelar</button>
              <button type="button" onClick={handleDelete} className="flex-1 px-4 py-2.5 bg-rose-600 text-white rounded-xl font-semibold hover:bg-rose-700 transition-all shadow-sm hover:shadow">Eliminar</button>
            </div>
          </div>
        </div>
      )}

      <ConsolidatedReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        onSelectBusiness={(businessId) => {
          const match = businesses.find(b => b.business.id === businessId);
          if (match) {
            handleSelect(match.business);
          }
        }}
      />

      {showStaffModal && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowStaffModal(false)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <StaffManagementSection onClose={() => setShowStaffModal(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
