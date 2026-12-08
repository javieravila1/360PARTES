import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/client';
import { useAuthStore, type TenantBranding, type AISubscription } from '../../store/authStore';
import { useBusinessStore } from '../../store/businessStore';
import SuperAdminAuditTab from '../../components/SuperAdminAuditTab';
import { toast } from 'react-toastify';
import {
  Shield,
  Users,
  Store,
  Package,
  DollarSign,
  Plus,
  Search,
  Settings2,
  Palette,
  Grid3X3,
  KeyRound,
  LogOut,
  Sun,
  Moon,
  X,
  CheckCircle2,
  Ban,
  ArrowUpRight,
  Upload,
  Eye,
  EyeOff,
  Building2,
  RefreshCw,
  CheckSquare,
  Square,
  Sparkles,
  Activity,
} from 'lucide-react';

interface ModuleMeta {
  key: string;
  label: string;
  category: string;
  description: string;
  default: boolean;
}

interface PermissionResourceMeta {
  resource: string;
  label: string;
  actions: { key: string; label: string }[];
}

interface IndustryPreset {
  key: string;
  label: string;
  primary_color: string;
  accent_color: string;
  item_label_singular: string;
  item_label_plural: string;
  business_label_singular: string;
  business_label_plural: string;
  spare_parts_fields: boolean;
}

interface SchemaData {
  modules: ModuleMeta[];
  permissions: PermissionResourceMeta[];
  industries: IndustryPreset[];
}

interface OwnerRecord {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string | null;
  is_active: boolean;
  created_at?: string | null;
  businesses_count: number;
  staff_count: number;
  products_count: number;
  businesses: { id: string; name: string; currency: string }[];
  tenant_config: {
    branding: TenantBranding;
    enabled_modules: Record<string, boolean>;
    permissions_matrix: Record<string, Record<string, boolean>>;
    max_businesses?: number | null;
    max_staff?: number | null;
    ai_subscription?: AISubscription;
  };
}

interface GlobalBusinessRecord {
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

const COLOR_SWATCHES = [
  '#4F46E5',
  '#2563EB',
  '#059669',
  '#0F766E',
  '#EA580C',
  '#DC2626',
  '#9333EA',
  '#DB2777',
  '#1E293B',
  '#B45309',
];

export default function SuperAdmin() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const setCurrentBusiness = useBusinessStore((s) => s.setCurrentBusiness);

  const [activeTab, setActiveTab] = useState<'OWNERS' | 'BUSINESSES' | 'AUDIT' | 'AI'>('OWNERS');
  const [aiSettings, setAiSettings] = useState<{
    configured: boolean;
    masked_api_key: string;
    groq_model: string;
    available_models: string[];
  } | null>(null);
  const [groqKeyInput, setGroqKeyInput] = useState('');
  const [groqModelInput, setGroqModelInput] = useState('llama-3.3-70b-versatile');
  const [savingAiSettings, setSavingAiSettings] = useState(false);
  const [schema, setSchema] = useState<SchemaData | null>(null);
  const [overview, setOverview] = useState<any>(null);
  const [owners, setOwners] = useState<OwnerRecord[]>([]);
  const [allBusinesses, setAllBusinesses] = useState<GlobalBusinessRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterOwnerId, setFilterOwnerId] = useState('');

  // Modal Crear / Editar Dueño
  const [showOwnerModal, setShowOwnerModal] = useState(false);
  const [editingOwner, setEditingOwner] = useState<OwnerRecord | null>(null);
  const [modalTab, setModalTab] = useState<'ACCOUNT' | 'BRANDING' | 'MODULES' | 'PERMISSIONS'>('ACCOUNT');
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Modal crear negocio para un dueño
  const [bizTargetOwner, setBizTargetOwner] = useState<OwnerRecord | null>(null);
  const [newBizForm, setNewBizForm] = useState({ name: '', currency: 'COP' });

  const [ownerForm, setOwnerForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    password: '',
    is_active: true,
    initial_business_name: '',
    initial_business_currency: 'COP',
    max_businesses: '',
    max_staff: '',
    branding: {
      brand_name: '360PARTES',
      brand_subtitle: 'Gestión comercial',
      logo_url: '',
      primary_color: '#0F4C81',
      accent_color: '#D97706',
      background_color: '#F4F5F7',
      surface_color: '#FFFFFF',
      sidebar_color: '#111827',
      text_color: '#0F172A',
      dark_background_color: '#0B0F17',
      dark_surface_color: '#131A26',
      dark_text_color: '#F1F5F9',
      contrast_level: 'standard',
      font_scale: 'md',
      border_radius: 'md',
      theme_mode: 'system',
      industry_type: 'GENERAL',
      item_label_singular: 'Producto',
      item_label_plural: 'Productos',
      business_label_singular: 'Negocio',
      business_label_plural: 'Negocios',
    } as TenantBranding,
    enabled_modules: {} as Record<string, boolean>,
    permissions_matrix: {} as Record<string, Record<string, boolean>>,
    ai_subscription: {
      status: 'inactive',
      months_to_add: 0,
      monthly_message_limit: '500',
      expires_at: '',
      reset_usage: false,
      used_this_month: 0,
    },
  });

  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return document.documentElement.classList.contains('dark') || localStorage.getItem('theme') === 'dark';
    }
    return false;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [schemaRes, overviewRes, ownersRes, bizRes, aiRes] = await Promise.all([
        apiClient.get<SchemaData>('/superadmin/schema'),
        apiClient.get('/superadmin/overview'),
        apiClient.get<OwnerRecord[]>('/superadmin/owners'),
        apiClient.get<GlobalBusinessRecord[]>('/superadmin/businesses'),
        apiClient.get('/superadmin/ai-settings'),
      ]);
      setSchema(schemaRes.data);
      setOverview(overviewRes.data);
      setOwners(ownersRes.data);
      setAllBusinesses(bizRes.data);
      setAiSettings(aiRes.data);
      setGroqModelInput(aiRes.data?.groq_model || 'llama-3.3-70b-versatile');
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || 'Error al cargar panel SuperAdmin');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const buildDefaultModules = () => {
    const map: Record<string, boolean> = {};
    (schema?.modules || []).forEach((m) => {
      map[m.key] = m.default;
    });
    return map;
  };

  const buildDefaultPermissions = (value = true) => {
    const map: Record<string, Record<string, boolean>> = {};
    (schema?.permissions || []).forEach((res) => {
      map[res.resource] = {};
      res.actions.forEach((a) => {
        map[res.resource][a.key] = value;
      });
    });
    return map;
  };

  const openCreateOwner = () => {
    setEditingOwner(null);
    setModalTab('ACCOUNT');
    setShowPassword(false);
    setOwnerForm({
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      password: '',
      is_active: true,
      initial_business_name: '',
      initial_business_currency: 'COP',
      max_businesses: '',
      max_staff: '',
      branding: {
        brand_name: 'Mi Plataforma',
        brand_subtitle: 'Gestión de inventario y ventas',
        logo_url: '',
        primary_color: '#0F4C81',
        accent_color: '#D97706',
        background_color: '#F4F5F7',
        surface_color: '#FFFFFF',
        sidebar_color: '#111827',
        text_color: '#0F172A',
        dark_background_color: '#0B0F17',
        dark_surface_color: '#131A26',
        dark_text_color: '#F1F5F9',
        contrast_level: 'standard',
        font_scale: 'md',
        border_radius: 'md',
        theme_mode: 'system',
        industry_type: 'GENERAL',
        item_label_singular: 'Producto',
        item_label_plural: 'Productos',
        business_label_singular: 'Sucursal',
        business_label_plural: 'Sucursales',
      },
      enabled_modules: buildDefaultModules(),
      permissions_matrix: buildDefaultPermissions(true),
      ai_subscription: {
        status: 'inactive',
        months_to_add: 0,
        monthly_message_limit: '500',
        expires_at: '',
        reset_usage: false,
        used_this_month: 0,
      },
    });
    setShowOwnerModal(true);
  };

  const openEditOwner = (owner: OwnerRecord, initialTab: 'ACCOUNT' | 'BRANDING' | 'MODULES' | 'PERMISSIONS' = 'ACCOUNT') => {
    setEditingOwner(owner);
    setModalTab(initialTab);
    setShowPassword(false);
    setOwnerForm({
      first_name: owner.first_name,
      last_name: owner.last_name,
      email: owner.email,
      phone: owner.phone || '',
      password: '',
      is_active: owner.is_active,
      initial_business_name: '',
      initial_business_currency: 'COP',
      max_businesses: owner.tenant_config.max_businesses ? String(owner.tenant_config.max_businesses) : '',
      max_staff: owner.tenant_config.max_staff ? String(owner.tenant_config.max_staff) : '',
      branding: {
        background_color: '#F4F5F7',
        surface_color: '#FFFFFF',
        sidebar_color: '#111827',
        text_color: '#0F172A',
        dark_background_color: '#0B0F17',
        dark_surface_color: '#131A26',
        dark_text_color: '#F1F5F9',
        contrast_level: 'standard',
        font_scale: 'md',
        border_radius: 'md',
        theme_mode: 'system',
        ...owner.tenant_config.branding,
        logo_url: owner.tenant_config.branding.logo_url || '',
      },
      enabled_modules: { ...buildDefaultModules(), ...owner.tenant_config.enabled_modules },
      permissions_matrix: JSON.parse(
        JSON.stringify({ ...buildDefaultPermissions(true), ...owner.tenant_config.permissions_matrix })
      ),
      ai_subscription: {
        status: owner.tenant_config.ai_subscription?.status || 'inactive',
        months_to_add: 0,
        monthly_message_limit: owner.tenant_config.ai_subscription?.monthly_limit
          ? String(owner.tenant_config.ai_subscription.monthly_limit)
          : '500',
        expires_at: owner.tenant_config.ai_subscription?.expires_at || '',
        reset_usage: false,
        used_this_month: owner.tenant_config.ai_subscription?.used_this_month || 0,
      },
    });
    setShowOwnerModal(true);
  };

  const applyIndustryPreset = (preset: IndustryPreset) => {
    setOwnerForm((prev) => ({
      ...prev,
      branding: {
        ...prev.branding,
        industry_type: preset.key,
        primary_color: preset.primary_color,
        accent_color: preset.accent_color,
        item_label_singular: preset.item_label_singular,
        item_label_plural: preset.item_label_plural,
        business_label_singular: preset.business_label_singular,
        business_label_plural: preset.business_label_plural,
      },
      enabled_modules: {
        ...prev.enabled_modules,
        spare_parts_fields: preset.spare_parts_fields,
      },
    }));
  };

  const applyModulePreset = (mode: 'ALL' | 'BASIC' | 'CATALOG_ONLY') => {
    const next = buildDefaultModules();
    if (mode === 'ALL') {
      Object.keys(next).forEach((k) => (next[k] = true));
    } else if (mode === 'BASIC') {
      const allowed = new Set(['dashboard', 'pos', 'inventory', 'categories', 'brands', 'availability', 'customers']);
      Object.keys(next).forEach((k) => (next[k] = allowed.has(k)));
    } else if (mode === 'CATALOG_ONLY') {
      const allowed = new Set(['inventory', 'categories', 'brands', 'availability', 'staff']);
      Object.keys(next).forEach((k) => (next[k] = allowed.has(k)));
    }
    setOwnerForm((prev) => ({ ...prev, enabled_modules: next }));
  };

  const applyPermissionPreset = (mode: 'ALL' | 'READ_ONLY') => {
    const next = buildDefaultPermissions(mode === 'ALL');
    if (mode === 'READ_ONLY') {
      Object.keys(next).forEach((res) => {
        Object.keys(next[res]).forEach((act) => {
          next[res][act] = act === 'view' || act === 'view_dashboard' || act === 'view_consolidated';
        });
      });
    }
    setOwnerForm((prev) => ({ ...prev, permissions_matrix: next }));
  };

  const toggleResourceRow = (resource: string, enabled: boolean) => {
    setOwnerForm((prev) => {
      const nextPerms = { ...prev.permissions_matrix };
      const row = { ...(nextPerms[resource] || {}) };
      Object.keys(row).forEach((k) => (row[k] = enabled));
      nextPerms[resource] = row;
      return { ...prev, permissions_matrix: nextPerms };
    });
  };

  const toggleSinglePermission = (resource: string, action: string) => {
    setOwnerForm((prev) => ({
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

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    setUploadingLogo(true);
    try {
      const { data } = await apiClient.post('/superadmin/upload-logo', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setOwnerForm((prev) => ({
        ...prev,
        branding: { ...prev.branding, logo_url: data.url },
      }));
      toast.success('Logo subido correctamente');
    } catch {
      toast.error('Error al subir el logo');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSaveOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOwner && ownerForm.password.trim().length < 6) {
      toast.warning('La contraseña del dueño debe tener mínimo 6 caracteres');
      setModalTab('ACCOUNT');
      return;
    }
    setSaving(true);
    try {
      const maxBiz = ownerForm.max_businesses.trim() ? Number(ownerForm.max_businesses) : null;
      const maxStf = ownerForm.max_staff.trim() ? Number(ownerForm.max_staff) : null;
      const brandingPayload = {
        ...ownerForm.branding,
        logo_url: ownerForm.branding.logo_url?.trim() || null,
      };

      const aiSubPayload: any = {
        status: ownerForm.ai_subscription.status,
        monthly_message_limit: ownerForm.ai_subscription.monthly_message_limit.trim()
          ? Number(ownerForm.ai_subscription.monthly_message_limit)
          : null,
        reset_usage: ownerForm.ai_subscription.reset_usage,
      };
      if (ownerForm.ai_subscription.months_to_add > 0) {
        aiSubPayload.months_to_add = ownerForm.ai_subscription.months_to_add;
      }

      if (editingOwner) {
        const payload: any = {
          first_name: ownerForm.first_name.trim(),
          last_name: ownerForm.last_name.trim(),
          email: ownerForm.email.trim(),
          phone: ownerForm.phone.trim() || null,
          is_active: ownerForm.is_active,
          branding: brandingPayload,
          enabled_modules: ownerForm.enabled_modules,
          permissions_matrix: ownerForm.permissions_matrix,
          max_businesses: maxBiz,
          max_staff: maxStf,
          ai_subscription: aiSubPayload,
        };
        if (ownerForm.password.trim()) {
          payload.new_password = ownerForm.password.trim();
        }
        await apiClient.put(`/superadmin/owners/${editingOwner.id}`, payload);
        toast.success('Configuración del dueño actualizada');
      } else {
        await apiClient.post('/superadmin/owners', {
          first_name: ownerForm.first_name.trim(),
          last_name: ownerForm.last_name.trim(),
          email: ownerForm.email.trim(),
          phone: ownerForm.phone.trim() || null,
          password: ownerForm.password.trim(),
          initial_business_name: ownerForm.initial_business_name.trim() || null,
          initial_business_currency: ownerForm.initial_business_currency.trim() || 'COP',
          branding: brandingPayload,
          enabled_modules: ownerForm.enabled_modules,
          permissions_matrix: ownerForm.permissions_matrix,
          max_businesses: maxBiz,
          max_staff: maxStf,
          ai_subscription: aiSubPayload,
        });
        toast.success('Nuevo dueño registrado correctamente');
      }
      setShowOwnerModal(false);
      fetchAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Error al guardar dueño');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateBizForOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bizTargetOwner || !newBizForm.name.trim()) return;
    setSaving(true);
    try {
      await apiClient.post(`/superadmin/owners/${bizTargetOwner.id}/businesses`, {
        name: newBizForm.name.trim(),
        currency: newBizForm.currency.trim() || 'COP',
      });
      toast.success(`Negocio creado para ${bizTargetOwner.first_name}`);
      setBizTargetOwner(null);
      setNewBizForm({ name: '', currency: 'COP' });
      fetchAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Error al crear negocio');
    } finally {
      setSaving(false);
    }
  };

  const enterBusiness = (b: { id: string; name: string; currency: string; logo?: string | null }) => {
    setCurrentBusiness({
      id: b.id,
      name: b.name,
      currency: b.currency || 'COP',
      logo: b.logo || undefined,
    });
    navigate('/dashboard');
  };

  const modulesByCategory = useMemo(() => {
    const groups: Record<string, ModuleMeta[]> = {};
    (schema?.modules || []).forEach((m) => {
      if (!groups[m.category]) groups[m.category] = [];
      groups[m.category].push(m);
    });
    return groups;
  }, [schema]);

  const filteredOwners = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return owners;
    return owners.filter(
      (o) =>
        `${o.first_name} ${o.last_name}`.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        (o.tenant_config.branding.brand_name || '').toLowerCase().includes(q)
    );
  }, [owners, search]);

  const filteredBusinesses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allBusinesses.filter((b) => {
      if (filterOwnerId && b.owner_id !== filterOwnerId) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        (b.owner_name || '').toLowerCase().includes(q) ||
        (b.owner_email || '').toLowerCase().includes(q)
      );
    });
  }, [allBusinesses, filterOwnerId, search]);

  const countActiveModules = (mods: Record<string, boolean>) =>
    Object.values(mods || {}).filter(Boolean).length;

  const countActivePerms = (perms: Record<string, Record<string, boolean>>) => {
    let active = 0;
    let total = 0;
    Object.values(perms || {}).forEach((row) => {
      Object.values(row || {}).forEach((val) => {
        total++;
        if (val) active++;
      });
    });
    return { active, total };
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-sans transition-colors">
      {/* Header SuperAdmin */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-600 text-white flex items-center justify-center shadow-lg">
              <Shield size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-black text-lg tracking-tight text-slate-900 dark:text-white">
                  Control Global · SuperAdmin
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-violet-100 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border border-violet-200/70 dark:border-violet-800/60">
                  Acceso Total SaaS
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {user?.email} · Administra dueños, negocios, personalización visual, módulos y matriz de permisos
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => navigate('/availability')}
              className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/50 text-xs font-bold hover:bg-emerald-600 hover:text-white transition cursor-pointer"
            >
              Disponibilidad Global
            </button>
            <button
              onClick={() => navigate('/businesses')}
              className="px-3 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-200/70 dark:border-indigo-800/50 text-xs font-bold hover:bg-indigo-600 hover:text-white transition cursor-pointer"
            >
              Vista Mis Negocios
            </button>
            <button
              onClick={fetchAll}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600 transition cursor-pointer"
              title="Actualizar"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600 transition cursor-pointer"
              title="Cambiar tema"
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              onClick={() => logout().then(() => navigate('/login', { replace: true }))}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200/70 dark:border-rose-800/50 text-xs font-bold hover:bg-rose-600 hover:text-white transition cursor-pointer"
            >
              <LogOut size={15} /> Salir
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* KPIs Globales */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Dueños</span>
              <Users size={16} className="text-indigo-500" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{overview?.total_owners ?? 0}</p>
            <p className="text-[11px] text-emerald-600 font-semibold">{overview?.active_owners ?? 0} activos</p>
          </div>

          <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Negocios</span>
              <Store size={16} className="text-blue-500" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{overview?.total_businesses ?? 0}</p>
            <p className="text-[11px] text-slate-400">Activos en plataforma</p>
          </div>

          <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Encargados</span>
              <Shield size={16} className="text-emerald-500" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white">{overview?.total_staff ?? 0}</p>
            <p className="text-[11px] text-slate-400">Solo consulta</p>
          </div>

          <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Productos</span>
              <Package size={16} className="text-amber-500" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white">
              {(overview?.total_products ?? 0).toLocaleString('es-CO')}
            </p>
            <p className="text-[11px] text-slate-400">Multi-inventario global</p>
          </div>

          <div className="col-span-2 lg:col-span-1 bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider">Ventas Globales</span>
              <DollarSign size={16} className="text-violet-500" />
            </div>
            <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 truncate">
              ${Number(overview?.total_sales ?? 0).toLocaleString('es-CO', { maximumFractionDigits: 0 })}
            </p>
            <p className="text-[11px] text-slate-400">Histórico acumulado</p>
          </div>
        </div>

        {/* Barra de pestañas + buscador + botón crear dueño */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('OWNERS')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                activeTab === 'OWNERS'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Users size={16} /> Dueños ({owners.length})
            </button>
            <button
              onClick={() => setActiveTab('BUSINESSES')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                activeTab === 'BUSINESSES'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Building2 size={16} /> Todos los Negocios ({allBusinesses.length})
            </button>
            <button
              onClick={() => setActiveTab('AUDIT')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                activeTab === 'AUDIT'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Activity size={16} /> Auditoría
            </button>
            <button
              onClick={() => setActiveTab('AI')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                activeTab === 'AI'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Sparkles size={16} /> Copiloto IA (Groq)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-1 md:justify-end">
            <div className="relative flex-1 md:max-w-xs">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={activeTab === 'OWNERS' ? 'Buscar dueño o marca...' : 'Buscar negocio o dueño...'}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/60 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            {activeTab === 'BUSINESSES' && (
              <select
                value={filterOwnerId}
                onChange={(e) => setFilterOwnerId(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/60 text-sm outline-none"
              >
                <option value="">Todos los dueños</option>
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.first_name} {o.last_name} ({o.email})
                  </option>
                ))}
              </select>
            )}

            <button
              onClick={openCreateOwner}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white text-sm font-bold shadow-md transition cursor-pointer"
            >
              <Plus size={18} /> Registrar Nuevo Dueño
            </button>
          </div>
        </div>

        {/* CONTENIDO TAB DUEÑOS / NEGOCIOS / AUDITORIA / GROQ AI */}
        {activeTab === 'AUDIT' ? (
          <SuperAdminAuditTab owners={owners} businesses={allBusinesses} />
        ) : activeTab === 'AI' ? (
          <div className="floating-container p-6 max-w-2xl space-y-5">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Sparkles size={19} className="text-amber-500" />
                  Motor de Inteligencia Artificial — Groq
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Configura la API Key de Groq y el modelo para el Copiloto IA flotante (Web y Móvil).
                </p>
              </div>
              <span
                className={`erp-badge ${
                  aiSettings?.configured
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                }`}
              >
                {aiSettings?.configured ? 'API KEY ACTIVA' : 'PENDIENTE API KEY'}
              </span>
            </div>

            {aiSettings?.masked_api_key && (
              <div className="p-3 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono-num">
                Llave actual configurada: <strong>{aiSettings.masked_api_key}</strong>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="label-field">Groq API Key (gsk_...)</label>
                <input
                  type="password"
                  value={groqKeyInput}
                  onChange={(e) => setGroqKeyInput(e.target.value)}
                  placeholder="Pega aquí tu nueva GROQ API Key (ej. gsk_...)"
                  className="input-field font-mono-num"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Deja vacío si solo deseas cambiar el modelo sin sobreescribir la API Key actual.
                </p>
              </div>

              <div>
                <label className="label-field">Modelo Groq</label>
                <select
                  value={groqModelInput}
                  onChange={(e) => setGroqModelInput(e.target.value)}
                  className="input-field font-mono-num"
                >
                  {(aiSettings?.available_models || ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant']).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                disabled={savingAiSettings}
                onClick={async () => {
                  setSavingAiSettings(true);
                  try {
                    const payload: any = { groq_model: groqModelInput };
                    if (groqKeyInput.trim()) payload.groq_api_key = groqKeyInput.trim();
                    const res = await apiClient.put('/superadmin/ai-settings', payload);
                    setAiSettings(res.data);
                    setGroqKeyInput('');
                    toast.success('Configuración de Groq IA guardada');
                  } catch (e: any) {
                    toast.error(e?.response?.data?.detail || 'Error al guardar configuración IA');
                  } finally {
                    setSavingAiSettings(false);
                  }
                }}
                className="btn-primary"
              >
                {savingAiSettings ? 'Guardando...' : 'Guardar configuración Groq'}
              </button>
            </div>
          </div>
        ) : loading ? (
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-16 text-center text-slate-400 border border-slate-200 dark:border-slate-700">
            Cargando información de plataforma...
          </div>
        ) : activeTab === 'OWNERS' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredOwners.map((owner) => {
              const branding = owner.tenant_config.branding;
              const activeMods = countActiveModules(owner.tenant_config.enabled_modules);
              const totalMods = schema?.modules.length || Object.keys(owner.tenant_config.enabled_modules).length;
              const permStats = countActivePerms(owner.tenant_config.permissions_matrix);

              return (
                <div
                  key={owner.id}
                  className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div
                        className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-base shadow-sm flex-shrink-0 overflow-hidden"
                        style={{ backgroundColor: branding.primary_color || '#4F46E5' }}
                      >
                        {branding.logo_url ? (
                          <img src={branding.logo_url} alt={branding.brand_name} className="w-full h-full object-cover" />
                        ) : (
                          (branding.brand_name || owner.first_name || '3').substring(0, 2).toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-base text-slate-900 dark:text-white truncate">
                            {owner.first_name} {owner.last_name}
                          </h3>
                          {owner.is_active ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                              <CheckCircle2 size={11} /> Activo
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400">
                              <Ban size={11} /> Suspendido
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{owner.email}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                            Marca: {branding.brand_name}
                          </span>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
                            {branding.industry_type}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => openEditOwner(owner, 'ACCOUNT')}
                      className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 hover:bg-indigo-600 hover:text-white transition cursor-pointer flex-shrink-0"
                      title="Configurar dueño"
                    >
                      <Settings2 size={17} />
                    </button>
                  </div>

                  {/* Métricas del dueño */}
                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                      <p className="text-sm font-black text-slate-900 dark:text-white">
                        {owner.businesses_count}
                        {owner.tenant_config.max_businesses ? `/${owner.tenant_config.max_businesses}` : ''}
                      </p>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase">Negocios</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                      <p className="text-sm font-black text-slate-900 dark:text-white">{owner.products_count}</p>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase">Ítems</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                      <p className="text-sm font-black text-indigo-600 dark:text-indigo-400">
                        {activeMods}/{totalMods}
                      </p>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase">Módulos</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                      <p className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                        {permStats.active}/{permStats.total}
                      </p>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase">Permisos</p>
                    </div>
                  </div>

                  {/* Negocios rápidos del dueño */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Negocios de este dueño
                      </span>
                      <button
                        onClick={() => {
                          setBizTargetOwner(owner);
                          setNewBizForm({ name: '', currency: 'COP' });
                        }}
                        className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        + Agregar negocio
                      </button>
                    </div>
                    {owner.businesses.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">Sin negocios registrados aún</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                        {owner.businesses.map((b) => (
                          <button
                            key={b.id}
                            onClick={() => enterBusiness(b)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700/70 hover:bg-indigo-600 hover:text-white text-xs font-semibold transition cursor-pointer"
                            title="Entrar a administrar este negocio como SuperAdmin"
                          >
                            <Store size={11} />
                            {b.name}
                            <ArrowUpRight size={11} />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Botones de acceso directo a cada matriz */}
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-700/70">
                    <button
                      onClick={() => openEditOwner(owner, 'BRANDING')}
                      className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-700/60 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold transition cursor-pointer"
                    >
                      <Palette size={14} className="text-pink-500" /> Visual
                    </button>
                    <button
                      onClick={() => openEditOwner(owner, 'MODULES')}
                      className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-700/60 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold transition cursor-pointer"
                    >
                      <Grid3X3 size={14} className="text-indigo-500" /> Módulos
                    </button>
                    <button
                      onClick={() => openEditOwner(owner, 'PERMISSIONS')}
                      className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-700/60 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold transition cursor-pointer"
                    >
                      <KeyRound size={14} className="text-emerald-500" /> Permisos
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* CONTENIDO TAB TODOS LOS NEGOCIOS */
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="px-5 py-3.5 text-xs font-bold uppercase text-slate-500 dark:text-slate-300">Negocio</th>
                    <th className="px-5 py-3.5 text-xs font-bold uppercase text-slate-500 dark:text-slate-300">Dueño</th>
                    <th className="px-5 py-3.5 text-xs font-bold uppercase text-slate-500 dark:text-slate-300">Productos</th>
                    <th className="px-5 py-3.5 text-xs font-bold uppercase text-slate-500 dark:text-slate-300">Stock Total</th>
                    <th className="px-5 py-3.5 text-xs font-bold uppercase text-slate-500 dark:text-slate-300 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBusinesses.map((b) => (
                    <tr
                      key={b.id}
                      className="border-b border-slate-100 dark:border-slate-700/70 hover:bg-slate-50 dark:hover:bg-slate-700/40 transition"
                    >
                      <td className="px-5 py-3.5 font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                          <Store size={17} />
                        </div>
                        <div>
                          <p>{b.name}</p>
                          <span className="text-[11px] font-medium text-slate-400">{b.currency}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        <p className="font-bold text-slate-700 dark:text-slate-200">{b.owner_name}</p>
                        <p className="text-slate-400">{b.owner_email || '-'}</p>
                      </td>
                      <td className="px-5 py-3.5 text-sm font-bold">{b.products_count}</td>
                      <td className="px-5 py-3.5 text-sm font-bold text-emerald-600 dark:text-emerald-400">
                        {Number(b.total_stock).toLocaleString('es-CO')}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => enterBusiness(b)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer"
                        >
                          Administrar <ArrowUpRight size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* MODAL CREAR / CONFIGURAR DUEÑO (4 PESTAÑAS) */}
      {showOwnerModal && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-5"
          onClick={() => setShowOwnerModal(false)}
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">
                  {editingOwner
                    ? `Configurar Dueño: ${editingOwner.first_name} ${editingOwner.last_name}`
                    : 'Registrar Nuevo Dueño (Tenant)'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Personaliza la identidad visual, habilita/bloquea módulos y define la matriz granular de permisos
                </p>
              </div>
              <button
                onClick={() => setShowOwnerModal(false)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-500 hover:text-slate-800 dark:text-slate-300"
              >
                <X size={18} />
              </button>
            </div>

            {/* Tabs del Modal */}
            <div className="px-6 pt-3 pb-2 border-b border-slate-100 dark:border-slate-700/70 flex flex-wrap gap-2 bg-slate-50/70 dark:bg-slate-900/40">
              {[
                { id: 'ACCOUNT', label: '1. Cuenta y Límites', icon: Users },
                { id: 'BRANDING', label: '2. Personalización Visual', icon: Palette },
                { id: 'MODULES', label: '3. Matriz de Módulos', icon: Grid3X3 },
                { id: 'PERMISSIONS', label: '4. Matriz de Permisos', icon: KeyRound },
              ].map((t) => {
                const Icon = t.icon;
                const active = modalTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setModalTab(t.id as any)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Icon size={14} /> {t.label}
                  </button>
                );
              })}
            </div>

            {/* Cuerpo scrollable */}
            <form onSubmit={handleSaveOwner} className="flex-1 flex flex-col overflow-hidden">
              <div className="flex-1 overflow-y-auto p-6 space-y-5">
                {/* TAB 1: CUENTA Y LIMITES */}
                {modalTab === 'ACCOUNT' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Nombre *</label>
                        <input
                          required
                          value={ownerForm.first_name}
                          onChange={(e) => setOwnerForm({ ...ownerForm, first_name: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Apellido *</label>
                        <input
                          required
                          value={ownerForm.last_name}
                          onChange={(e) => setOwnerForm({ ...ownerForm, last_name: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                          Correo electrónico *
                        </label>
                        <input
                          type="email"
                          required
                          value={ownerForm.email}
                          onChange={(e) => setOwnerForm({ ...ownerForm, email: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Teléfono</label>
                        <input
                          value={ownerForm.phone}
                          onChange={(e) => setOwnerForm({ ...ownerForm, phone: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="relative">
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                          {editingOwner ? 'Nueva contraseña (opcional)' : 'Contraseña inicial *'}
                        </label>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required={!editingOwner}
                          value={ownerForm.password}
                          onChange={(e) => setOwnerForm({ ...ownerForm, password: e.target.value })}
                          placeholder={editingOwner ? 'Dejar vacío para mantener' : 'Mínimo 6 caracteres'}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 pr-10 text-sm outline-none focus:border-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-8 text-slate-400"
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>

                      {editingOwner && (
                        <div className="flex items-end">
                          <label className="w-full flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={ownerForm.is_active}
                              onChange={(e) => setOwnerForm({ ...ownerForm, is_active: e.target.checked })}
                              className="w-4 h-4 rounded text-emerald-600"
                            />
                            <span className="text-xs font-bold">Cuenta activa (permitir acceso)</span>
                          </label>
                        </div>
                      )}
                    </div>

                    {!editingOwner && (
                      <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-800/50 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-indigo-800 dark:text-indigo-300 mb-1">
                            Primer negocio inicial (opcional)
                          </label>
                          <input
                            value={ownerForm.initial_business_name}
                            onChange={(e) => setOwnerForm({ ...ownerForm, initial_business_name: e.target.value })}
                            placeholder="Ej. Sede Principal"
                            className="w-full rounded-xl border border-indigo-200 dark:border-indigo-700 bg-white dark:bg-slate-800 p-2.5 text-sm outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-indigo-800 dark:text-indigo-300 mb-1">Moneda</label>
                          <input
                            value={ownerForm.initial_business_currency}
                            onChange={(e) => setOwnerForm({ ...ownerForm, initial_business_currency: e.target.value })}
                            className="w-full rounded-xl border border-indigo-200 dark:border-indigo-700 bg-white dark:bg-slate-800 p-2.5 text-sm outline-none"
                          />
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-700">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                          Límite máximo de negocios (vacío = ilimitado)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={ownerForm.max_businesses}
                          onChange={(e) => setOwnerForm({ ...ownerForm, max_businesses: e.target.value })}
                          placeholder="Ilimitado"
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 text-sm outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                          Límite máximo de encargados (vacío = ilimitado)
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={ownerForm.max_staff}
                          onChange={(e) => setOwnerForm({ ...ownerForm, max_staff: e.target.value })}
                          placeholder="Ilimitado"
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 text-sm outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: PERSONALIZACION VISUAL (WHITE-LABEL) */}
                {modalTab === 'BRANDING' && (
                  <div className="space-y-5">
                    {/* Presets de Industria */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                        <Sparkles size={14} className="text-indigo-500" /> Plantilla rápida por industria
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {(schema?.industries || []).map((preset) => {
                          const selected = ownerForm.branding.industry_type === preset.key;
                          return (
                            <button
                              key={preset.key}
                              type="button"
                              onClick={() => applyIndustryPreset(preset)}
                              className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                                selected
                                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50'
                                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                              }`}
                            >
                              <div className="flex items-center gap-2 mb-1">
                                <span
                                  className="w-3.5 h-3.5 rounded-full"
                                  style={{ backgroundColor: preset.primary_color }}
                                />
                                <span className="text-xs font-bold truncate">{preset.label}</span>
                              </div>
                              <p className="text-[11px] text-slate-400">
                                {preset.item_label_plural} · {preset.business_label_plural}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Vista previa en vivo */}
                    <div
                      className="p-4 rounded-2xl text-white flex items-center justify-between shadow-md"
                      style={{
                        background: `linear-gradient(135deg, ${ownerForm.branding.primary_color}, ${ownerForm.branding.accent_color})`,
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center font-black overflow-hidden">
                          {ownerForm.branding.logo_url ? (
                            <img src={ownerForm.branding.logo_url} alt="Logo" className="w-full h-full object-cover" />
                          ) : (
                            (ownerForm.branding.brand_name || '360').substring(0, 3).toUpperCase()
                          )}
                        </div>
                        <div>
                          <p className="font-black text-lg leading-tight">{ownerForm.branding.brand_name || 'Mi Marca'}</p>
                          <p className="text-xs opacity-90">{ownerForm.branding.brand_subtitle}</p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-bold">
                        Vista previa Web y Móvil
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                          Nombre visible de la plataforma
                        </label>
                        <input
                          value={ownerForm.branding.brand_name}
                          onChange={(e) =>
                            setOwnerForm({ ...ownerForm, branding: { ...ownerForm.branding, brand_name: e.target.value } })
                          }
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 text-sm outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Subtítulo</label>
                        <input
                          value={ownerForm.branding.brand_subtitle}
                          onChange={(e) =>
                            setOwnerForm({
                              ...ownerForm,
                              branding: { ...ownerForm.branding, brand_subtitle: e.target.value },
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 text-sm outline-none"
                        />
                      </div>
                    </div>

                    {/* Logo upload o URL */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                          URL del Logo (opcional)
                        </label>
                        <input
                          value={ownerForm.branding.logo_url || ''}
                          onChange={(e) =>
                            setOwnerForm({ ...ownerForm, branding: { ...ownerForm.branding, logo_url: e.target.value } })
                          }
                          placeholder="https://... o sube una imagen"
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 text-sm outline-none"
                        />
                      </div>
                      <label className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-xs font-bold cursor-pointer transition">
                        <Upload size={15} /> {uploadingLogo ? 'Subiendo...' : 'Subir Logo'}
                        <input type="file" accept="image/*" onChange={handleUploadLogo} className="hidden" />
                      </label>
                    </div>

                    {/* Colores */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
                          Color Principal
                        </label>
                        <div className="flex flex-wrap items-center gap-2">
                          {COLOR_SWATCHES.map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() =>
                                setOwnerForm({ ...ownerForm, branding: { ...ownerForm.branding, primary_color: hex } })
                              }
                              className={`w-7 h-7 rounded-lg transition cursor-pointer ${
                                ownerForm.branding.primary_color === hex ? 'ring-2 ring-offset-2 ring-indigo-500 scale-110' : ''
                              }`}
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                          <input
                            type="color"
                            value={ownerForm.branding.primary_color}
                            onChange={(e) =>
                              setOwnerForm({
                                ...ownerForm,
                                branding: { ...ownerForm.branding, primary_color: e.target.value },
                              })
                            }
                            className="w-8 h-8 rounded cursor-pointer border-0"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
                          Color de Acento
                        </label>
                        <div className="flex items-center gap-3">
                          <input
                            type="color"
                            value={ownerForm.branding.accent_color}
                            onChange={(e) =>
                              setOwnerForm({
                                ...ownerForm,
                                branding: { ...ownerForm.branding, accent_color: e.target.value },
                              })
                            }
                            className="w-10 h-10 rounded-lg cursor-pointer border-0"
                          />
                          <input
                            value={ownerForm.branding.accent_color}
                            onChange={(e) =>
                              setOwnerForm({
                                ...ownerForm,
                                branding: { ...ownerForm.branding, accent_color: e.target.value },
                              })
                            }
                            className="w-32 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2 text-sm font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Colores completos, contraste y tamaño de letra */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-700 space-y-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Paleta completa del sistema, contraste y tamaño de letra
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {[
                          { key: 'sidebar_color', label: 'Barra lateral' },
                          { key: 'background_color', label: 'Fondo claro' },
                          { key: 'surface_color', label: 'Tarjetas claro' },
                          { key: 'text_color', label: 'Texto claro' },
                          { key: 'dark_background_color', label: 'Fondo oscuro' },
                          { key: 'dark_surface_color', label: 'Tarjetas oscuro' },
                          { key: 'dark_text_color', label: 'Texto oscuro' },
                        ].map((c) => (
                          <div key={c.key} className="p-2 rounded-lg border border-slate-200 dark:border-slate-700">
                            <div className="text-[10.5px] font-semibold text-slate-500 mb-1">{c.label}</div>
                            <div className="flex items-center gap-1.5">
                              <input
                                type="color"
                                value={(ownerForm.branding as any)[c.key] || '#0F4C81'}
                                onChange={(e) =>
                                  setOwnerForm({
                                    ...ownerForm,
                                    branding: { ...ownerForm.branding, [c.key]: e.target.value },
                                  })
                                }
                                className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent p-0"
                              />
                              <input
                                value={(ownerForm.branding as any)[c.key] || ''}
                                onChange={(e) =>
                                  setOwnerForm({
                                    ...ownerForm,
                                    branding: { ...ownerForm.branding, [c.key]: e.target.value },
                                  })
                                }
                                className="w-full rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 px-1.5 py-1 text-[11px] font-mono"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 mb-1">Contraste</label>
                          <select
                            value={ownerForm.branding.contrast_level || 'standard'}
                            onChange={(e) =>
                              setOwnerForm({
                                ...ownerForm,
                                branding: { ...ownerForm.branding, contrast_level: e.target.value },
                              })
                            }
                            className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2 text-xs"
                          >
                            <option value="soft">Suave</option>
                            <option value="standard">Estándar</option>
                            <option value="high">Alto contraste</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 mb-1">Tamaño letra</label>
                          <select
                            value={ownerForm.branding.font_scale || 'md'}
                            onChange={(e) =>
                              setOwnerForm({
                                ...ownerForm,
                                branding: { ...ownerForm.branding, font_scale: e.target.value },
                              })
                            }
                            className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2 text-xs"
                          >
                            <option value="sm">Compacto</option>
                            <option value="md">Normal</option>
                            <option value="lg">Grande</option>
                            <option value="xl">Extra grande</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 mb-1">Bordes</label>
                          <select
                            value={ownerForm.branding.border_radius || 'md'}
                            onChange={(e) =>
                              setOwnerForm({
                                ...ownerForm,
                                branding: { ...ownerForm.branding, border_radius: e.target.value },
                              })
                            }
                            className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2 text-xs"
                          >
                            <option value="sharp">Rectos</option>
                            <option value="md">Precisión</option>
                            <option value="rounded">Suaves</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 mb-1">Modo color</label>
                          <select
                            value={ownerForm.branding.theme_mode || 'system'}
                            onChange={(e) =>
                              setOwnerForm({
                                ...ownerForm,
                                branding: { ...ownerForm.branding, theme_mode: e.target.value },
                              })
                            }
                            className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2 text-xs"
                          >
                            <option value="system">Sistema / Manual</option>
                            <option value="light">Claro</option>
                            <option value="dark">Oscuro</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Terminología personalizada */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100 dark:border-slate-700">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Ítem (singular)</label>
                        <input
                          value={ownerForm.branding.item_label_singular}
                          onChange={(e) =>
                            setOwnerForm({
                              ...ownerForm,
                              branding: { ...ownerForm.branding, item_label_singular: e.target.value },
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Ítems (plural)</label>
                        <input
                          value={ownerForm.branding.item_label_plural}
                          onChange={(e) =>
                            setOwnerForm({
                              ...ownerForm,
                              branding: { ...ownerForm.branding, item_label_plural: e.target.value },
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Negocio (singular)</label>
                        <input
                          value={ownerForm.branding.business_label_singular}
                          onChange={(e) =>
                            setOwnerForm({
                              ...ownerForm,
                              branding: { ...ownerForm.branding, business_label_singular: e.target.value },
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">Negocios (plural)</label>
                        <input
                          value={ownerForm.branding.business_label_plural}
                          onChange={(e) =>
                            setOwnerForm({
                              ...ownerForm,
                              branding: { ...ownerForm.branding, business_label_plural: e.target.value },
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 3: MATRIZ DE HABILITACION DE MODULOS */}
                {modalTab === 'MODULES' && (
                  <div className="space-y-4">
                    {/* Suscripción Mensual Copiloto IA */}
                    <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-xs font-bold flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                            <Sparkles size={14} /> Suscripción Mensual — Copiloto IA (Muñequito Flotante)
                          </div>
                          <p className="text-[11px] text-slate-500">
                            Para que este dueño vea al Copiloto IA debe tener el módulo <strong>Copiloto IA</strong> activo y una suscripción mensual vigente.
                          </p>
                        </div>
                        {ownerForm.ai_subscription.expires_at && (
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                            Vence: {new Date(ownerForm.ai_subscription.expires_at).toLocaleDateString('es-CO')}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 mb-1">Estado suscripción</label>
                          <select
                            value={ownerForm.ai_subscription.status}
                            onChange={(e) =>
                              setOwnerForm({
                                ...ownerForm,
                                enabled_modules: {
                                  ...ownerForm.enabled_modules,
                                  ai_copilot: e.target.value === 'active' || e.target.value === 'trial' ? true : ownerForm.enabled_modules.ai_copilot,
                                },
                                ai_subscription: { ...ownerForm.ai_subscription, status: e.target.value },
                              })
                            }
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2 text-xs"
                          >
                            <option value="inactive">Inactiva</option>
                            <option value="trial">Prueba (Trial)</option>
                            <option value="active">Activa (Mensual)</option>
                            <option value="expired">Vencida</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 mb-1">Extender vigencia</label>
                          <div className="flex gap-1.5">
                            {[1, 3, 12].map((m) => (
                              <button
                                key={m}
                                type="button"
                                onClick={() =>
                                  setOwnerForm({
                                    ...ownerForm,
                                    enabled_modules: { ...ownerForm.enabled_modules, ai_copilot: true },
                                    ai_subscription: {
                                      ...ownerForm.ai_subscription,
                                      status: 'active',
                                      months_to_add: m,
                                    },
                                  })
                                }
                                className={`flex-1 py-2 rounded-lg text-xs font-bold border transition ${
                                  ownerForm.ai_subscription.months_to_add === m
                                    ? 'bg-amber-600 text-white border-amber-600'
                                    : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600'
                                }`}
                              >
                                +{m}m
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 mb-1">
                            Límite mensual ({ownerForm.ai_subscription.used_this_month} usadas)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={ownerForm.ai_subscription.monthly_message_limit}
                            onChange={(e) =>
                              setOwnerForm({
                                ...ownerForm,
                                ai_subscription: {
                                  ...ownerForm.ai_subscription,
                                  monthly_message_limit: e.target.value,
                                },
                              })
                            }
                            placeholder="500 (vacío = ilimitado)"
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2 text-xs font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                        Activa o bloquea módulos completos para este dueño (Web y Móvil):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => applyModulePreset('ALL')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold cursor-pointer"
                        >
                          Habilitar todos
                        </button>
                        <button
                          type="button"
                          onClick={() => applyModulePreset('BASIC')}
                          className="px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 text-xs font-bold cursor-pointer"
                        >
                          Básico (POS + Inventario)
                        </button>
                        <button
                          type="button"
                          onClick={() => applyModulePreset('CATALOG_ONLY')}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 text-xs font-bold cursor-pointer"
                        >
                          Solo Catálogo / Stock
                        </button>
                      </div>
                    </div>

                    {Object.entries(modulesByCategory).map(([category, mods]) => (
                      <div key={category} className="space-y-2">
                        <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-400">{category}</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {mods.map((m) => {
                            const enabled = Boolean(ownerForm.enabled_modules[m.key]);
                            return (
                              <label
                                key={m.key}
                                className={`flex items-start justify-between gap-3 p-3.5 rounded-2xl border cursor-pointer transition ${
                                  enabled
                                    ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/50'
                                    : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-700 opacity-70'
                                }`}
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{m.label}</p>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{m.description}</p>
                                </div>
                                <input
                                  type="checkbox"
                                  checked={enabled}
                                  onChange={(e) =>
                                    setOwnerForm({
                                      ...ownerForm,
                                      enabled_modules: { ...ownerForm.enabled_modules, [m.key]: e.target.checked },
                                    })
                                  }
                                  className="w-5 h-5 rounded text-emerald-600 flex-shrink-0 mt-0.5"
                                />
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* TAB 4: MATRIZ DE PERMISOS GRANULAR */}
                {modalTab === 'PERMISSIONS' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                        Matriz Granular de Permisos (Recurso × Acción) — aplicada en API, Web y Móvil:
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => applyPermissionPreset('ALL')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold cursor-pointer"
                        >
                          Permitir todo
                        </button>
                        <button
                          type="button"
                          onClick={() => applyPermissionPreset('READ_ONLY')}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 text-xs font-bold cursor-pointer"
                        >
                          Solo lectura
                        </button>
                      </div>
                    </div>

                    <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                          <tr>
                            <th className="px-4 py-3 text-xs font-bold uppercase text-slate-500 dark:text-slate-300">
                              Recurso / Módulo
                            </th>
                            <th className="px-4 py-3 text-xs font-bold uppercase text-slate-500 dark:text-slate-300">
                              Acciones Permitidas
                            </th>
                            <th className="px-4 py-3 text-xs font-bold uppercase text-slate-500 dark:text-slate-300 text-right">
                              Fila
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {(schema?.permissions || []).map((res) => {
                            const rowMap = ownerForm.permissions_matrix[res.resource] || {};
                            const allChecked = res.actions.every((a) => Boolean(rowMap[a.key]));
                            return (
                              <tr
                                key={res.resource}
                                className="border-b border-slate-100 dark:border-slate-700/70 last:border-0"
                              >
                                <td className="px-4 py-3 font-bold text-xs text-slate-800 dark:text-slate-100 whitespace-nowrap">
                                  {res.label}
                                </td>
                                <td className="px-4 py-3">
                                  <div className="flex flex-wrap gap-2">
                                    {res.actions.map((act) => {
                                      const checked = Boolean(rowMap[act.key]);
                                      return (
                                        <button
                                          key={act.key}
                                          type="button"
                                          onClick={() => toggleSinglePermission(res.resource, act.key)}
                                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                                            checked
                                              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700'
                                              : 'bg-slate-50 dark:bg-slate-900/50 text-slate-400 border-slate-200 dark:border-slate-700 line-through'
                                          }`}
                                        >
                                          {checked ? <CheckSquare size={13} /> : <Square size={13} />}
                                          {act.label}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <button
                                    type="button"
                                    onClick={() => toggleResourceRow(res.resource, !allChecked)}
                                    className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                                  >
                                    {allChecked ? 'Quitar' : 'Todos'}
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Modal */}
              <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Módulos activos: <strong>{countActiveModules(ownerForm.enabled_modules)}</strong> · Permisos:{' '}
                  <strong>
                    {countActivePerms(ownerForm.permissions_matrix).active}/
                    {countActivePerms(ownerForm.permissions_matrix).total}
                  </strong>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowOwnerModal(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md disabled:opacity-50 cursor-pointer"
                  >
                    {saving ? 'Guardando...' : editingOwner ? 'Guardar Configuración' : 'Registrar Dueño'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal crear negocio para un dueño */}
      {bizTargetOwner && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setBizTargetOwner(null)}
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-3xl p-6 w-full max-w-md border border-slate-200 dark:border-slate-700 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold mb-1">Nuevo Negocio para {bizTargetOwner.first_name}</h3>
            <p className="text-xs text-slate-500 mb-4">{bizTargetOwner.email}</p>
            <form onSubmit={handleCreateBizForOwner} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">Nombre del negocio</label>
                <input
                  required
                  value={newBizForm.name}
                  onChange={(e) => setNewBizForm({ ...newBizForm, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Moneda</label>
                <input
                  required
                  value={newBizForm.currency}
                  onChange={(e) => setNewBizForm({ ...newBizForm, currency: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 text-sm outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBizTargetOwner(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold"
                >
                  {saving ? 'Creando...' : 'Crear Negocio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
