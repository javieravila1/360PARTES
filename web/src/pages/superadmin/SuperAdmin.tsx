import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import apiClient from '../../api/client';
import { useAuthStore, type TenantBranding, type AISubscription, type TenantBillingInfo } from '../../store/authStore';
import { useBusinessStore } from '../../store/businessStore';
import { businessPath, ROOT_DOMAIN, slugifySubdomain } from '../../utils/routes';
import SuperAdminAuditTab from '../../components/SuperAdminAuditTab';
import { SideDrawer } from '../../components/SideDrawer';
import AnimatedModal from '../../components/AnimatedModal';
import { SearchableSelect } from '../../components/SearchableSelect';
import ThemeCustomizerPopover from '../../components/ThemeCustomizerPopover';
import NotificationBell from '../../components/NotificationBell';
import UserProfileMenu from '../../components/UserProfileMenu';
import DesktopAppButton from '../../components/DesktopAppButton';
import TopbarHelpMenu from '../../components/TopbarHelpMenu';
import OnboardingVillagerTour from '../../components/OnboardingVillagerTour';
import ModuleQuickGuide from '../../components/ModuleQuickGuide';
import { SUPERADMIN_TAB_GUIDES, getFallbackGuide } from '../../utils/viewGuides';
import {
  SuperAdminPlansPanel,
  SuperAdminGeoPanel,
  SuperAdminPaymentsPanel,
  SuperAdminFiscalPanel,
} from './SuperAdminPlatformExtras';
import SuperAdminRolesPanel from './SuperAdminRolesPanel';
import OperationalSettingsPanel from '../settings/OperationalSettingsPanel';
import ActiveSessionsPanel from '../../components/ActiveSessionsPanel';
import {
  ResizableSidebarAside,
  SidebarBrandHeader,
  SidebarBusinessAvatar,
  SidebarPillItem,
  SidebarTreeGroup,
} from '../../components/SidebarNavPrimitives';
import type { SidebarStickerKey } from '../../components/SidebarIconGraphic';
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
  CheckCircle2,
  Ban,
  ArrowUpRight,
  ArrowRight,
  Upload,
  Trash2,
  Eye,
  EyeOff,
  Building2,
  RefreshCw,
  CheckSquare,
  Square,
  Sparkles,
  Activity,
  Home,
  ChevronDown,
  ChevronUp,
  Sliders,
  ShieldCheck,
  MoreHorizontal,
  Crown,
  Globe,
  CreditCard,
  FileText,
  MapPin,
  MonitorSmartphone,
  Layers,
  Landmark,
  Cpu,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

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
    slug?: string | null;
    branding: TenantBranding;
    enabled_modules: Record<string, boolean>;
    permissions_matrix: Record<string, Record<string, boolean>>;
    max_businesses?: number | null;
    max_staff?: number | null;
    ai_subscription?: AISubscription;
    billing?: TenantBillingInfo;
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
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuthStore();
  const setCurrentBusiness = useBusinessStore((s) => s.setCurrentBusiness);

  type SuperAdminTab = 'HOME' | 'OWNERS' | 'BUSINESSES' | 'ROLES' | 'AUDIT' | 'SESSIONS' | 'AI' | 'PLANS' | 'GEO' | 'PAYMENTS' | 'FISCAL' | 'SETTINGS';
  const VALID_TABS: SuperAdminTab[] = ['HOME', 'OWNERS', 'BUSINESSES', 'ROLES', 'AUDIT', 'SESSIONS', 'AI', 'PLANS', 'GEO', 'PAYMENTS', 'FISCAL', 'SETTINGS'];
  const [activeTab, setActiveTab] = useState<SuperAdminTab>(() => {
    const raw = (searchParams.get('tab') || '').toUpperCase() as SuperAdminTab;
    return VALID_TABS.includes(raw) ? raw : 'HOME';
  });
  const [createdCredentials, setCreatedCredentials] = useState<{
    name: string;
    email: string;
    temporary_password: string;
  } | null>(null);
  const [platformSummary, setPlatformSummary] = useState<{
    plans_count: number;
    countries_count: number;
    cities_count: number;
    total_businesses: number;
    geolocated_businesses: number;
    gateways_count: number;
    payment_links_count: number;
    paid_links_count: number;
    online_revenue_total: number;
    fiscal_configured_count: number;
    electronic_docs_count: number;
    electronic_docs_accepted: number;
  } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moduleSearch, setModuleSearch] = useState('');
  const [showAllSidebarBiz, setShowAllSidebarBiz] = useState(false);
  const [openGroups, setOpenGroups] = useState<{
    platform: boolean;
    security: boolean;
    fintech: boolean;
    system: boolean;
    businesses: boolean;
    ops: boolean;
  }>({
    platform: true,
    security: true,
    fintech: false,
    system: false,
    businesses: true,
    ops: false,
  });

  useEffect(() => {
    if (activeTab === 'OWNERS' || activeTab === 'BUSINESSES' || activeTab === 'PLANS') {
      setOpenGroups((g) => (g.platform ? g : { ...g, platform: true }));
    } else if (activeTab === 'ROLES' || activeTab === 'AUDIT' || activeTab === 'SESSIONS') {
      setOpenGroups((g) => (g.security ? g : { ...g, security: true }));
    } else if (activeTab === 'PAYMENTS' || activeTab === 'FISCAL') {
      setOpenGroups((g) => (g.fintech ? g : { ...g, fintech: true }));
    } else if (activeTab === 'GEO' || activeTab === 'AI' || activeTab === 'SETTINGS') {
      setOpenGroups((g) => (g.system ? g : { ...g, system: true }));
    }
  }, [activeTab]);
  const [recentAudit, setRecentAudit] = useState<
    {
      id: string;
      action: string;
      summary: string;
      user_name: string;
      business_name?: string | null;
      created_at: string;
    }[]
  >([]);
  const [auditStats, setAuditStats] = useState({
    total_logs: 0,
    logins_today: 0,
    updates_today: 0,
    deletes_today: 0,
  });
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
  const [search, setSearch] = useState<string>(() => searchParams.get('q') || '');
  const [filterOwnerId, setFilterOwnerId] = useState<string>(() => searchParams.get('owner') || '');

  useEffect(() => {
    const next = new URLSearchParams();
    if (activeTab !== 'HOME') next.set('tab', activeTab.toLowerCase());
    if (search.trim()) next.set('q', search.trim());
    if (filterOwnerId) next.set('owner', filterOwnerId);
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
  }, [activeTab, search, filterOwnerId, searchParams, setSearchParams]);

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
    slug: '',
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

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [schemaRes, overviewRes, ownersRes, bizRes, aiRes, auditRes, summaryRes] = await Promise.all([
        apiClient.get<SchemaData>('/superadmin/schema'),
        apiClient.get('/superadmin/overview'),
        apiClient.get<OwnerRecord[]>('/superadmin/owners'),
        apiClient.get<GlobalBusinessRecord[]>('/superadmin/businesses'),
        apiClient.get('/superadmin/ai-settings'),
        apiClient.get('/superadmin/audit-logs?limit=4&offset=0').catch(() => ({ data: null })),
        apiClient.get('/superadmin/platform-modules-summary').catch(() => ({ data: null })),
      ]);
      setSchema(schemaRes.data);
      setOverview(overviewRes.data);
      setOwners(ownersRes.data);
      setAllBusinesses(bizRes.data);
      setAiSettings(aiRes.data);
      setGroqModelInput(aiRes.data?.groq_model || 'llama-3.3-70b-versatile');
      if (summaryRes?.data) setPlatformSummary(summaryRes.data);
      if (auditRes?.data) {
        setRecentAudit(auditRes.data.items || []);
        if (auditRes.data.stats) setAuditStats(auditRes.data.stats);
      }
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('Error al cargar panel SuperAdmin'));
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
      slug: '',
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
      slug: owner.tenant_config.slug || '',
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
      toast.success(t('Logo subido correctamente'));
    } catch {
      toast.error(t('Error al subir el logo'));
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSaveOwner = async (e: React.FormEvent) => {
    e.preventDefault();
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
          slug: ownerForm.slug.trim().toLowerCase() || null,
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
        toast.success(t('Configuración del dueño actualizada'));
      } else {
        const res = await apiClient.post('/superadmin/owners', {
          first_name: ownerForm.first_name.trim(),
          last_name: ownerForm.last_name.trim(),
          email: ownerForm.email.trim(),
          phone: ownerForm.phone.trim() || null,
          slug: ownerForm.slug.trim().toLowerCase() || null,
          password: ownerForm.password.trim() || undefined,
          initial_business_name: ownerForm.initial_business_name.trim() || null,
          initial_business_currency: ownerForm.initial_business_currency.trim() || 'COP',
          branding: brandingPayload,
          enabled_modules: ownerForm.enabled_modules,
          permissions_matrix: ownerForm.permissions_matrix,
          max_businesses: maxBiz,
          max_staff: maxStf,
          ai_subscription: aiSubPayload,
        });
        toast.success(t('Nuevo dueño registrado con contraseña temporal genérica'));
        setCreatedCredentials({
          name: `${ownerForm.first_name.trim()} ${ownerForm.last_name.trim()}`.trim(),
          email: ownerForm.email.trim(),
          temporary_password: res.data?.temporary_password || '360Partes.2026*',
        });
      }
      setShowOwnerModal(false);
      fetchAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('Error al guardar dueño'));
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
      toast.success(t('Negocio creado para {{v0}}', { v0: bizTargetOwner.first_name }));
      setBizTargetOwner(null);
      setNewBizForm({ name: '', currency: 'COP' });
      fetchAll();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('Error al crear negocio'));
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
    navigate(businessPath(b.id, 'principal'));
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

  const brandName = user?.tenant_config?.branding?.brand_name || '360PARTES';
  const primaryColor = user?.tenant_config?.branding?.primary_color || '#0F4C81';
  const logoUrl = user?.tenant_config?.branding?.logo_url;
  const userFullName =
    `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || 'Superadministrador';

  const activeAiTenantsCount = useMemo(
    () => owners.filter((o) => Boolean(o.tenant_config?.ai_subscription?.is_active)).length,
    [owners]
  );

  const formattedNow = useMemo(
    () =>
      new Date().toLocaleDateString('es-CO', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    []
  );

  const formatAuditRelative = (iso?: string | null) => {
    if (!iso) return 'Reciente';
    const normalized = iso.endsWith('Z') || /[+-]\d{2}:\d{2}$/.test(iso) ? iso : `${iso}Z`;
    const d = new Date(normalized);
    if (Number.isNaN(d.getTime())) return iso;
    const diffMin = Math.max(0, Math.floor((Date.now() - d.getTime()) / 60000));
    if (diffMin < 1) return 'justo ahora';
    if (diffMin < 60) return `hace ${diffMin} min`;
    const diffH = Math.floor(diffMin / 60);
    if (diffH < 24) return `hace ${diffH} h`;
    return d.toLocaleDateString('es-CO', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  const SECTION_LABELS: Record<typeof activeTab, string> = {
    HOME: t('Inicio'),
    OWNERS: t('Dueños y Tenants'),
    BUSINESSES: t('Negocios y Sedes'),
    ROLES: t('Roles y Permisos Globales'),
    AUDIT: t('Auditoría y Trazabilidad'),
    SESSIONS: t('Sesiones y Dispositivos'),
    AI: t('Copiloto IA (Groq)'),
    PLANS: t('Planes SaaS'),
    GEO: t('Mapa Global de Sedes y Países'),
    PAYMENTS: t('Pasarelas y Pagos Online'),
    FISCAL: t('Facturación DIAN / Factus'),
    SETTINGS: t('Parametrización Operativa'),
  };

  type NavGroupKey = 'platform' | 'security' | 'fintech' | 'system';

  const adminNavGroups: Array<{
    id: NavGroupKey;
    title: string;
    icon: typeof Shield;
    iconColor: string;
    stickerKey: SidebarStickerKey;
    items: Array<{
      key: SuperAdminTab;
      label: string;
      icon: typeof Shield;
      iconColor: string;
      stickerKey: SidebarStickerKey;
      badge?: string | number;
      onClick: () => void;
    }>;
  }> = [
    {
      id: 'platform',
      title: t('Plataforma SaaS'),
      icon: Layers,
      iconColor: '#60A5FA',
      stickerKey: 'bi_builder',
      items: [
        {
          key: 'OWNERS',
          label: t('Dueños y Tenants'),
          icon: Users,
          iconColor: '#34D399',
          stickerKey: 'customers',
          badge: owners.length,
          onClick: () => {
            setActiveTab('OWNERS');
            setMobileMenuOpen(false);
          },
        },
        {
          key: 'BUSINESSES',
          label: t('Negocios y Sedes'),
          icon: Building2,
          iconColor: '#38BDF8',
          stickerKey: 'branches',
          badge: allBusinesses.length,
          onClick: () => {
            setActiveTab('BUSINESSES');
            setMobileMenuOpen(false);
          },
        },
        {
          key: 'PLANS',
          label: t('Planes y Licencias'),
          icon: Crown,
          iconColor: '#FBBF24',
          stickerKey: 'plans',
          badge: platformSummary?.plans_count || undefined,
          onClick: () => {
            setActiveTab('PLANS');
            setMobileMenuOpen(false);
          },
        },
      ],
    },
    {
      id: 'security',
      title: t('Seguridad y Acceso'),
      icon: ShieldCheck,
      iconColor: '#F43F5E',
      stickerKey: 'security',
      items: [
        {
          key: 'ROLES',
          label: t('Roles y Permisos'),
          icon: KeyRound,
          iconColor: '#38BDF8',
          stickerKey: 'security',
          onClick: () => {
            setActiveTab('ROLES');
            setMobileMenuOpen(false);
          },
        },
        {
          key: 'SESSIONS',
          label: t('Sesiones y Dispositivos'),
          icon: MonitorSmartphone,
          iconColor: '#22D3EE',
          stickerKey: 'sessions',
          onClick: () => {
            setActiveTab('SESSIONS');
            setMobileMenuOpen(false);
          },
        },
        {
          key: 'AUDIT',
          label: t('Auditoría y Trazabilidad'),
          icon: Activity,
          iconColor: '#FB7185',
          stickerKey: 'audit',
          badge: auditStats.total_logs > 0 ? auditStats.total_logs : undefined,
          onClick: () => {
            setActiveTab('AUDIT');
            setMobileMenuOpen(false);
          },
        },
      ],
    },
    {
      id: 'fintech',
      title: t('Fintech y Gobierno'),
      icon: Landmark,
      iconColor: '#2DD4BF',
      stickerKey: 'fintech',
      items: [
        {
          key: 'PAYMENTS',
          label: t('Pagos y Pasarelas'),
          icon: CreditCard,
          iconColor: '#2DD4BF',
          stickerKey: 'payments',
          badge: platformSummary?.gateways_count || undefined,
          onClick: () => {
            setActiveTab('PAYMENTS');
            setMobileMenuOpen(false);
          },
        },
        {
          key: 'FISCAL',
          label: t('DIAN / Factus'),
          icon: FileText,
          iconColor: '#4ADE80',
          stickerKey: 'fiscal',
          badge: platformSummary?.electronic_docs_count || undefined,
          onClick: () => {
            setActiveTab('FISCAL');
            setMobileMenuOpen(false);
          },
        },
      ],
    },
    {
      id: 'system',
      title: t('Sistema e IA'),
      icon: Cpu,
      iconColor: '#A78BFA',
      stickerKey: 'system',
      items: [
        {
          key: 'GEO',
          label: t('Mapa Global y Países'),
          icon: MapPin,
          iconColor: '#F43F5E',
          stickerKey: 'map',
          badge: platformSummary ? `${platformSummary.geolocated_businesses}/${platformSummary.total_businesses}` : undefined,
          onClick: () => {
            setActiveTab('GEO');
            setMobileMenuOpen(false);
          },
        },
        {
          key: 'AI',
          label: t('Copiloto IA (Groq)'),
          icon: Sparkles,
          iconColor: '#C084FC',
          stickerKey: 'ai',
          badge: aiSettings?.configured ? 'ON' : undefined,
          onClick: () => {
            setActiveTab('AI');
            setMobileMenuOpen(false);
          },
        },
        {
          key: 'SETTINGS',
          label: t('Parametrización'),
          icon: Sliders,
          iconColor: '#FBBF24',
          stickerKey: 'settings',
          onClick: () => {
            setActiveTab('SETTINGS');
            setMobileMenuOpen(false);
          },
        },
      ],
    },
  ];

  const opsNavItems: Array<{
    key: string;
    label: string;
    icon: typeof Store;
    iconColor: string;
    stickerKey: SidebarStickerKey;
    onClick: () => void;
  }> = [
    {
      key: 'go_businesses',
      label: t('Dueños Contratados'),
      icon: Store,
      iconColor: '#2DD4BF',
      stickerKey: 'branches',
      onClick: () => {
        setMobileMenuOpen(false);
        navigate('/businesses', { state: { returnTo: '/superadmin' } });
      },
    },
    {
      key: 'go_availability',
      label: t('Disponibilidad Global'),
      icon: Search,
      iconColor: '#22D3EE',
      stickerKey: 'search',
      onClick: () => {
        setMobileMenuOpen(false);
        navigate('/availability', { state: { returnTo: '/superadmin' } });
      },
    },
    {
      key: 'go_appearance',
      label: t('Mi Plan y Apariencia'),
      icon: Sliders,
      iconColor: '#A78BFA',
      stickerKey: 'plan',
      onClick: () => {
        setMobileMenuOpen(false);
        navigate('/my-system', { state: { initialTab: 'appearance', returnTo: '/superadmin' } });
      },
    },
  ];

  const qMod = moduleSearch.trim().toLowerCase();
  const filteredAdminGroups = adminNavGroups
    .map((group) => ({
      ...group,
      items: qMod
        ? group.items.filter(
            (i) =>
              i.label.toLowerCase().includes(qMod) ||
              group.title.toLowerCase().includes(qMod)
          )
        : group.items,
    }))
    .filter((g) => g.items.length > 0);
  const filteredOpsNav = qMod
    ? opsNavItems.filter((i) => i.label.toLowerCase().includes(qMod))
    : opsNavItems;
  const filteredSidebarOwners = qMod
    ? owners.filter(
        (o) =>
          `${o.first_name} ${o.last_name}`.toLowerCase().includes(qMod) ||
          o.email.toLowerCase().includes(qMod) ||
          (o.tenant_config?.branding?.brand_name || '').toLowerCase().includes(qMod)
      )
    : owners;
  const visibleSidebarOwners = showAllSidebarBiz
    ? filteredSidebarOwners
    : filteredSidebarOwners.slice(0, 6);

  const renderSidebarInner = (expanded: boolean, isMobile = false) => (
    <>
      {isMobile && (
        <SidebarBrandHeader
          expanded
          isMobile
          surface="sidebar"
          brandName={brandName}
          brandSubtitle="SuperAdmin SaaS"
          logoUrl={logoUrl}
          primaryColor={primaryColor}
          onToggle={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Buscador de módulos compacto */}
      {expanded && (
        <div className="px-3 pt-2 pb-2 shrink-0">
          <div className="relative">
            <Search size={13.5} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={moduleSearch}
              onChange={(e) => setModuleSearch(e.target.value)}
              placeholder={t('Buscar módulo o dueño...')}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-full bg-white/[0.06] border border-white/[0.08] text-slate-100 placeholder:text-slate-400 outline-none focus:border-white/25 transition"
            />
          </div>
        </div>
      )}

      {/* Navegación principal — Estilo YouTube con pills, guías curvas y flyouts en modo recogido */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-2 sidebar-scroll">
        <div className={expanded ? 'px-2.5 space-y-0.5' : 'px-2 space-y-1'}>
          {/* Acceso directo principal */}
          <SidebarPillItem
            onClick={() => {
              setActiveTab('HOME');
              setMobileMenuOpen(false);
            }}
            icon={Home}
            iconColor="#38BDF8"
            stickerKey="home"
            label={t('Principal')}
            active={activeTab === 'HOME'}
            expanded={expanded}
            primaryColor={primaryColor}
          />

          {/* Grupos divididos por dominio: Plataforma SaaS, Seguridad y Acceso, Fintech y Gobierno, Sistema e IA */}
          {filteredAdminGroups.map((group) => (
            <SidebarTreeGroup
              key={group.id}
              title={group.title}
              icon={group.icon}
              iconColor={group.iconColor}
              stickerKey={group.stickerKey}
              isOpen={Boolean(qMod) || openGroups[group.id]}
              onToggle={() => setOpenGroups((g) => ({ ...g, [group.id]: !g[group.id] }))}
              hasActiveChild={group.items.some((i) => i.key === activeTab)}
              expanded={expanded}
              primaryColor={primaryColor}
            >
              {group.items.map((item) => (
                <SidebarPillItem
                  key={item.key}
                  onClick={item.onClick}
                  icon={item.icon}
                  iconColor={item.iconColor}
                  stickerKey={item.stickerKey}
                  label={item.label}
                  active={activeTab === item.key}
                  expanded={expanded}
                  primaryColor={primaryColor}
                  badge={item.badge}
                  compact
                />
              ))}
            </SidebarTreeGroup>
          ))}

          {/* Grupo Dueños Contratados (clientes del SaaS) — disponible también en flyout recogido */}
          {filteredSidebarOwners.length > 0 && (
            <SidebarTreeGroup
              title={t('Clientes (Dueños)')}
              icon={Store}
              iconColor="#2DD4BF"
              stickerKey="branches"
              isOpen={openGroups.businesses}
              onToggle={() => setOpenGroups((g) => ({ ...g, businesses: !g.businesses }))}
              expanded={expanded}
              primaryColor={primaryColor}
            >
              {visibleSidebarOwners.map((owner, idx) => {
                const fullName = `${owner.first_name} ${owner.last_name}`.trim() || owner.email;
                const ownerBrandColor = owner.tenant_config?.branding?.primary_color || primaryColor;
                return (
                  <SidebarPillItem
                    key={owner.id}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setActiveTab('OWNERS');
                      setSearch(owner.email);
                    }}
                    avatar={
                      <SidebarBusinessAvatar
                        name={owner.tenant_config?.branding?.brand_name || fullName}
                        active={owner.is_active}
                        primaryColor={ownerBrandColor}
                        index={idx}
                      />
                    }
                    label={fullName}
                    badge={owner.businesses_count}
                    expanded={expanded}
                    primaryColor={primaryColor}
                    dotColor={owner.is_active ? '#38BDF8' : undefined}
                    compact
                  />
                );
              })}

              {filteredSidebarOwners.length > 6 && (
                <SidebarPillItem
                  onClick={() => setShowAllSidebarBiz((v) => !v)}
                  icon={showAllSidebarBiz ? ChevronUp : ChevronDown}
                  label={
                    showAllSidebarBiz
                      ? t('Mostrar menos')
                      : `${t('Mostrar más')} (${filteredSidebarOwners.length - 6})`
                  }
                  expanded={expanded}
                  primaryColor={primaryColor}
                  compact
                  keepFlyoutOpen
                />
              )}
            </SidebarTreeGroup>
          )}

          {/* Grupo Más / Operación global */}
          {filteredOpsNav.length > 0 && (
            <SidebarTreeGroup
              title={t('Más')}
              icon={MoreHorizontal}
              iconColor="#E2E8F0"
              stickerKey="more"
              isOpen={openGroups.ops}
              onToggle={() => setOpenGroups((g) => ({ ...g, ops: !g.ops }))}
              expanded={expanded}
              primaryColor={primaryColor}
            >
              {filteredOpsNav.map((item) => (
                <SidebarPillItem
                  key={item.key}
                  onClick={item.onClick}
                  icon={item.icon}
                  iconColor={item.iconColor}
                  stickerKey={item.stickerKey}
                  label={item.label}
                  expanded={expanded}
                  primaryColor={primaryColor}
                  compact
                />
              ))}
            </SidebarTreeGroup>
          )}
        </div>
      </nav>
    </>
  );

  return (
    <div className="flex flex-col h-screen overflow-hidden transition-colors">
      {/* Topbar global estilo YouTube: ☰ + Logo y Nombre siempre intactos incluso con sidebar recogido */}
      <header className="h-14 shrink-0 z-30 flex items-center justify-between pr-4 sm:pr-6 gap-3 liquid-glass-bar">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="hidden md:flex items-center shrink-0">
            <SidebarBrandHeader
              surface="topbar"
              expanded={sidebarOpen}
              brandName={brandName}
              brandSubtitle="SuperAdmin SaaS"
              logoUrl={logoUrl}
              primaryColor={primaryColor}
              onToggle={() => setSidebarOpen((v) => !v)}
            />
          </div>
          <div className="flex md:hidden items-center shrink-0">
            <SidebarBrandHeader
              surface="topbar"
              expanded={false}
              brandName={brandName}
              logoUrl={logoUrl}
              primaryColor={primaryColor}
              onToggle={() => setMobileMenuOpen(true)}
            />
          </div>

          <span className="hidden sm:inline-block h-5 w-px bg-slate-300/70 dark:bg-white/[0.12] shrink-0" />

          {/* Breadcrumb píldora Liquid Glass */}
          <div className="hidden sm:flex items-center gap-2 min-w-0 text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => setActiveTab('HOME')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold border transition cursor-pointer shrink-0 text-slate-900 dark:text-white"
              style={{
                backgroundColor: `color-mix(in srgb, ${primaryColor} 22%, transparent)`,
                borderColor: `color-mix(in srgb, ${primaryColor} 48%, rgba(255,255,255,0.2))`,
              }}
            >
              <Shield size={13} style={{ color: `color-mix(in srgb, ${primaryColor} 55%, #38bdf8)` }} />
              <span>{t('Consola')}</span>
            </button>
            <span className="text-slate-400">/</span>
            <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
              {SECTION_LABELS[activeTab]}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={fetchAll}
            className="p-2 liquid-glass-pill text-slate-600 dark:text-slate-200 cursor-pointer"
            title={t('Actualizar datos de plataforma')}
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>

          <DesktopAppButton />
          <TopbarHelpMenu
            isSuperAdminConsole
            onGoToRoles={() => setActiveTab('ROLES')}
          />
          <NotificationBell />
          <ThemeCustomizerPopover />

          <button
            type="button"
            onClick={openCreateOwner}
            className="hidden sm:inline-flex btn-primary text-xs px-3 py-1.5"
          >
            <Plus size={14} />  {t('Nuevo Dueño')} </button>

          <UserProfileMenu />
        </div>
      </header>

      {/* Cuerpo inferior: Sidebar a la izquierda + Contenido con scroll independiente */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Sidebar Desktop SuperAdmin — Regulable estilo VS Code (arrastrable, recogible y ocultable) */}
        <ResizableSidebarAside
          expanded={sidebarOpen}
          onExpandedChange={setSidebarOpen}
          primaryColor={primaryColor}
        >
          <div data-tour="sa-sidebar" className="h-full flex flex-col">
            {renderSidebarInner(sidebarOpen, false)}
          </div>
        </ResizableSidebarAside>
        <OnboardingVillagerTour mode="superadmin" />

        {/* Drawer Móvil SuperAdmin */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <div className="w-[268px] h-full flex flex-col liquid-glass-sidebar shadow-2xl select-none">
              {renderSidebarInner(true, true)}
            </div>
            <div className="flex-1 bg-slate-950/45 backdrop-blur-md" onClick={() => setMobileMenuOpen(false)} />
          </div>
        )}

        {/* Área Principal con scroll */}
        <div className="flex-1 h-full overflow-y-auto relative">
          <main className="px-4 sm:px-6 lg:px-8 py-6">
          <div key={activeTab} className="max-w-7xl mx-auto space-y-6 animate-page-enter">
            {activeTab !== 'ROLES' && (() => {
              const guide =
                SUPERADMIN_TAB_GUIDES[activeTab] ||
                getFallbackGuide(SECTION_LABELS[activeTab] || activeTab, `sa_${activeTab}`);
              return <ModuleQuickGuide key={guide.moduleKey} {...guide} />;
            })()}
            {/* VISTA INICIO HUB — Estilo Imagen 3 */}
            {activeTab === 'HOME' ? (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                {/* Columna principal izquierda (8 cols) */}
                <div className="xl:col-span-8 space-y-6">
                  {/* Saludo superior */}
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                       {t('Inicio')} </div>
                    <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white">
                      {t('Hola, {{v0}}', { v0: userFullName })}</h1>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                      {t('{{v0}} · Consola SaaS Multi-Tenant · {{v1}}', { v0: brandName, v1: formattedNow })}</p>
                  </div>

                  {/* Bloque 1: Administración y plataforma */}
                  <section className="space-y-3">
                    <div className="flex items-start gap-2.5">
                      <Shield size={18} style={{ color: primaryColor }} className="shrink-0 mt-0.5" />
                      <div>
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                           {t('Administración y plataforma')} </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                           {t('Gestión multi-tenant, dueños, matriz de módulos, auditoría global e inteligencia artificial.')} </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <button
                        type="button"
                        onClick={() => setActiveTab('OWNERS')}
                        className="group text-left floating-card p-4 sm:p-5 flex flex-col justify-between min-h-[146px] cursor-pointer"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-[var(--brand-primary)] transition">
                               {t('Dueños y Tenants')} </h3>
                            <Users size={16} style={{ color: primaryColor }} className="shrink-0" />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                             {t('Administra cuentas propietarias, branding corporativo, límites de sedes, módulos y permisos granulares.')} </p>
                        </div>
                        <div className="pt-4 mt-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                          <span className="font-mono-num">
                            {overview?.total_owners ?? owners.length}  {t('dueños ·')} {overview?.active_owners ?? 0}  {t('activos')} </span>
                          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('BUSINESSES')}
                        className="group text-left floating-card p-4 sm:p-5 flex flex-col justify-between min-h-[146px] cursor-pointer"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-[var(--brand-primary)] transition">
                               {t('Negocios y Sedes')} </h3>
                            <Building2 size={16} style={{ color: primaryColor }} className="shrink-0" />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                             {t('Visualiza todas las sedes activas, su volumen de productos y stock, y entra a operarlas en un clic.')} </p>
                        </div>
                        <div className="pt-4 mt-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                          <span className="font-mono-num">
                            {overview?.total_businesses ?? allBusinesses.length}  {t('negocios activos')} </span>
                          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('AUDIT')}
                        className="group text-left floating-card p-4 sm:p-5 flex flex-col justify-between min-h-[146px] cursor-pointer"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-[var(--brand-primary)] transition">
                               {t('Auditoría y Trazabilidad')} </h3>
                            <Activity size={16} style={{ color: primaryColor }} className="shrink-0" />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                             {t('Bitácora inmutable de accesos, creaciones, ediciones y eliminaciones con comparativo antes/después.')} </p>
                        </div>
                        <div className="pt-4 mt-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                          <span className="font-mono-num">
                            {t('{{v0}} eventos registrados', { v0: auditStats.total_logs.toLocaleString('es-CO') })}</span>
                          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('AI')}
                        className="group text-left floating-card p-4 sm:p-5 flex flex-col justify-between min-h-[146px] cursor-pointer"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-[var(--brand-primary)] transition">
                               {t('Copiloto IA (Groq)')} </h3>
                            <Sparkles size={16} className="text-amber-500 shrink-0" />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                             {t('Configura la llave global de Groq, selecciona el modelo LLM y controla las suscripciones IA por dueño.')} </p>
                        </div>
                        <div className="pt-4 mt-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                          <span className="font-mono-num">
                            {aiSettings?.configured ? t('Activo · {{v0}} tenants', { v0: activeAiTenantsCount }) : t('Pendiente API Key')}
                          </span>
                          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </button>
                    </div>
                  </section>

                  {/* Bloque 2: Fintech, Georreferenciación, Gobierno y Parametrización */}
                  <section className="space-y-3 pt-2">
                    <div className="flex items-start gap-2.5">
                      <Globe size={18} className="text-teal-500 shrink-0 mt-0.5" />
                      <div>
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                           {t('Fintech, Georreferenciación, Gobierno y Parametrización')} </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                           {t('Mapa global de todas las sedes, planes SaaS, pasarelas omnicanales (Wompi/MP/Stripe/Bre-B), DIAN Directo + Factus y reglas operativas.')} </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <button
                        type="button"
                        onClick={() => setActiveTab('GEO')}
                        className="group text-left floating-card p-4 sm:p-5 flex flex-col justify-between min-h-[138px] cursor-pointer"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-teal-500 transition">
                               {t('Mapa Global de Sedes y Países')} </h3>
                            <MapPin size={16} className="text-teal-500 shrink-0" />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                             {t('Visualiza y ubica todas las sedes de todos los dueños en OpenStreetMap + catálogo de países y municipios DANE.')} </p>
                        </div>
                        <div className="pt-4 mt-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                          <span className="font-mono-num">
                            {platformSummary ? t('{{v0}}/{{v1}} sedes en mapa · {{v2}} países', { v0: platformSummary.geolocated_businesses, v1: platformSummary.total_businesses, v2: platformSummary.countries_count }) : t('{{v0}} sedes', { v0: allBusinesses.length })}
                          </span>
                          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('PLANS')}
                        className="group text-left floating-card p-4 sm:p-5 flex flex-col justify-between min-h-[138px] cursor-pointer"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-amber-500 transition">
                               {t('Planes SaaS Reutilizables')} </h3>
                            <Crown size={16} className="text-amber-500 shrink-0" />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                             {t('Crea planes comerciales (Starter, Pro, Enterprise) con límites de sedes/IA y asígnalos en un clic.')} </p>
                        </div>
                        <div className="pt-4 mt-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                          <span className="font-mono-num">
                            {platformSummary?.plans_count ?? 0}  {t('planes activos')} </span>
                          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('PAYMENTS')}
                        className="group text-left floating-card p-4 sm:p-5 flex flex-col justify-between min-h-[138px] cursor-pointer"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-sky-500 transition">
                               {t('Pasarelas Omnicanales y Links')} </h3>
                            <CreditCard size={16} className="text-sky-500 shrink-0" />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                             {t('Monitor global de Wompi (PSE/Nequi/Bre-B), Mercado Pago, Stripe, links QR y ventas automáticas online.')} </p>
                        </div>
                        <div className="pt-4 mt-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                          <span className="font-mono-num">
                            {platformSummary ? t('{{v0}} pasarelas · {{v1}} links', { v0: platformSummary.gateways_count, v1: platformSummary.payment_links_count }) : t('Monitor omnicanal')}
                          </span>
                          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('FISCAL')}
                        className="group text-left floating-card p-4 sm:p-5 flex flex-col justify-between min-h-[138px] cursor-pointer"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-emerald-500 transition">
                               {t('Facturación Electrónica DIAN &amp; Factus')} </h3>
                            <FileText size={16} className="text-emerald-500 shrink-0" />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                             {t('Conexión Directa DIAN (UBL 2.1 + XAdES-BES .p12) y Factus API Colombia en todas las sedes.')} </p>
                        </div>
                        <div className="pt-4 mt-2 flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                          <span className="font-mono-num">
                            {platformSummary ? t('{{v0}} sedes · {{v1}} docs', { v0: platformSummary.fiscal_configured_count, v1: platformSummary.electronic_docs_count }) : t('Monitor fiscal')}
                          </span>
                          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('SETTINGS')}
                        className="group text-left floating-card p-4 sm:p-5 flex flex-col justify-between min-h-[126px] cursor-pointer sm:col-span-2"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-[var(--brand-primary)] transition">
                               {t('Parametrización Operativa del Sistema')} </h3>
                            <Sliders size={16} style={{ color: primaryColor }} className="shrink-0" />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                             {t('País, moneda, IVA/impuestos, plantilla de tickets (58mm/80mm/A4), consecutivos atómicos, catálogos, reglas stock/precio, campos por industria, plantillas de roles e IA BYOK.')} </p>
                        </div>
                        <div className="pt-3 flex items-center justify-between text-xs font-medium" style={{ color: primaryColor }}>
                          <span>{t('Abrir panel completo de parametrización')}</span>
                          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </button>
                    </div>
                  </section>

                  {/* Bloque 3: Operación y accesos rápidos */}
                  <section className="space-y-3 pt-2">
                    <div className="flex items-start gap-2.5">
                      <Store size={18} className="text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                           {t('Operación global y entorno')} </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                           {t('Accesos directos a consulta multi-sede, operación de negocios y personalización visual.')} </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <button
                        type="button"
                        onClick={() => navigate('/availability', { state: { returnTo: '/superadmin' } })}
                        className="group text-left floating-card p-4 flex flex-col justify-between min-h-[118px] cursor-pointer"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                               {t('Disponibilidad Global')} </h3>
                            <Search size={15} className="text-slate-400 shrink-0" />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                             {t('Consulta stock en tiempo real y precios entre todas las bodegas y sedes.')} </p>
                        </div>
                        <div className="pt-3 flex items-center justify-between text-xs font-medium text-slate-500">
                          <span>{t('{{v0}} productos', { v0: (overview?.total_products ?? 0).toLocaleString('es-CO') })}</span>
                          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => navigate('/businesses', { state: { returnTo: '/superadmin' } })}
                        className="group text-left floating-card p-4 flex flex-col justify-between min-h-[118px] cursor-pointer"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                               {t('Dueños Contratados')} </h3>
                            <Store size={15} className="text-slate-400 shrink-0" />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                             {t('Visualiza los administradores propietarios contratados e inspecciona sus sedes.')} </p>
                        </div>
                        <div className="pt-3 flex items-center justify-between text-xs font-medium text-slate-500">
                          <span>{t('Selector operativo')}</span>
                          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          navigate('/my-system', {
                            state: { initialTab: 'appearance', returnTo: '/superadmin' },
                          })
                        }
                        className="group text-left floating-card p-4 flex flex-col justify-between min-h-[118px] cursor-pointer"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                               {t('Personalización Visual')} </h3>
                            <Palette size={15} style={{ color: primaryColor }} className="shrink-0" />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                             {t('Ajusta paletas, identidad, tipografía, contraste y preferencias del portal.')} </p>
                        </div>
                        <div className="pt-3 flex items-center justify-between text-xs font-medium text-slate-500">
                          <span>{t('Vista completa')}</span>
                          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={openCreateOwner}
                        className="group text-left floating-card p-4 flex flex-col justify-between min-h-[118px] cursor-pointer"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                               {t('Registrar Nuevo Dueño')} </h3>
                            <Plus size={15} style={{ color: primaryColor }} className="shrink-0" />
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                             {t('Aprovisiona un nuevo tenant con marca, industria, negocio inicial y matriz de acceso.')} </p>
                        </div>
                        <div className="pt-3 flex items-center justify-between text-xs font-medium" style={{ color: primaryColor }}>
                          <span>{t('Crear cuenta tenant')}</span>
                          <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                      </button>
                    </div>
                  </section>
                </div>

                {/* Columna lateral derecha de resúmenes vivos (4 cols — estilo Imagen 3) */}
                <aside className="xl:col-span-4 space-y-4">
                  {/* Tarjeta 1: Actividad y seguridad reciente */}
                  <div className="floating-card p-4 sm:p-5 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                        <ShieldCheck size={16} style={{ color: primaryColor }} />
                         {t('Mi seguridad y actividad')} </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('AUDIT')}
                        className="text-xs font-medium hover:underline cursor-pointer"
                        style={{ color: primaryColor }}
                      >
                         {t('Ver todo')} </button>
                    </div>

                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      <strong className="text-slate-800 dark:text-slate-200 font-mono-num">
                        {auditStats.logins_today}
                      </strong>{' '}
                       {t('inicios de sesión hoy')} </div>

                    <div className="space-y-2.5">
                      {recentAudit.length === 0 ? (
                        <div className="text-xs text-slate-400 py-2">{t('Sin eventos recientes registrados.')}</div>
                      ) : (
                        recentAudit.map((ev) => (
                          <div
                            key={ev.id}
                            className="flex items-start justify-between gap-2.5 pb-2.5 border-b border-slate-200/60 dark:border-slate-800/80 last:border-b-0 last:pb-0"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-medium text-slate-800 dark:text-slate-100 truncate">
                                {ev.summary || ev.action}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate mt-0.5">
                                {formatAuditRelative(ev.created_at)} · {ev.user_name}
                              </div>
                            </div>
                            <span className="erp-badge shrink-0 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-[10px]">
                              {ev.action}
                            </span>
                          </div>
                        ))
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab('AUDIT')}
                      className="text-xs font-medium hover:underline cursor-pointer"
                      style={{ color: primaryColor }}
                    >
                       {t('Ver historial completo')} </button>
                  </div>

                  {/* Tarjeta 2: Plataforma SaaS (KPIs consolidados) */}
                  <div className="floating-card p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                        <Building2 size={16} style={{ color: primaryColor }} />
                         {t('Plataforma SaaS')} </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('OWNERS')}
                        className="text-xs font-medium hover:underline cursor-pointer"
                        style={{ color: primaryColor }}
                      >
                         {t('Ver dueños')} </button>
                    </div>

                    <dl className="space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">{t('Dueños activos')}</dt>
                        <dd className="font-mono-num font-semibold text-slate-900 dark:text-white">
                          {overview?.active_owners ?? 0} / {overview?.total_owners ?? 0}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">{t('Negocios / Sedes')}</dt>
                        <dd className="font-mono-num font-semibold text-slate-900 dark:text-white">
                          {overview?.total_businesses ?? 0}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">{t('Encargados activos')}</dt>
                        <dd className="font-mono-num font-semibold text-slate-900 dark:text-white">
                          {overview?.total_staff ?? 0}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">{t('Productos multi-inventario')}</dt>
                        <dd className="font-mono-num font-semibold text-slate-900 dark:text-white">
                          {(overview?.total_products ?? 0).toLocaleString('es-CO')}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/70 dark:border-slate-800">
                        <dt className="text-slate-500 dark:text-slate-400">{t('Ventas acumuladas')}</dt>
                        <dd className="font-mono-num font-semibold text-emerald-600 dark:text-emerald-400">
                          ${Number(overview?.total_sales ?? 0).toLocaleString('es-CO', { maximumFractionDigits: 0 })}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Tarjeta 3: Auditoría del día */}
                  <div className="floating-card p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                        <Activity size={16} style={{ color: primaryColor }} />
                         {t('Auditoría de la plataforma')} </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('AUDIT')}
                        className="text-xs font-medium hover:underline cursor-pointer"
                        style={{ color: primaryColor }}
                      >
                         {t('Ver registro')} </button>
                    </div>
                    <dl className="space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">{t('Eventos registrados')}</dt>
                        <dd className="font-mono-num font-semibold text-slate-900 dark:text-white">
                          {auditStats.total_logs.toLocaleString('es-CO')}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">{t('Modificaciones hoy')}</dt>
                        <dd className="font-mono-num font-semibold text-amber-600 dark:text-amber-400">
                          {auditStats.updates_today}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">{t('Eliminaciones hoy')}</dt>
                        <dd className="font-mono-num font-semibold text-rose-600 dark:text-rose-400">
                          {auditStats.deletes_today}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Tarjeta 4: Copiloto IA */}
                  <div className="floating-card p-4 sm:p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                        <Sparkles size={15} className="text-amber-500" />
                         {t('Copiloto IA (Groq)')} </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('AI')}
                        className="text-xs font-medium hover:underline cursor-pointer"
                        style={{ color: primaryColor }}
                      >
                         {t('Configurar')} </button>
                    </div>
                    <dl className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">{t('Estado API')}</dt>
                        <dd className={`font-semibold ${aiSettings?.configured ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                          {aiSettings?.configured ? t('Activa') : t('Pendiente')}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-slate-500 dark:text-slate-400 shrink-0">{t('Modelo')}</dt>
                        <dd className="font-mono-num text-[11px] text-slate-700 dark:text-slate-200 truncate">
                          {aiSettings?.groq_model || '—'}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt className="text-slate-500 dark:text-slate-400">{t('Tenants con IA')}</dt>
                        <dd className="font-mono-num font-semibold text-slate-900 dark:text-white">
                          {activeAiTenantsCount}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </aside>
              </div>
            ) : (
              <>
                {/* KPIs compactos para secciones operativas */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
                  <div className="floating-card p-4">
                    <div className="flex items-center justify-between text-slate-500 mb-1.5">
                      <span className="text-[11px] font-mono-num uppercase tracking-wider">{t('Dueños')}</span>
                      <Users size={15} />
                    </div>
                    <p className="text-2xl font-semibold font-mono-num">{overview?.total_owners ?? 0}</p>
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">{overview?.active_owners ?? 0}  {t('activos')}</p>
                  </div>

                  <div className="floating-card p-4">
                    <div className="flex items-center justify-between text-slate-500 mb-1.5">
                      <span className="text-[11px] font-mono-num uppercase tracking-wider">{t('Negocios')}</span>
                      <Store size={15} />
                    </div>
                    <p className="text-2xl font-semibold font-mono-num">{overview?.total_businesses ?? 0}</p>
                    <p className="text-[11px] text-slate-500">{t('Activos en plataforma')}</p>
                  </div>

                  <div className="floating-card p-4">
                    <div className="flex items-center justify-between text-slate-500 mb-1.5">
                      <span className="text-[11px] font-mono-num uppercase tracking-wider">{t('Encargados')}</span>
                      <Shield size={15} />
                    </div>
                    <p className="text-2xl font-semibold font-mono-num">{overview?.total_staff ?? 0}</p>
                    <p className="text-[11px] text-slate-500">{t('Permisos parametrizados')}</p>
                  </div>

                  <div className="floating-card p-4">
                    <div className="flex items-center justify-between text-slate-500 mb-1.5">
                      <span className="text-[11px] font-mono-num uppercase tracking-wider">{t('Productos')}</span>
                      <Package size={15} />
                    </div>
                    <p className="text-2xl font-semibold font-mono-num">
                      {(overview?.total_products ?? 0).toLocaleString('es-CO')}
                    </p>
                    <p className="text-[11px] text-slate-500">{t('Multi-inventario global')}</p>
                  </div>

                  <div className="col-span-2 lg:col-span-1 floating-card p-4">
                    <div className="flex items-center justify-between text-slate-500 mb-1.5">
                      <span className="text-[11px] font-mono-num uppercase tracking-wider">{t('Ventas Globales')}</span>
                      <DollarSign size={15} />
                    </div>
                    <p className="text-xl font-semibold font-mono-num text-emerald-600 dark:text-emerald-400 truncate">
                      ${Number(overview?.total_sales ?? 0).toLocaleString('es-CO', { maximumFractionDigits: 0 })}
                    </p>
                    <p className="text-[11px] text-slate-500">{t('Histórico acumulado')}</p>
                  </div>
                </div>

                {/* Barra de filtros para Dueños / Negocios */}
                {(activeTab === 'OWNERS' || activeTab === 'BUSINESSES') && (
                  <div className="floating-card p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                        {activeTab === 'OWNERS'
                          ? t('Dueños y Tenants ({{v0}})', { v0: filteredOwners.length })
                          : t('Negocios y Sedes ({{v0}})', { v0: filteredBusinesses.length })}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 flex-1 lg:justify-end">
                      <div className="relative flex-1 lg:max-w-xs">
                        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder={activeTab === 'OWNERS' ? t('Buscar dueño o marca...') : t('Buscar negocio o dueño...')}
                          className="input-field pl-9 py-2"
                        />
                      </div>

                      {activeTab === 'BUSINESSES' && (
                        <div className="min-w-[240px]">
                          <SearchableSelect
                            value={filterOwnerId}
                            onChange={setFilterOwnerId}
                            placeholder={t('Todos los dueños')}
                            emptyLabel="Todos los dueños"
                            searchPlaceholder="Buscar dueño..."
                            options={owners.map((o) => ({
                              value: o.id,
                              label: `${o.first_name} ${o.last_name}`,
                              sublabel: o.email,
                            }))}
                          />
                        </div>
                      )}

                      <button onClick={openCreateOwner} className="btn-primary text-xs sm:text-sm py-2">
                        <Plus size={16} />  {t('Registrar Dueño')} </button>
                    </div>
                  </div>
                )}

                {/* CONTENIDO TAB DUEÑOS / NEGOCIOS / AUDITORIA / GROQ AI / PLANES / GEO / PAYMENTS / FISCAL / SETTINGS */}
                {activeTab === 'PLANS' ? (
                  <SuperAdminPlansPanel owners={owners} onRefresh={fetchAll} />
                ) : activeTab === 'ROLES' ? (
                  <SuperAdminRolesPanel owners={owners} onRefresh={fetchAll} />
                ) : activeTab === 'GEO' ? (
                  <SuperAdminGeoPanel />
                ) : activeTab === 'PAYMENTS' ? (
                  <SuperAdminPaymentsPanel />
                ) : activeTab === 'FISCAL' ? (
                  <SuperAdminFiscalPanel />
                ) : activeTab === 'SETTINGS' ? (
                  <OperationalSettingsPanel />
                ) : activeTab === 'AUDIT' ? (
                  <SuperAdminAuditTab owners={owners} businesses={allBusinesses} />
                ) : activeTab === 'SESSIONS' ? (
                  <ActiveSessionsPanel mode="superadmin" owners={owners} />
                ) : activeTab === 'AI' ? (
          <div className="floating-container p-6 max-w-2xl space-y-5">
            <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Sparkles size={19} className="text-amber-500" />
                   {t('Motor de Inteligencia Artificial — Groq')} </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                   {t('Configura la API Key de Groq y el modelo para el Copiloto IA flotante (Web y Móvil).')} </p>
              </div>
              <span
                className={`erp-badge ${
                  aiSettings?.configured
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                }`}
              >
                {aiSettings?.configured ? t('API KEY ACTIVA') : t('PENDIENTE API KEY')}
              </span>
            </div>

            {aiSettings?.masked_api_key && (
              <div className="p-3 rounded-md bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono-num">
                 {t('Llave actual configurada:')} <strong>{aiSettings.masked_api_key}</strong>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="label-field">{t('Groq API Key (gsk_...)')}</label>
                <input
                  type="password"
                  value={groqKeyInput}
                  onChange={(e) => setGroqKeyInput(e.target.value)}
                  placeholder={t('Pega aquí tu nueva GROQ API Key (ej. gsk_...)')}
                  className="input-field font-mono-num"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                   {t('Deja vacío si solo deseas cambiar el modelo sin sobreescribir la API Key actual.')} </p>
              </div>

              <div>
                <label className="label-field">{t('Modelo Groq')}</label>
                <SearchableSelect
                  value={groqModelInput}
                  onChange={setGroqModelInput}
                  allowClear={false}
                  searchPlaceholder="Buscar modelo..."
                  options={(aiSettings?.available_models || ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant']).map((m) => ({
                    value: m,
                    label: m,
                  }))}
                />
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
                    toast.success(t('Configuración de Groq IA guardada'));
                  } catch (e: any) {
                    toast.error(e?.response?.data?.detail || t('Error al guardar configuración IA'));
                  } finally {
                    setSavingAiSettings(false);
                  }
                }}
                className="btn-primary"
              >
                {savingAiSettings ? t('Guardando...') : t('Guardar configuración Groq')}
              </button>
            </div>
          </div>
        ) : loading ? (
          <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] rounded-2xl p-16 text-center text-slate-400 border border-slate-200 dark:border-slate-700">
             {t('Cargando información de plataforma...')} </div>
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
                  className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-5 flex flex-col justify-between gap-4"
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
                              <CheckCircle2 size={11} />  {t('Activo')} </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400">
                              <Ban size={11} />  {t('Suspendido')} </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{owner.email}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                            {t('Marca: {{v0}}', { v0: branding.brand_name })}</span>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
                            {branding.industry_type}
                          </span>
                          {owner.tenant_config.slug && (
                            <button
                              type="button"
                              onClick={() => {
                                const url = `https://${owner.tenant_config.slug}.${ROOT_DOMAIN}`;
                                navigator.clipboard?.writeText(url);
                                toast.success(t('Subdominio copiado: {{v0}}', { v0: url }));
                              }}
                              className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border border-sky-200/70 dark:border-sky-800/50 hover:bg-sky-100 dark:hover:bg-sky-900/50 transition cursor-pointer"
                              title={t('Clic para copiar el enlace del subdominio')}
                            >
                              {owner.tenant_config.slug}.{ROOT_DOMAIN}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => openEditOwner(owner, 'ACCOUNT')}
                      className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 hover:bg-[var(--brand-primary)] hover:text-white transition cursor-pointer flex-shrink-0"
                      title={t('Configurar dueño')}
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
                      <p className="text-[10px] font-semibold text-slate-400 uppercase">{t('Negocios')}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                      <p className="text-sm font-black text-slate-900 dark:text-white">{owner.products_count}</p>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase">{t('Ítems')}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                      <p className="text-sm font-black text-indigo-600 dark:text-indigo-400">
                        {activeMods}/{totalMods}
                      </p>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase">{t('Módulos')}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/50">
                      <p className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                        {permStats.active}/{permStats.total}
                      </p>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase">{t('Permisos')}</p>
                    </div>
                  </div>

                  {/* Negocios rápidos del dueño */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                         {t('Negocios de este dueño')} </span>
                      <button
                        onClick={() => {
                          setBizTargetOwner(owner);
                          setNewBizForm({ name: '', currency: 'COP' });
                        }}
                        className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                         {t('+ Agregar negocio')} </button>
                    </div>
                    {owner.businesses.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">{t('Sin negocios registrados aún')}</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                        {owner.businesses.map((b) => (
                          <button
                            key={b.id}
                            onClick={() => enterBusiness(b)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700/70 hover:bg-[var(--brand-primary)] hover:text-white text-xs font-semibold transition cursor-pointer"
                            title={t('Entrar a administrar este negocio como SuperAdmin')}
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
                      <Palette size={14} className="text-pink-500" />  {t('Visual')} </button>
                    <button
                      onClick={() => openEditOwner(owner, 'MODULES')}
                      className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-700/60 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold transition cursor-pointer"
                    >
                      <Grid3X3 size={14} className="text-indigo-500" />  {t('Módulos')} </button>
                    <button
                      onClick={() => openEditOwner(owner, 'PERMISSIONS')}
                      className="flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-700/60 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold transition cursor-pointer"
                    >
                      <KeyRound size={14} className="text-emerald-500" />  {t('Permisos')} </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* CONTENIDO TAB TODOS LOS NEGOCIOS */
          <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="px-5 py-3.5 text-xs font-bold uppercase text-slate-500 dark:text-slate-300">{t('Negocio')}</th>
                    <th className="px-5 py-3.5 text-xs font-bold uppercase text-slate-500 dark:text-slate-300">{t('Dueño')}</th>
                    <th className="px-5 py-3.5 text-xs font-bold uppercase text-slate-500 dark:text-slate-300">{t('Productos')}</th>
                    <th className="px-5 py-3.5 text-xs font-bold uppercase text-slate-500 dark:text-slate-300">{t('Stock Total')}</th>
                    <th className="px-5 py-3.5 text-xs font-bold uppercase text-slate-500 dark:text-slate-300 text-right">{t('Acción')}</th>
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
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--brand-primary)] hover:brightness-110 text-white text-xs font-bold transition cursor-pointer"
                        >
                           {t('Administrar')} <ArrowUpRight size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
                )}
              </>
            )}
          </div>
          </main>
        </div>
      </div>

      {/* DRAWER CREAR / CONFIGURAR DUEÑO (4 PESTAÑAS) */}
      <SideDrawer
        open={showOwnerModal}
        onClose={() => setShowOwnerModal(false)}
        title={
          editingOwner
            ? `${t('Configurar Dueño')}: ${editingOwner.first_name} ${editingOwner.last_name}`
            : t('Registrar Nuevo Dueño (Tenant)')
        }
        subtitle={t('Personaliza la identidad visual, habilita/bloquea módulos y define la matriz granular de permisos')}
        size="2xl"
        footer={
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500 font-mono-num">
               {t('Módulos activos:')} <strong className="text-slate-800 dark:text-slate-200">{countActiveModules(ownerForm.enabled_modules)}</strong>  {t('· Permisos:')}{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                {countActivePerms(ownerForm.permissions_matrix).active}/
                {countActivePerms(ownerForm.permissions_matrix).total}
              </strong>
            </span>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowOwnerModal(false)}
                className="btn-secondary"
              >
                 {t('Cancelar')} </button>
              <button
                type="submit"
                form="superadmin-owner-form"
                disabled={saving}
                className="btn-primary disabled:opacity-50"
              >
                {saving ? t('Guardando...') : editingOwner ? t('Guardar Configuración') : t('Registrar Dueño')}
              </button>
            </div>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Tabs del Drawer */}
          <div className="pb-3 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap gap-2">
            {[
              { id: 'ACCOUNT', label: t('1. Cuenta y Límites'), icon: Users },
              { id: 'BRANDING', label: t('2. Personalización Visual'), icon: Palette },
              { id: 'MODULES', label: t('3. Matriz de Módulos'), icon: Grid3X3 },
              { id: 'PERMISSIONS', label: t('4. Matriz de Permisos'), icon: KeyRound },
            ].map((t) => {
              const Icon = t.icon;
              const active = modalTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setModalTab(t.id as any)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                    active
                      ? 'bg-[var(--brand-primary)] text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon size={14} /> {t.label}
                </button>
              );
            })}
          </div>

          <form id="superadmin-owner-form" onSubmit={handleSaveOwner} className="space-y-5">
                {/* TAB 1: CUENTA Y LIMITES */}
                {modalTab === 'ACCOUNT' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">{t('Nombre *')}</label>
                        <input
                          required
                          value={ownerForm.first_name}
                          onChange={(e) => setOwnerForm({ ...ownerForm, first_name: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">{t('Apellido *')}</label>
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
                           {t('Correo electrónico *')} </label>
                        <input
                          type="email"
                          required
                          value={ownerForm.email}
                          onChange={(e) => setOwnerForm({ ...ownerForm, email: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">{t('Teléfono')}</label>
                        <input
                          value={ownerForm.phone}
                          onChange={(e) => setOwnerForm({ ...ownerForm, phone: e.target.value })}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {!editingOwner ? (
                        <div className="sm:col-span-2 rounded-xl border border-sky-500/30 bg-sky-500/10 p-3.5 text-xs space-y-1">
                          <div className="font-bold text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                            <KeyRound size={14} />  {t('Contraseña temporal genérica automática')} </div>
                          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                             {t('No necesitas crear contraseña manualmente: se asignará la clave temporal')}{' '}
                            <code className="px-1.5 py-0.5 rounded bg-slate-900/80 text-sky-300 font-mono">
                              360Partes.2026*
                            </code>{' '}
                             {t('y al iniciar sesión por primera vez el sistema le exigirá cambiarla por una clave personal única (con historial anti-reutilización).')} </p>
                        </div>
                      ) : (
                      <div className="relative">
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                           {t('Nueva contraseña temporal (opcional)')} </label>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={ownerForm.password}
                          onChange={(e) => setOwnerForm({ ...ownerForm, password: e.target.value })}
                          placeholder={t('Dejar vacío para mantener (forzará cambio al entrar)')}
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
                      )}

                      {editingOwner && (
                        <div className="flex items-end">
                          <label className="w-full flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={ownerForm.is_active}
                              onChange={(e) => setOwnerForm({ ...ownerForm, is_active: e.target.checked })}
                              className="w-4 h-4 rounded text-emerald-600"
                            />
                            <span className="text-xs font-bold">{t('Cuenta activa (permitir acceso)')}</span>
                          </label>
                        </div>
                      )}
                    </div>

                    {!editingOwner && (
                      <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-800/50 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-bold text-indigo-800 dark:text-indigo-300 mb-1">
                             {t('Primer negocio inicial (opcional)')} </label>
                          <input
                            value={ownerForm.initial_business_name}
                            onChange={(e) => setOwnerForm({ ...ownerForm, initial_business_name: e.target.value })}
                            placeholder={t('Ej. Sede Principal')}
                            className="w-full rounded-xl border border-indigo-200 dark:border-indigo-700 bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] p-2.5 text-sm outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-indigo-800 dark:text-indigo-300 mb-1">{t('Moneda')}</label>
                          <input
                            value={ownerForm.initial_business_currency}
                            onChange={(e) => setOwnerForm({ ...ownerForm, initial_business_currency: e.target.value })}
                            className="w-full rounded-xl border border-indigo-200 dark:border-indigo-700 bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] p-2.5 text-sm outline-none"
                          />
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100 dark:border-slate-700">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                           {t('Límite máximo de negocios (vacío = ilimitado)')} </label>
                        <input
                          type="number"
                          min={0}
                          value={ownerForm.max_businesses}
                          onChange={(e) => setOwnerForm({ ...ownerForm, max_businesses: e.target.value })}
                          placeholder={t('Ilimitado')}
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 text-sm outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                           {t('Límite máximo de encargados (vacío = ilimitado)')} </label>
                        <input
                          type="number"
                          min={0}
                          value={ownerForm.max_staff}
                          onChange={(e) => setOwnerForm({ ...ownerForm, max_staff: e.target.value })}
                          placeholder={t('Ilimitado')}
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
                        <Sparkles size={14} className="text-indigo-500" />  {t('Plantilla rápida por industria')} </label>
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
                          <p className="font-black text-lg leading-tight">{ownerForm.branding.brand_name || t('Mi Marca')}</p>
                          <p className="text-xs opacity-90">{ownerForm.branding.brand_subtitle}</p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-bold">
                         {t('Vista previa Web y Móvil')} </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                           {t('Nombre visible de la plataforma')} </label>
                        <input
                          value={ownerForm.branding.brand_name}
                          onChange={(e) =>
                            setOwnerForm({ ...ownerForm, branding: { ...ownerForm.branding, brand_name: e.target.value } })
                          }
                          className="w-full rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2.5 text-sm outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">{t('Subtítulo')}</label>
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

                    {/* Subdominio propio White-Label */}
                    <div className="rounded-xl border border-sky-200 dark:border-sky-800/60 bg-sky-50/70 dark:bg-sky-950/25 p-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-200">
                           {t('Subdominio propio del cliente')} </label>
                        <button
                          type="button"
                          onClick={() => {
                            const suggested = slugifySubdomain(
                              ownerForm.branding.brand_name !== 'Mi Plataforma' && ownerForm.branding.brand_name
                                ? ownerForm.branding.brand_name
                                : ownerForm.initial_business_name || `${ownerForm.first_name}-${ownerForm.last_name}`
                            );
                            if (suggested) setOwnerForm({ ...ownerForm, slug: suggested });
                          }}
                          className="text-[11px] font-semibold text-sky-700 dark:text-sky-300 hover:underline cursor-pointer"
                        >
                           {t('Auto-generar desde marca')} </button>
                      </div>
                      <div className="flex items-center rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 overflow-hidden">
                        <span className="px-2.5 text-xs text-slate-400 select-none">https://</span>
                        <input
                          value={ownerForm.slug}
                          onChange={(e) =>
                            setOwnerForm({
                              ...ownerForm,
                              slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''),
                            })
                          }
                          placeholder={t('automax')}
                          className="flex-1 bg-transparent py-2 text-sm font-semibold text-slate-900 dark:text-white outline-none"
                        />
                        <span className="px-3 py-2 text-xs font-semibold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/50 border-l border-slate-200 dark:border-slate-700 select-none">
                          .{ROOT_DOMAIN}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                         {t('Al entrar a')}{' '}
                        <strong className="text-slate-700 dark:text-slate-200">
                          https://{ownerForm.slug || 'tu-cliente'}.{ROOT_DOMAIN}
                        </strong>
                         {t(', el sistema abrirá directamente el acceso con el logo y colores de esta empresa.')} </p>
                    </div>

                    {/* Logo upload o URL */}
                    <div className="space-y-2">
                      <label className="label-field mb-0">
                         {t('Logo de la plataforma (opcional)')} </label>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          value={ownerForm.branding.logo_url || ''}
                          onChange={(e) =>
                            setOwnerForm({ ...ownerForm, branding: { ...ownerForm.branding, logo_url: e.target.value } })
                          }
                          placeholder="https://... o sube una imagen"
                          className="input-field flex-1 min-w-[200px] font-mono-num text-xs"
                        />
                        <label className="btn-secondary text-xs cursor-pointer">
                          <Upload size={14} /> {uploadingLogo ? t('Subiendo...') : t('Subir Logo')}
                          <input type="file" accept="image/*" onChange={handleUploadLogo} className="hidden" />
                        </label>
                        {ownerForm.branding.logo_url && (
                          <button
                            type="button"
                            onClick={() => {
                              setOwnerForm({ ...ownerForm, branding: { ...ownerForm.branding, logo_url: '' } });
                              toast.info(t('Logo retirado. Guarda para aplicar cambios.'));
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25 hover:bg-rose-500/20 transition cursor-pointer"
                          >
                            <Trash2 size={14} />  {t('Eliminar foto')} </button>
                        )}
                      </div>
                    </div>

                    {/* Colores */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
                           {t('Color Principal')} </label>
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
                           {t('Color de Acento')} </label>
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
                         {t('Paleta completa del sistema, contraste y tamaño de letra')} </p>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {[
                          { key: 'sidebar_color', label: t('Barra lateral') },
                          { key: 'background_color', label: t('Fondo claro') },
                          { key: 'surface_color', label: t('Tarjetas claro') },
                          { key: 'text_color', label: t('Texto claro') },
                          { key: 'dark_background_color', label: t('Fondo oscuro') },
                          { key: 'dark_surface_color', label: t('Tarjetas oscuro') },
                          { key: 'dark_text_color', label: t('Texto oscuro') },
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
                          <label className="label-field">{t('Contraste')}</label>
                          <SearchableSelect
                            value={ownerForm.branding.contrast_level || 'standard'}
                            onChange={(v) =>
                              setOwnerForm({
                                ...ownerForm,
                                branding: { ...ownerForm.branding, contrast_level: v },
                              })
                            }
                            allowClear={false}
                            searchPlaceholder="Buscar..."
                            options={[
                              { value: 'soft', label: t('Suave') },
                              { value: 'standard', label: t('Estándar') },
                              { value: 'high', label: t('Alto contraste') },
                            ]}
                          />
                        </div>
                        <div>
                          <label className="label-field">{t('Tamaño letra')}</label>
                          <SearchableSelect
                            value={ownerForm.branding.font_scale || 'md'}
                            onChange={(v) =>
                              setOwnerForm({
                                ...ownerForm,
                                branding: { ...ownerForm.branding, font_scale: v },
                              })
                            }
                            allowClear={false}
                            searchPlaceholder="Buscar..."
                            options={[
                              { value: 'sm', label: t('Compacto') },
                              { value: 'md', label: t('Normal') },
                              { value: 'lg', label: t('Grande') },
                              { value: 'xl', label: t('Extra grande') },
                            ]}
                          />
                        </div>
                        <div>
                          <label className="label-field">{t('Bordes')}</label>
                          <SearchableSelect
                            value={ownerForm.branding.border_radius || 'md'}
                            onChange={(v) =>
                              setOwnerForm({
                                ...ownerForm,
                                branding: { ...ownerForm.branding, border_radius: v },
                              })
                            }
                            allowClear={false}
                            searchPlaceholder="Buscar..."
                            options={[
                              { value: 'sharp', label: t('Rectos') },
                              { value: 'md', label: t('Precisión') },
                              { value: 'rounded', label: t('Suaves') },
                            ]}
                          />
                        </div>
                        <div>
                          <label className="label-field">{t('Modo color')}</label>
                          <SearchableSelect
                            value={ownerForm.branding.theme_mode || 'system'}
                            onChange={(v) =>
                              setOwnerForm({
                                ...ownerForm,
                                branding: { ...ownerForm.branding, theme_mode: v },
                              })
                            }
                            allowClear={false}
                            searchPlaceholder="Buscar..."
                            options={[
                              { value: 'system', label: t('Sistema / Manual') },
                              { value: 'light', label: t('Claro') },
                              { value: 'dark', label: t('Oscuro') },
                            ]}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Terminología personalizada */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100 dark:border-slate-700">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('Ítem (singular)')}</label>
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
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('Ítems (plural)')}</label>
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
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('Negocio (singular)')}</label>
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
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('Negocios (plural)')}</label>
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
                            <Sparkles size={14} />  {t('Suscripción Mensual — Copiloto IA (Muñequito Flotante)')} </div>
                          <p className="text-[11px] text-slate-500">
                             {t('Para que este dueño vea al Copiloto IA debe tener el módulo')} <strong>{t('Copiloto IA')}</strong>  {t('activo y una suscripción mensual vigente.')} </p>
                        </div>
                        {ownerForm.ai_subscription.expires_at && (
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] border border-slate-200 dark:border-slate-700">
                            {t('Vence: {{v0}}', { v0: new Date(ownerForm.ai_subscription.expires_at).toLocaleDateString('es-CO') })}</span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="label-field">{t('Estado suscripción')}</label>
                          <SearchableSelect
                            value={ownerForm.ai_subscription.status}
                            onChange={(v) =>
                              setOwnerForm({
                                ...ownerForm,
                                enabled_modules: {
                                  ...ownerForm.enabled_modules,
                                  ai_copilot: v === 'active' || v === 'trial' ? true : ownerForm.enabled_modules.ai_copilot,
                                },
                                ai_subscription: { ...ownerForm.ai_subscription, status: v },
                              })
                            }
                            allowClear={false}
                            searchPlaceholder="Buscar estado..."
                            options={[
                              { value: 'inactive', label: t('Inactiva') },
                              { value: 'trial', label: t('Prueba (Trial)') },
                              { value: 'active', label: t('Activa (Mensual)') },
                              { value: 'expired', label: t('Vencida') },
                            ]}
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 mb-1">{t('Extender vigencia')}</label>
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
                                    : 'bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] border-slate-300 dark:border-slate-600'
                                }`}
                              >
                                +{m}m
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 mb-1">
                            {t('Límite mensual ({{v0}} usadas)', { v0: ownerForm.ai_subscription.used_this_month })}</label>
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
                            placeholder={t('500 (vacío = ilimitado)')}
                            className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 p-2 text-xs font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                         {t('Activa o bloquea módulos completos para este dueño (Web y Móvil):')} </span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => applyModulePreset('ALL')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold cursor-pointer"
                        >
                           {t('Habilitar todos')} </button>
                        <button
                          type="button"
                          onClick={() => applyModulePreset('BASIC')}
                          className="px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 text-xs font-bold cursor-pointer"
                        >
                           {t('Básico (POS + Inventario)')} </button>
                        <button
                          type="button"
                          onClick={() => applyModulePreset('CATALOG_ONLY')}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 text-xs font-bold cursor-pointer"
                        >
                           {t('Solo Catálogo / Stock')} </button>
                      </div>
                    </div>

                    {Object.entries(modulesByCategory).map(([category, mods]) => (
                      <div key={category} className="space-y-2">
                        <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-400">{t(category)}</h4>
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
                                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{t(m.label)}</p>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{t(m.description)}</p>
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
                         {t('Matriz Granular de Permisos (Recurso × Acción) — aplicada en API, Web y Móvil:')} </span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => applyPermissionPreset('ALL')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold cursor-pointer"
                        >
                           {t('Permitir todo')} </button>
                        <button
                          type="button"
                          onClick={() => applyPermissionPreset('READ_ONLY')}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 text-xs font-bold cursor-pointer"
                        >
                           {t('Solo lectura')} </button>
                      </div>
                    </div>

                    <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden">
                      <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                          <tr>
                            <th className="px-4 py-3 text-xs font-bold uppercase text-slate-500 dark:text-slate-300">
                               {t('Recurso / Módulo')} </th>
                            <th className="px-4 py-3 text-xs font-bold uppercase text-slate-500 dark:text-slate-300">
                               {t('Acciones Permitidas')} </th>
                            <th className="px-4 py-3 text-xs font-bold uppercase text-slate-500 dark:text-slate-300 text-right">
                               {t('Fila')} </th>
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
                                  {t(res.label)}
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
                                          {t(act.label)}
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
                                    {allChecked ? t('Quitar') : t('Todos')}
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
          </form>
        </div>
      </SideDrawer>

      {/* Drawer crear negocio para un dueño */}
      <SideDrawer
        open={!!bizTargetOwner}
        onClose={() => setBizTargetOwner(null)}
        title={bizTargetOwner ? `Nuevo Negocio para ${bizTargetOwner.first_name}` : t('Nuevo Negocio')}
        subtitle={bizTargetOwner?.email}
        size="sm"
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setBizTargetOwner(null)}
              className="btn-secondary"
            >
               {t('Cancelar')} </button>
            <button
              type="submit"
              form="superadmin-new-biz-form"
              disabled={saving}
              className="btn-primary disabled:opacity-50"
            >
              {saving ? t('Creando...') : t('Crear Negocio')}
            </button>
          </div>
        }
      >
        <form id="superadmin-new-biz-form" onSubmit={handleCreateBizForOwner} className="space-y-4">
          <div>
            <label className="label-field">{t('Nombre del negocio')}</label>
            <input
              required
              value={newBizForm.name}
              onChange={(e) => setNewBizForm({ ...newBizForm, name: e.target.value })}
              className="input-field"
              placeholder={t('Ej. Sede Norte')}
            />
          </div>
          <div>
            <label className="label-field">{t('Moneda')}</label>
            <SearchableSelect
              value={newBizForm.currency}
              onChange={(v) => setNewBizForm({ ...newBizForm, currency: v })}
              allowClear={false}
              searchPlaceholder="Buscar moneda..."
              options={[
                { value: 'COP', label: t('COP — Pesos Colombianos') },
                { value: 'USD', label: t('USD — Dólares') },
                { value: 'MXN', label: t('MXN — Pesos Mexicanos') },
                { value: 'PEN', label: t('PEN — Soles Peruanos') },
                { value: 'CLP', label: t('CLP — Pesos Chilenos') },
                { value: 'EUR', label: t('EUR — Euros') },
              ]}
            />
          </div>
        </form>
      </SideDrawer>

      {/* Modal con credenciales temporales generadas al crear un dueño */}
      <AnimatedModal
        open={Boolean(createdCredentials)}
        onClose={() => setCreatedCredentials(null)}
        maxWidthClass="max-w-md"
      >
        {createdCredentials && (
          <div className="rounded-2xl bg-[#0F172A] border border-slate-700/80 p-6 text-slate-100 space-y-4 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">{t('Dueño creado correctamente')}</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                   {t('Comparte estas credenciales temporales con')} <strong>{createdCredentials.name}</strong>{t('. Al entrar por primera vez, el sistema le pedirá crear su propia clave personal.')} </p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-900/90 border border-slate-700/70 p-4 space-y-2 text-xs font-mono">
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">{t('Acceso:')}</span>
                <span className="text-sky-400">{window.location.origin}/login</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">{t('Correo:')}</span>
                <span className="text-white">{createdCredentials.email}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">{t('Clave temporal:')}</span>
                <span className="text-amber-300 font-bold">{createdCredentials.temporary_password}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const text = `Acceso 360PARTES\nURL: ${window.location.origin}/login\nCorreo: ${createdCredentials.email}\nContraseña temporal: ${createdCredentials.temporary_password}\n(El sistema te pedirá cambiarla en tu primer ingreso)`;
                  navigator.clipboard?.writeText(text);
                  toast.success(t('Credenciales copiadas al portapapeles'));
                }}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
              >
                 {t('Copiar credenciales')} </button>
              <button
                type="button"
                onClick={() => setCreatedCredentials(null)}
                className="px-4 py-2 rounded-xl border border-slate-700 text-xs text-slate-300 hover:bg-slate-800 cursor-pointer"
              >
                 {t('Cerrar')} </button>
            </div>
          </div>
        )}
      </AnimatedModal>
    </div>
  );
}
