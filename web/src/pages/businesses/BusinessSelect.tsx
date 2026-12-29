import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/client';
import { useBusinessStore } from '../../store/businessStore';
import { localizeVocabulary, useI18nStore } from '../../i18n/translations';
import { businessPath } from '../../utils/routes';
import {
  Store,
  Plus,
  Edit2,
  Trash2,
  BarChart3,
  Search,
  Users,
  Shield,
  Sliders,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Ban,
  Settings2,
  X,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuthStore } from '../../store/authStore';
import ConsolidatedReportModal from '../../components/ConsolidatedReportModal';
import StaffManagementSection from '../../components/StaffManagementSection';
import { SideDrawer } from '../../components/SideDrawer';
import { SearchableSelect } from '../../components/SearchableSelect';
import ThemeCustomizerPopover from '../../components/ThemeCustomizerPopover';
import UserProfileMenu from '../../components/UserProfileMenu';
import DesktopAppButton from '../../components/DesktopAppButton';
import TopbarHelpMenu from '../../components/TopbarHelpMenu';
import ModuleQuickGuide from '../../components/ModuleQuickGuide';
import { STANDALONE_VIEW_GUIDES } from '../../utils/viewGuides';
import { useTranslation } from 'react-i18next';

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

interface ContractedOwnerRecord {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string | null;
  is_active: boolean;
  businesses_count: number;
  staff_count: number;
  products_count: number;
  businesses: { id: string; name: string; currency: string }[];
  tenant_config: {
    branding: {
      brand_name: string;
      brand_subtitle?: string;
      logo_url?: string | null;
      primary_color: string;
      industry_type?: string;
      business_label_plural?: string;
    };
    enabled_modules: Record<string, boolean>;
    max_businesses?: number | null;
    max_staff?: number | null;
  };
}

export default function BusinessSelect() {
  const { t } = useTranslation();
  const [businesses, setBusinesses] = useState<BusinessResponse[]>([]);
  const [owners, setOwners] = useState<ContractedOwnerRecord[]>([]);
  const [selectedOwnerForBranches, setSelectedOwnerForBranches] = useState<ContractedOwnerRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const setCurrentBusiness = useBusinessStore((state) => state.setCurrentBusiness);
  const { user, hasModule, hasPermission } = useAuthStore();

  const isSuperAdmin = Boolean(user?.is_superadmin);
  const lang = useI18nStore((s) => s.lang);
  const branding = user?.tenant_config?.branding;
  const primaryColor = branding?.primary_color || '#0F4C81';
  const bizPlural = localizeVocabulary(branding?.business_label_plural || 'Negocios', lang);
  const bizSingular = localizeVocabulary(branding?.business_label_singular || 'Negocio', lang);

  const [editingBusiness, setEditingBusiness] = useState<Business | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [deletingBusiness, setDeletingBusiness] = useState<Business | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showStaffModal, setShowStaffModal] = useState(false);

  const fetchData = async () => {
    try {
      if (isSuperAdmin) {
        const res = await apiClient.get<ContractedOwnerRecord[]>('/superadmin/owners');
        setOwners(res.data || []);
      } else {
        const response = await apiClient.get<BusinessResponse[]>('/businesses/');
        setBusinesses(response.data || []);
      }
    } catch {
      toast.error(isSuperAdmin ? t('Error al cargar dueños contratados') : t('Error al cargar negocios'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuperAdmin]);

  const filteredOwners = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return owners;
    return owners.filter((o) => {
      const fullName = `${o.first_name} ${o.last_name}`.toLowerCase();
      const brand = (o.tenant_config?.branding?.brand_name || '').toLowerCase();
      const industry = (o.tenant_config?.branding?.industry_type || '').toLowerCase();
      return (
        fullName.includes(q) ||
        o.email.toLowerCase().includes(q) ||
        brand.includes(q) ||
        industry.includes(q)
      );
    });
  }, [owners, searchQuery]);

  const handleDelete = async () => {
    if (!deletingBusiness) return;
    try {
      await apiClient.delete(`/businesses/${deletingBusiness.id}`);
      toast.success(t('Negocio eliminado'));
      setShowDeleteModal(false);
      setDeletingBusiness(null);
      fetchData();
    } catch {
      toast.error(t('Error al eliminar negocio (solo el dueño puede)'));
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBusiness) return;
    try {
      await apiClient.put(`/businesses/${editingBusiness.id}`, editingBusiness);
      toast.success(t('Negocio actualizado'));
      setShowEditModal(false);
      setEditingBusiness(null);
      fetchData();
    } catch {
      toast.error(t('Error al actualizar negocio (solo el dueño puede)'));
    }
  };

  const handleSelect = (business: Business) => {
    setCurrentBusiness(business);
    navigate(businessPath(business.id, 'principal'));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
        {isSuperAdmin ? t('Cargando clientes y administradores contratados...') : t('Cargando sedes y permisos...')}
      </div>
    );
  }

  return (
    <div className="min-h-screen p-5 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Encabezado arquitectónico */}
        <div className="floating-container p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 flex items-center justify-center shrink-0">
              <img
                src={branding?.logo_url || '/logo.png'}
                alt={branding?.brand_name || '360PARTES'}
                className="w-full h-full object-contain drop-shadow-[0_4px_14px_rgba(34,211,238,0.4)]"
              />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-mono-num uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                {branding?.brand_name || '360PARTES'} ·{' '}
                {isSuperAdmin
                  ? `${owners.length} ${owners.length === 1 ? t('DUEÑO CONTRATADO') : t('DUEÑOS CONTRATADOS')}`
                  : `${businesses.length} ${bizPlural.toUpperCase()}`}
              </div>
              <h1 className="text-2xl font-semibold tracking-tight truncate">
                {isSuperAdmin ? t('Dueños y Clientes Contratados') : t('Mis {{v0}}', { v0: bizPlural })}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isSuperAdmin
                  ? t('Administradores propietarios que tienen contratada la plataforma. Abre cualquiera para inspeccionar sus sedes o configurar su plan.')
                  : t('Selecciona el {{v0}} que deseas operar o gestiona tu entorno global.', { v0: bizSingular.toLowerCase() })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isSuperAdmin && (
              <button onClick={() => navigate('/superadmin')} className="btn-primary text-xs px-3.5 py-2">
                <Shield size={15} />  {t('Consola SuperAdmin')} </button>
            )}
            <button onClick={() => navigate('/my-system')} className="btn-secondary text-xs px-3.5 py-2">
              <Sliders size={15} />  {t('Mi Plan y Apariencia')} </button>
            {hasModule('availability') && (
              <button onClick={() => navigate('/availability')} className="btn-secondary text-xs px-3.5 py-2">
                <Search size={15} />  {t('Disponibilidad Global')} </button>
            )}
            {!user?.is_employee && !isSuperAdmin && hasModule('staff') && hasPermission('staff', 'view') && (
              <button onClick={() => setShowStaffModal(true)} className="btn-secondary text-xs px-3.5 py-2">
                <Users size={15} />  {t('Encargados')} </button>
            )}
            {!user?.is_employee &&
              !isSuperAdmin &&
              hasModule('consolidated_report') &&
              hasPermission('reports', 'view_consolidated') && (
                <button onClick={() => setShowReportModal(true)} className="btn-secondary text-xs px-3.5 py-2">
                  <BarChart3 size={15} />  {t('Informe General')} </button>
              )}
            <DesktopAppButton />
            <TopbarHelpMenu />
            <ThemeCustomizerPopover />
            <UserProfileMenu />
          </div>
        </div>

        <ModuleQuickGuide {...STANDALONE_VIEW_GUIDES.businesses_select} />

        {/* VISTA SUPERADMIN: TARJETAS DE DUEÑOS / ADMINS CONTRATADOS */}
        {isSuperAdmin ? (
          <div className="space-y-5">
            {/* Buscador de dueños */}
            <div className="floating-card p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('Buscar dueño, marca, industria o correo...')}
                  className="input-field pl-9 pr-8 py-2"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    title={t('Limpiar')}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">
                  {filteredOwners.length} {filteredOwners.length === 1 ? t('cliente') : t('clientes')}
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/superadmin', { state: { openTab: 'OWNERS' } })}
                  className="btn-primary text-xs px-3.5 py-2"
                >
                  <Plus size={14} />  {t('Gestionar Dueños')} </button>
              </div>
            </div>

            {filteredOwners.length === 0 ? (
              <div className="floating-card p-12 text-center space-y-2">
                <Building2 size={28} className="mx-auto text-slate-400" />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                   {t('No se encontraron dueños contratados')} </p>
                <p className="text-xs text-slate-500">
                   {t('Registra nuevos clientes administradores desde la Consola SuperAdmin.')} </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredOwners.map((owner) => {
                  const ownerBrand = owner.tenant_config?.branding;
                  const ownerColor = ownerBrand?.primary_color || primaryColor;
                  const activeMods = Object.values(owner.tenant_config?.enabled_modules || {}).filter(Boolean).length;
                  const fullName = `${owner.first_name} ${owner.last_name}`.trim() || owner.email;

                  return (
                    <div
                      key={owner.id}
                      onClick={() => setSelectedOwnerForBranches(owner)}
                      className="floating-card p-5 cursor-pointer group flex flex-col justify-between gap-4 min-h-[210px]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div
                            className="w-11 h-11 rounded-xl text-white flex items-center justify-center font-bold text-sm shrink-0 overflow-hidden"
                            style={{ backgroundColor: ownerColor }}
                          >
                            {ownerBrand?.logo_url ? (
                              <img
                                src={ownerBrand.logo_url}
                                alt={ownerBrand.brand_name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              (ownerBrand?.brand_name || fullName).slice(0, 2).toUpperCase()
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h2 className="text-base font-semibold text-slate-900 dark:text-white truncate">
                                {fullName}
                              </h2>
                              {owner.is_active ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                                  <CheckCircle2 size={10} />  {t('Activo')} </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-500/15 text-rose-700 dark:text-rose-400">
                                  <Ban size={10} />  {t('Suspendido')} </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {owner.email}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-2">
                              <span className="erp-badge bg-slate-100 dark:bg-white/[0.08] text-slate-700 dark:text-slate-200 text-[10px]">
                                {ownerBrand?.brand_name || t('Sin marca')}
                              </span>
                              {ownerBrand?.industry_type && (
                                <span
                                  className="erp-badge text-[10px]"
                                  style={{
                                    backgroundColor: `color-mix(in srgb, ${ownerColor} 18%, transparent)`,
                                    color: `color-mix(in srgb, ${ownerColor} 65%, currentColor)`,
                                  }}
                                >
                                  {ownerBrand.industry_type}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate('/superadmin');
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition shrink-0 cursor-pointer"
                          title={t('Configurar cliente en Consola SuperAdmin')}
                        >
                          <Settings2 size={15} />
                        </button>
                      </div>

                      {/* Métricas del dueño contratado */}
                      <div className="grid grid-cols-4 gap-2 text-center">
                        <div className="p-2 rounded-xl bg-slate-100/70 dark:bg-white/[0.04]">
                          <div className="text-sm font-bold font-mono-num text-slate-900 dark:text-white">
                            {owner.businesses_count}
                            {owner.tenant_config?.max_businesses ? `/${owner.tenant_config.max_businesses}` : ''}
                          </div>
                          <div className="text-[9.5px] uppercase tracking-wider text-slate-500">{t('Sedes')}</div>
                        </div>
                        <div className="p-2 rounded-xl bg-slate-100/70 dark:bg-white/[0.04]">
                          <div className="text-sm font-bold font-mono-num text-slate-900 dark:text-white">
                            {owner.staff_count}
                          </div>
                          <div className="text-[9.5px] uppercase tracking-wider text-slate-500">{t('Staff')}</div>
                        </div>
                        <div className="p-2 rounded-xl bg-slate-100/70 dark:bg-white/[0.04]">
                          <div className="text-sm font-bold font-mono-num text-slate-900 dark:text-white">
                            {owner.products_count}
                          </div>
                          <div className="text-[9.5px] uppercase tracking-wider text-slate-500">{t('Ítems')}</div>
                        </div>
                        <div className="p-2 rounded-xl bg-slate-100/70 dark:bg-white/[0.04]">
                          <div className="text-sm font-bold font-mono-num text-slate-900 dark:text-white">
                            {activeMods}
                          </div>
                          <div className="text-[9.5px] uppercase tracking-wider text-slate-500">{t('Módulos')}</div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.08] flex items-center justify-between text-xs font-medium">
                        <span className="text-slate-600 dark:text-slate-300 group-hover:text-[var(--brand-primary)] transition">
                          {t('Ver sedes del cliente ({{v0}})', { v0: owner.businesses.length })}</span>
                        <ArrowUpRight
                          size={15}
                          className="text-slate-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* VISTA PROPIETARIO / ENCARGADO: SUS NEGOCIOS ASOCIADOS */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {businesses.map(({ business, role }) => (
              <div
                key={business.id}
                onClick={() => handleSelect(business)}
                className="floating-card p-5 cursor-pointer group flex flex-col justify-between min-h-[146px] relative"
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white shrink-0"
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
                        className="p-1.5 rounded text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition"
                        title={t('Editar')}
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
                        title={t('Eliminar')}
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
                      <span className="erp-badge bg-slate-100 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300">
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
                className="min-h-[146px] border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-5 hover:border-slate-500 transition flex flex-col items-center justify-center gap-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                <Plus size={26} />
                <span className="text-sm font-medium">{t('Crear Nuevo {{v0}}', { v0: bizSingular })}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Drawer SuperAdmin: Sedes del dueño seleccionado */}
      <SideDrawer
        open={Boolean(selectedOwnerForBranches)}
        onClose={() => setSelectedOwnerForBranches(null)}
        title={
          selectedOwnerForBranches
            ? `Sedes de ${`${selectedOwnerForBranches.first_name} ${selectedOwnerForBranches.last_name}`.trim()}`
            : t('Sedes del cliente')
        }
        subtitle={
          selectedOwnerForBranches
            ? `${selectedOwnerForBranches.tenant_config?.branding?.brand_name || ''} · ${selectedOwnerForBranches.email}`
            : undefined
        }
        size="md"
        footer={
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setSelectedOwnerForBranches(null)}
              className="btn-secondary text-xs"
            >
               {t('Cerrar')} </button>
            <button
              type="button"
              onClick={() => {
                setSelectedOwnerForBranches(null);
                navigate('/superadmin');
              }}
              className="btn-primary text-xs"
            >
              <Settings2 size={14} />  {t('Configurar en Consola SuperAdmin')} </button>
          </div>
        }
      >
        {selectedOwnerForBranches && (
          <div className="space-y-3">
            {selectedOwnerForBranches.businesses.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                 {t('Este dueño aún no tiene sedes registradas.')} </div>
            ) : (
              selectedOwnerForBranches.businesses.map((b) => (
                <div
                  key={b.id}
                  onClick={() => handleSelect({ id: b.id, name: b.name, currency: b.currency })}
                  className="floating-card p-3.5 flex items-center justify-between gap-3 cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-lg text-white flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor:
                          selectedOwnerForBranches.tenant_config?.branding?.primary_color || primaryColor,
                      }}
                    >
                      <Store size={16} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {b.name}
                      </div>
                      <div className="text-[11px] font-mono-num text-slate-500">{b.currency}</div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 group-hover:text-[var(--brand-primary)] transition shrink-0">
                     {t('Entrar')} <ArrowUpRight size={14} />
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </SideDrawer>

      <SideDrawer
        open={showEditModal && !!editingBusiness}
        onClose={() => setShowEditModal(false)}
        title={t('Editar {{v0}}', { v0: bizSingular })}
        subtitle={t('Actualiza el nombre y la moneda operativa de la sede')}
        size="sm"
        footer={
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setShowEditModal(false)} className="btn-secondary">
               {t('Cancelar')} </button>
            <button type="submit" form="edit-business-form" className="btn-primary">
               {t('Guardar')} </button>
          </div>
        }
      >
        {editingBusiness && (
          <form id="edit-business-form" onSubmit={handleEdit} className="space-y-4">
            <div>
              <label className="label-field">{t('Nombre')}</label>
              <input
                required
                value={editingBusiness.name}
                onChange={(e) => setEditingBusiness({ ...editingBusiness, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">{t('Moneda')}</label>
              <SearchableSelect
                value={editingBusiness.currency}
                onChange={(v) => setEditingBusiness({ ...editingBusiness, currency: v })}
                allowClear={false}
                searchPlaceholder="Buscar moneda..."
                options={[
                  { value: 'COP', label: t('COP — Pesos Colombianos') },
                  { value: 'USD', label: t('USD — Dólares Estadounidenses') },
                  { value: 'MXN', label: t('MXN — Pesos Mexicanos') },
                  { value: 'PEN', label: t('PEN — Soles Peruanos') },
                  { value: 'CLP', label: t('CLP — Pesos Chilenos') },
                  { value: 'EUR', label: t('EUR — Euros') },
                ]}
              />
            </div>
          </form>
        )}
      </SideDrawer>

      <SideDrawer
        open={showDeleteModal && !!deletingBusiness}
        onClose={() => setShowDeleteModal(false)}
        title={t('Eliminar {{v0}}', { v0: bizSingular })}
        subtitle={t('Confirmación de eliminación permanente')}
        size="sm"
        footer={
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setShowDeleteModal(false)} className="btn-secondary">
               {t('Cancelar')} </button>
            <button
              type="button"
              onClick={handleDelete}
              className="px-4 py-2 rounded-md bg-rose-600 text-white text-sm font-medium hover:bg-rose-700 cursor-pointer"
            >
               {t('Eliminar')} </button>
          </div>
        }
      >
        {deletingBusiness && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25">
            <div className="w-10 h-10 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <Trash2 size={20} />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
               {t('¿Estás seguro de eliminar')} <strong className="text-slate-900 dark:text-white">{deletingBusiness.name}</strong>{t('? Esta acción es irreversible y eliminará todos sus registros asociados.')} </p>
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
        title={t('Gestión de Encargados')}
        subtitle={t('Crea, edita y parametriza los módulos y permisos de tus ayudantes')}
        size="xl"
      >
        <StaffManagementSection onClose={() => setShowStaffModal(false)} />
      </SideDrawer>
    </div>
  );
}
