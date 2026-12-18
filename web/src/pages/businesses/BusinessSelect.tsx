import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/client';
import { useBusinessStore } from '../../store/businessStore';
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
  Package,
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

interface SuperAdminBusinessRecord {
  id: string;
  name: string;
  currency: string;
  logo?: string | null;
  owner_id?: string | null;
  owner_name: string;
  owner_email?: string | null;
  products_count: number;
  total_stock: number;
}

interface SuperAdminOwnerMeta {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  tenant_config?: {
    branding?: {
      brand_name?: string;
      primary_color?: string;
      logo_url?: string | null;
    };
  };
}

interface OwnerGroup {
  key: string;
  ownerId: string | null;
  ownerName: string;
  ownerEmail?: string | null;
  brandName?: string;
  brandColor: string;
  logoUrl?: string | null;
  isSelf: boolean;
  items: SuperAdminBusinessRecord[];
}

export default function BusinessSelect() {
  const [businesses, setBusinesses] = useState<BusinessResponse[]>([]);
  const [saBusinesses, setSaBusinesses] = useState<SuperAdminBusinessRecord[]>([]);
  const [saOwners, setSaOwners] = useState<SuperAdminOwnerMeta[]>([]);
  const [filterOwnerId, setFilterOwnerId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const setCurrentBusiness = useBusinessStore((state) => state.setCurrentBusiness);
  const { user, hasModule, hasPermission } = useAuthStore();

  const isSuperAdmin = Boolean(user?.is_superadmin);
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
      if (isSuperAdmin) {
        const [bizRes, ownersRes] = await Promise.all([
          apiClient.get<SuperAdminBusinessRecord[]>('/superadmin/businesses'),
          apiClient.get<SuperAdminOwnerMeta[]>('/superadmin/owners'),
        ]);
        setSaBusinesses(bizRes.data || []);
        setSaOwners(ownersRes.data || []);
      } else {
        const response = await apiClient.get<BusinessResponse[]>('/businesses/');
        setBusinesses(response.data || []);
      }
    } catch {
      toast.error('Error al cargar negocios');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinesses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuperAdmin]);

  const ownerMetaById = useMemo(() => {
    const map = new Map<string, SuperAdminOwnerMeta>();
    for (const o of saOwners) {
      map.set(o.id, o);
    }
    return map;
  }, [saOwners]);

  const ownerFilterOptions = useMemo(() => {
    const map = new Map<string, { value: string; label: string; sublabel?: string }>();
    for (const o of saOwners) {
      const fullName = `${o.first_name} ${o.last_name}`.trim() || o.email;
      const brand = o.tenant_config?.branding?.brand_name;
      map.set(o.id, {
        value: o.id,
        label: brand ? `${fullName} · ${brand}` : fullName,
        sublabel: o.email,
      });
    }
    for (const b of saBusinesses) {
      const key = b.owner_id || '__unassigned__';
      if (!map.has(key)) {
        const isSelf = Boolean(b.owner_id && user?.id && b.owner_id === user.id);
        map.set(key, {
          value: key,
          label: isSelf ? `${b.owner_name} (SuperAdmin)` : b.owner_name || 'Sin dueño asignado',
          sublabel: b.owner_email || undefined,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label, 'es'));
  }, [saOwners, saBusinesses, user?.id]);

  const groupedSuperAdminBusinesses = useMemo<OwnerGroup[]>(() => {
    if (!isSuperAdmin) return [];
    const q = searchQuery.trim().toLowerCase();
    const filtered = saBusinesses.filter((b) => {
      const ownerKey = b.owner_id || '__unassigned__';
      if (filterOwnerId && ownerKey !== filterOwnerId) return false;
      if (!q) return true;
      const meta = b.owner_id ? ownerMetaById.get(b.owner_id) : undefined;
      const brand = meta?.tenant_config?.branding?.brand_name || '';
      return (
        b.name.toLowerCase().includes(q) ||
        (b.owner_name || '').toLowerCase().includes(q) ||
        (b.owner_email || '').toLowerCase().includes(q) ||
        brand.toLowerCase().includes(q)
      );
    });

    const groups = new Map<string, OwnerGroup>();
    for (const b of filtered) {
      const key = b.owner_id || '__unassigned__';
      const existing = groups.get(key);
      if (existing) {
        existing.items.push(b);
      } else {
        const meta = b.owner_id ? ownerMetaById.get(b.owner_id) : undefined;
        const isSelf = Boolean(b.owner_id && user?.id && b.owner_id === user.id);
        groups.set(key, {
          key,
          ownerId: b.owner_id || null,
          ownerName: isSelf ? `${b.owner_name} (Propio · SuperAdmin)` : b.owner_name || 'Sin dueño asignado',
          ownerEmail: b.owner_email,
          brandName: meta?.tenant_config?.branding?.brand_name,
          brandColor: meta?.tenant_config?.branding?.primary_color || primaryColor,
          logoUrl: meta?.tenant_config?.branding?.logo_url,
          isSelf,
          items: [b],
        });
      }
    }

    return Array.from(groups.values()).sort((a, b) => {
      if (a.isSelf !== b.isSelf) return a.isSelf ? -1 : 1;
      return a.ownerName.localeCompare(b.ownerName, 'es');
    });
  }, [isSuperAdmin, saBusinesses, filterOwnerId, searchQuery, ownerMetaById, primaryColor, user?.id]);

  const totalDisplayedSaBusinesses = useMemo(
    () => groupedSuperAdminBusinesses.reduce((acc, g) => acc + g.items.length, 0),
    [groupedSuperAdminBusinesses]
  );

  const handleDelete = async () => {
    if (!deletingBusiness) return;
    try {
      await apiClient.delete(`/businesses/${deletingBusiness.id}`);
      toast.success('Negocio eliminado');
      setShowDeleteModal(false);
      setDeletingBusiness(null);
      fetchBusinesses();
    } catch {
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
    } catch {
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
              className="w-12 h-12 rounded-xl text-white flex items-center justify-center font-mono-num font-semibold text-sm shrink-0 overflow-hidden"
              style={{ backgroundColor: primaryColor }}
            >
              {branding?.logo_url ? (
                <img src={branding.logo_url} alt={branding.brand_name} className="w-full h-full object-cover" />
              ) : (
                (branding?.brand_name || '360').slice(0, 3).toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-mono-num uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                {branding?.brand_name || '360PARTES'} ·{' '}
                {isSuperAdmin
                  ? `${saBusinesses.length} ${bizPlural.toUpperCase()} · ${ownerFilterOptions.length} ${
                      ownerFilterOptions.length === 1 ? 'DUEÑO' : 'DUEÑOS'
                    }`
                  : `${businesses.length} ${bizPlural.toUpperCase()}`}
              </div>
              <h1 className="text-2xl font-semibold tracking-tight truncate">
                {isSuperAdmin ? `Directorio de ${bizPlural}` : `Mis ${bizPlural}`}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isSuperAdmin
                  ? 'Vista global agrupada por dueño (tenant). Selecciona una sede para administrarla como SuperAdmin.'
                  : `Selecciona el ${bizSingular.toLowerCase()} que deseas operar o gestiona tu entorno global.`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isSuperAdmin && (
              <button onClick={() => navigate('/superadmin')} className="btn-primary text-xs px-3.5 py-2">
                <Shield size={15} /> Consola SuperAdmin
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
            <ThemeCustomizerPopover />
            <UserProfileMenu />
          </div>
        </div>

        {/* Barra de filtros por Dueño / Búsqueda (solo SuperAdmin) */}
        {isSuperAdmin && (
          <div className="floating-card p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar negocio, dueño, correo o marca..."
                className="input-field pl-9 pr-8 py-2"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  title="Limpiar búsqueda"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="min-w-[250px]">
                <SearchableSelect
                  value={filterOwnerId}
                  onChange={setFilterOwnerId}
                  placeholder="Todos los dueños"
                  emptyLabel="Todos los dueños"
                  searchPlaceholder="Filtrar por dueño..."
                  options={ownerFilterOptions}
                />
              </div>

              {(filterOwnerId || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setFilterOwnerId('');
                    setSearchQuery('');
                  }}
                  className="btn-secondary text-xs px-3 py-2"
                >
                  Limpiar
                </button>
              )}

              <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400 px-1">
                {totalDisplayedSaBusinesses} {totalDisplayedSaBusinesses === 1 ? 'sede' : 'sedes'}
              </span>
            </div>
          </div>
        )}

        {/* VISTA SUPERADMIN: NEGOCIOS AGRUPADOS POR DUEÑO (TENANT) */}
        {isSuperAdmin ? (
          groupedSuperAdminBusinesses.length === 0 ? (
            <div className="floating-card p-12 text-center space-y-2">
              <Building2 size={28} className="mx-auto text-slate-400" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                No se encontraron negocios con los filtros seleccionados
              </p>
              <p className="text-xs text-slate-500">
                Ajusta el dueño o término de búsqueda, o administra dueños desde la Consola SuperAdmin.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {groupedSuperAdminBusinesses.map((group) => (
                <section key={group.key} className="space-y-3">
                  {/* Cabecera del Dueño / Tenant */}
                  <div className="flex flex-wrap items-center justify-between gap-3 px-1 pb-2 border-b border-slate-200/70 dark:border-white/[0.08]">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-9 h-9 rounded-xl text-white flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden"
                        style={{ backgroundColor: group.brandColor }}
                      >
                        {group.logoUrl ? (
                          <img src={group.logoUrl} alt={group.ownerName} className="w-full h-full object-cover" />
                        ) : (
                          (group.brandName || group.ownerName).slice(0, 2).toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white truncate">
                            {group.ownerName}
                          </h2>
                          {group.brandName && (
                            <span
                              className="erp-badge text-[10px] border"
                              style={{
                                backgroundColor: `color-mix(in srgb, ${group.brandColor} 16%, transparent)`,
                                borderColor: `color-mix(in srgb, ${group.brandColor} 38%, transparent)`,
                                color: `color-mix(in srgb, ${group.brandColor} 60%, currentColor)`,
                              }}
                            >
                              {group.brandName}
                            </span>
                          )}
                          <span className="erp-badge bg-slate-200/70 dark:bg-white/[0.08] text-slate-600 dark:text-slate-300 text-[10px]">
                            {group.items.length} {group.items.length === 1 ? bizSingular.toLowerCase() : bizPlural.toLowerCase()}
                          </span>
                        </div>
                        {group.ownerEmail && (
                          <div className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 truncate">
                            {group.ownerEmail}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Grilla de negocios pertenecientes a este dueño */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {group.items.map((b) => (
                      <div
                        key={b.id}
                        onClick={() =>
                          handleSelect({
                            id: b.id,
                            name: b.name,
                            currency: b.currency,
                            logo: b.logo || undefined,
                          })
                        }
                        className="floating-card p-5 cursor-pointer group flex flex-col justify-between min-h-[154px] relative"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center text-white shrink-0"
                            style={{ backgroundColor: group.brandColor }}
                          >
                            <Store size={19} />
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingBusiness({
                                  id: b.id,
                                  name: b.name,
                                  currency: b.currency,
                                  logo: b.logo || undefined,
                                });
                                setShowEditModal(true);
                              }}
                              className="p-1.5 rounded text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition"
                              title="Editar"
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeletingBusiness({
                                  id: b.id,
                                  name: b.name,
                                  currency: b.currency,
                                  logo: b.logo || undefined,
                                });
                                setShowDeleteModal(true);
                              }}
                              className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                              title="Eliminar"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>

                        <div className="mt-4 flex items-end justify-between gap-2">
                          <div className="min-w-0 space-y-1.5">
                            <h3 className="text-base font-semibold truncate">{b.name}</h3>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="erp-badge bg-slate-100 dark:bg-white/[0.08] text-slate-700 dark:text-slate-200 text-[10px]">
                                {group.isSelf ? 'Propio · SuperAdmin' : `Dueño: ${b.owner_name}`}
                              </span>
                              <span className="font-mono-num text-[11px] text-slate-400">{b.currency}</span>
                            </div>
                            <div className="flex items-center gap-2 text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                              <span className="inline-flex items-center gap-1">
                                <Package size={11} /> {b.products_count} ítems
                              </span>
                              <span>·</span>
                              <span>{Number(b.total_stock || 0).toLocaleString('es-CO')} uds</span>
                            </div>
                          </div>
                          <ArrowUpRight
                            size={18}
                            className="text-slate-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )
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
                <span className="text-sm font-medium">Crear Nuevo {bizSingular}</span>
              </button>
            )}
          </div>
        )}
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
          if (isSuperAdmin) {
            const match = saBusinesses.find((b) => b.id === businessId);
            if (match) {
              handleSelect({
                id: match.id,
                name: match.name,
                currency: match.currency,
                logo: match.logo || undefined,
              });
            }
            return;
          }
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
