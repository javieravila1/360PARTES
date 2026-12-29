import { useEffect, useState } from 'react';
import {
  Globe,
  Receipt,
  PackageCheck,
  ListChecks,
  Sliders,
  ShieldCheck,
  BellRing,
  Sparkles,
  MapPin,
  Save,
  Plus,
  Trash2,
  Hash,
  Eye,
  Barcode,
  MessageSquare,
  BadgePercent,
  Building2,
  ShoppingBag,
  Zap,
  Upload,
  Gift,
  Webhook,
  Search,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useI18nStore } from '../../i18n/translations';
import { generateBrandedQrDataUrl } from '../../utils/brandedQr';
import apiClient from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { useBusinessStore } from '../../store/businessStore';
import {
  buildReceiptHtml,
  DOCUMENT_TEMPLATE_STYLES,
  type BarcodeLabelSettings,
  type CustomFieldDef,
  type OperationalSettings,
} from '../../utils/formatting';
import {
  DEFAULT_MESSAGE_TEMPLATES,
  renderMessageTemplate,
} from '../../utils/messageTemplates';
import { BarcodeLabelPreview } from '../../components/BarcodeLabelModal';
import BranchMapPicker from '../../components/BranchMapPicker';
import {
  AutomationsAndSmtpTab,
  BranchOverridesTab,
  PriceListsTab,
  PublicCatalogTab,
} from './EnterprisePersonalizationTabs';
import {
  ApiKeysAndWebhooksTab,
  PromotionsAndLoyaltyTab,
} from './PlatformExtensibilityTabs';
import { DeepPersonalizationTab } from './DeepPersonalizationTab';

export type OperationalSubTab =
  | 'localization'
  | 'receipt'
  | 'price_lists'
  | 'promotions'
  | 'branch_overrides'
  | 'public_catalog'
  | 'automations'
  | 'integrations'
  | 'deep_personalization'
  | 'sequences'
  | 'catalogs'
  | 'rules'
  | 'custom_fields'
  | 'roles'
  | 'ai_notif'
  | 'branch_geo';

type SubTab = OperationalSubTab;

interface CountryOption {
  iso2: string;
  name: string;
  default_currency: string;
  currency_symbol: string;
  default_locale: string;
  default_timezone: string;
  default_tax_name: string;
  default_tax_rate: number;
}

interface SequenceItem {
  id?: string;
  doc_type: string;
  prefix: string;
  current_number: number;
  range_from?: number | null;
  range_to?: number | null;
  padding: number;
  resolution_number?: string | null;
  is_active: boolean;
}

interface RoleTemplate {
  id: string;
  name: string;
  description?: string;
  enabled_modules: Record<string, boolean>;
  permissions_matrix: Record<string, Record<string, boolean>>;
}

export default function OperationalSettingsPanel({
  initialTab,
}: {
  initialTab?: SubTab;
} = {}) {
  const user = useAuthStore((s) => s.user);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const hasModule = useAuthStore((s) => s.hasModule);
  const activeBusiness = useBusinessStore((s) => s.currentBusiness);
  const setActiveBusiness = useBusinessStore((s) => s.setCurrentBusiness);
  const t = useI18nStore((s) => s.t);

  const [tab, setTab] = useState<SubTab>(initialTab || 'localization');

  useEffect(() => {
    if (initialTab) setTab(initialTab);
  }, [initialTab]);
  const [settingsSearch, setSettingsSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [settings, setSettings] = useState<OperationalSettings | null>(null);
  const [slug, setSlug] = useState('');
  const [aiByokKey, setAiByokKey] = useState('');
  const [countries, setCountries] = useState<CountryOption[]>([]);
  const [cities, setCities] = useState<Array<{ code: string; name: string; region_name?: string; latitude?: number; longitude?: number }>>([]);
  const [sequences, setSequences] = useState<SequenceItem[]>([]);
  const [roleTemplates, setRoleTemplates] = useState<RoleTemplate[]>([]);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [previewQrDataUrl, setPreviewQrDataUrl] = useState<string>('');
  const [cfEntity, setCfEntity] = useState<'products' | 'customers' | 'sales'>('products');
  const [activeMsgTemplate, setActiveMsgTemplate] = useState<
    'whatsapp_sale_receipt' | 'whatsapp_payment_link' | 'whatsapp_debt_reminder'
  >('whatsapp_sale_receipt');
  const [smtpPassword, setSmtpPassword] = useState('');
  const [clearSmtpPassword, setClearSmtpPassword] = useState(false);
  const [ownerBusinesses, setOwnerBusinesses] = useState<Array<{ id: string; name: string }>>([]);
  const [uploadingAsset, setUploadingAsset] = useState<string | null>(null);

  useEffect(() => {
    const sampleUrl = `${window.location.origin}/pay/FAC-000128`;
    const brand = user?.tenant_config?.branding;
    generateBrandedQrDataUrl({
      value: sampleUrl,
      size: 220,
      logoUrl: activeBusiness?.logo || brand?.logo_url || '/logo.png',
      brandName: activeBusiness?.name || brand?.brand_name || '360PARTES',
      primaryColor: brand?.primary_color || '#0F4C81',
      accentColor: brand?.accent_color || brand?.primary_color || '#0F4C81',
      withLogo: settings?.receipt?.qr_with_logo !== false,
      style: settings?.receipt?.qr_style || 'rounded',
    })
      .then((url) => setPreviewQrDataUrl(url))
      .catch(() => {});
  }, [
    activeBusiness?.logo,
    activeBusiness?.name,
    user?.tenant_config?.branding?.logo_url,
    user?.tenant_config?.branding?.brand_name,
    user?.tenant_config?.branding?.primary_color,
    user?.tenant_config?.branding?.accent_color,
    settings?.receipt?.qr_with_logo,
    settings?.receipt?.qr_style,
  ]);

  // Campos geo de la sede activa
  const [branchGeo, setBranchGeo] = useState({
    country_iso2: 'CO',
    city_dane_code: '11001',
    formatted_address: '',
    latitude: null as number | null,
    longitude: null as number | null,
    coverage_radius_km: 15,
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [effRes, countriesRes, citiesRes] = await Promise.all([
        apiClient.get('/settings/effective'),
        apiClient.get('/geo/countries').catch(() => ({ data: [] })),
        apiClient.get('/geo/cities?country_iso2=CO').catch(() => ({ data: [] })),
      ]);
      const resolvedSettings =
        effRes.data?.tenant_config?.settings || effRes.data?.settings || null;
      const resolvedSlug =
        effRes.data?.tenant_config?.slug || effRes.data?.slug || user?.tenant_config?.slug || '';
      setSettings(resolvedSettings);
      setSlug(resolvedSlug);
      setCountries(countriesRes.data || []);
      setCities(citiesRes.data || []);

      if (activeBusiness?.id) {
        const [seqRes, bizRes] = await Promise.all([
          apiClient.get('/settings/sequences').catch(() => ({ data: [] })),
          apiClient.get(`/businesses/${activeBusiness.id}`).catch(() => ({ data: null })),
        ]);
        setSequences(seqRes.data || []);
        if (bizRes.data) {
          setBranchGeo({
            country_iso2: bizRes.data.country_iso2 || 'CO',
            city_dane_code: bizRes.data.city_dane_code || '11001',
            formatted_address: bizRes.data.formatted_address || bizRes.data.address || '',
            latitude: bizRes.data.latitude != null ? Number(bizRes.data.latitude) : null,
            longitude: bizRes.data.longitude != null ? Number(bizRes.data.longitude) : null,
            coverage_radius_km: Number(bizRes.data.coverage_radius_km || 15),
          });
        }
      }
      const [rtRes, bizListRes] = await Promise.all([
        apiClient.get('/settings/role-templates').catch(() => ({ data: [] })),
        apiClient.get('/businesses/').catch(() => ({ data: [] })),
      ]);
      setRoleTemplates(rtRes.data || []);
      setOwnerBusinesses(
        (bizListRes.data || []).map((b: any) => ({
          id: b.business?.id || b.id,
          name: b.business?.name || b.name,
        }))
      );
    } catch {
      toast.error(t('No se pudo cargar la configuración operativa.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [activeBusiness?.id]);

  const saveTenantSettings = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      await apiClient.put('/settings/tenant', {
        slug: slug.trim() || undefined,
        localization_config: settings.localization,
        tax_config: settings.tax,
        receipt_config: settings.receipt,
        barcode_label_config: settings.barcode_label,
        price_lists_config: settings.price_lists,
        public_catalog_config: settings.public_catalog,
        workspace_customization: settings.workspace_customization,
        automations_config: settings.automations,
        loyalty_config: settings.loyalty,
        smtp_config: settings.smtp,
        smtp_password: smtpPassword.trim() || undefined,
        clear_smtp_password: clearSmtpPassword || undefined,
        inventory_rules: settings.inventory_rules,
        catalogs_config: settings.catalogs,
        custom_fields_schema: settings.custom_fields_schema,
        customer_custom_fields_schema: settings.customer_custom_fields_schema || [],
        sale_custom_fields_schema: settings.sale_custom_fields_schema || [],
        notifications_config: settings.notifications,
        ai_config: settings.ai_config,
        maps_config: settings.maps,
        ai_custom_api_key: aiByokKey.trim() || undefined,
      });
      setAiByokKey('');
      setSmtpPassword('');
      setClearSmtpPassword(false);
      await fetchMe();
      await loadAll();
      toast.success(t('Parametrización guardada y aplicada en todo el sistema.'));
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('Error al guardar configuración.'));
    } finally {
      setSaving(false);
    }
  };

  const saveSequence = async (seq: SequenceItem) => {
    try {
      await apiClient.put('/settings/sequences', seq);
      toast.success(t('Consecutivo {{v0}} actualizado ({{v1}}).', { v0: seq.doc_type, v1: seq.prefix }));
      const res = await apiClient.get('/settings/sequences');
      setSequences(res.data || []);
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('Error guardando consecutivo.'));
    }
  };

  const saveBranchGeo = async () => {
    if (!activeBusiness?.id) return;
    setSaving(true);
    try {
      const { data } = await apiClient.put(`/geo/businesses/${activeBusiness.id}/location`, {
        country_iso2: branchGeo.country_iso2,
        city_dane_code: branchGeo.city_dane_code,
        formatted_address: branchGeo.formatted_address,
        latitude: branchGeo.latitude,
        longitude: branchGeo.longitude,
        coverage_radius_km: branchGeo.coverage_radius_km,
      });
      setActiveBusiness({ ...activeBusiness, ...data });
      toast.success(t('Ubicación geográfica de la sede guardada.'));
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('No se pudo guardar la ubicación de la sede.'));
    } finally {
      setSaving(false);
    }
  };

  const applyIndustryPreset = (industry: string) => {
    const presets: Record<string, CustomFieldDef[]> = {
      REPUESTOS: [
        { key: 'oem_code', label: t('Código OEM'), type: 'text', searchable: true, show_in_table: true },
        { key: 'vehicle_compat', label: t('Vehículo / Modelo compatible'), type: 'text', searchable: true, show_in_table: true },
        { key: 'location_bin', label: t('Estante / Ubicación'), type: 'text', show_in_table: true },
      ],
      FARMACIA: [
        { key: 'invima', label: t('Registro INVIMA'), type: 'text', searchable: true, show_in_table: true },
        { key: 'active_ingredient', label: t('Principio activo'), type: 'text', searchable: true, show_in_table: true },
        { key: 'expiration_date', label: t('Fecha vencimiento'), type: 'date', show_in_table: true },
      ],
      MODA: [
        { key: 'size', label: t('Talla'), type: 'select', options: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Única'], show_in_table: true },
        { key: 'color', label: t('Color'), type: 'text', show_in_table: true },
      ],
      TECNOLOGIA: [
        { key: 'serial_imei', label: t('Serial / IMEI'), type: 'text', searchable: true, show_in_table: true, show_in_receipt: true },
        { key: 'warranty_months', label: t('Garantía (meses)'), type: 'number', show_in_table: true, show_in_receipt: true },
      ],
    };
    if (!settings) return;
    setSettings({ ...settings, custom_fields_schema: presets[industry] || [] });
    toast.info(t('Plantilla de campos "{{v0}}" cargada. Recuerda guardar.', { v0: industry }));
  };

  const createRoleTemplate = async () => {
    if (!newRoleName.trim()) return;
    try {
      await apiClient.post('/settings/role-templates', {
        name: newRoleName.trim(),
        description: newRoleDesc.trim(),
        enabled_modules: user?.tenant_config?.enabled_modules || {},
        permissions_matrix: user?.tenant_config?.permissions_matrix || {},
      });
      setNewRoleName('');
      setNewRoleDesc('');
      const res = await apiClient.get('/settings/role-templates');
      setRoleTemplates(res.data || []);
      toast.success(t('Plantilla de rol creada.'));
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('Error creando plantilla de rol.'));
    }
  };

  const deleteRoleTemplate = async (id: string) => {
    try {
      await apiClient.delete(`/settings/role-templates/${id}`);
      setRoleTemplates((prev) => prev.filter((r) => r.id !== id));
      toast.success(t('Plantilla eliminada.'));
    } catch {
      toast.error(t('No se pudo eliminar.'));
    }
  };

  if (loading || !settings) {
    return (
      <div className="floating-container p-8 text-center text-sm text-slate-500">
         {t('Cargando parametrización operativa...')} </div>
    );
  }

  const tabGroups: Array<{
    groupKey: string;
    groupLabel: string;
    items: Array<{ id: SubTab; label: string; icon: any; keywords: string }>;
  }> = [
    {
      groupKey: 'company',
      groupLabel: t('settings.cat.company', 'Empresa y Sedes'),
      items: [
        { id: 'localization', label: t('País, Moneda e Impuestos'), icon: Globe, keywords: 'pais moneda iva impuesto slug subdominio zona horaria' },
        { id: 'branch_overrides', label: t('Personalizar cada Sucursal'), icon: Building2, keywords: 'sede sucursal overrides independiente recibo impuesto tarifa' },
        { id: 'sequences', label: t('Numeración de Facturas'), icon: Hash, keywords: 'numeracion consecutivos factura prefijo resolucion' },
        ...(hasModule('geo_maps') ? [{ id: 'branch_geo' as SubTab, label: t('Ubicación de Sede'), icon: MapPin, keywords: 'mapa gps latitud longitud ciudad dane' }] : []),
      ],
    },
    {
      groupKey: 'sales',
      groupLabel: t('settings.cat.sales', 'Ventas, Precios y Documentos'),
      items: [
        { id: 'receipt', label: t('Ticket, PDF, Firma y Sello'), icon: Receipt, keywords: 'ticket recibo pos 58mm 80mm a4 qr firma sello marca agua' },
        { id: 'price_lists', label: t('Listas de Precios'), icon: BadgePercent, keywords: 'mayorista taller vip tarifa volumen descuento' },
        { id: 'promotions', label: t('Cupones, Combos y Puntos'), icon: Gift, keywords: 'cupon descuento combo kit puntos fidelizacion lealtad' },
        { id: 'rules', label: t('Reglas de Stock y Precios'), icon: PackageCheck, keywords: 'fifo fefo stock negativo costo margen credito' },
        { id: 'catalogs', label: t('Catálogos (Pagos / Gastos)'), icon: ListChecks, keywords: 'metodos pago gastos unidades medida' },
        { id: 'custom_fields', label: t('Campos e Impresión Etiquetas'), icon: Sliders, keywords: 'campos personalizados placa imei codigo barras etiqueta termica' },
        { id: 'deep_personalization', label: t('Formularios, PIN y Procesos'), icon: ShieldCheck, keywords: 'formularios obligatorio ocultar pin aprobacion etapas compras devoluciones' },
      ],
    },
    {
      groupKey: 'channels',
      groupLabel: t('settings.cat.channels', 'Canales y Automatización'),
      items: [
        { id: 'public_catalog', label: t('Catálogo Público y Portal B2B'), icon: ShoppingBag, keywords: 'tienda online catalogo publico whatsapp portal clientes mi cuenta' },
        { id: 'ai_notif', label: hasModule('ai_copilot') ? 'Alertas, WhatsApp e IA' : 'Alertas y Plantillas', icon: Sparkles, keywords: 'whatsapp correo plantilla ia copiloto groq byok' },
        { id: 'automations', label: t('Correos Automáticos y Remitente'), icon: Zap, keywords: 'cierre diario correo smtp remitente reglas alerta automatizaciones' },
      ],
    },
    {
      groupKey: 'security',
      groupLabel: t('settings.cat.security', 'Seguridad e Integraciones'),
      items: [
        { id: 'roles', label: t('Plantillas de Roles'), icon: ShieldCheck, keywords: 'roles empleados permisos plantilla' },
        { id: 'integrations', label: t('Conexiones Externas (API y Webhooks)'), icon: Webhook, keywords: 'api key webhook zapier n8n make hmac integracion' },
      ],
    },
  ];

  const qSearch = settingsSearch.trim().toLowerCase();
  const filteredGroups = tabGroups
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (it) =>
          !qSearch ||
          it.label.toLowerCase().includes(qSearch) ||
          it.keywords.toLowerCase().includes(qSearch) ||
          g.groupLabel.toLowerCase().includes(qSearch)
      ),
    }))
    .filter((g) => g.items.length > 0);
  const currentTabMeta = tabGroups.flatMap((g) => g.items).find((i) => i.id === tab);

  const handleUploadReceiptAsset = async (
    field: 'signature_image_url' | 'stamp_image_url',
    file?: File | null
  ) => {
    if (!file || !settings) return;
    setUploadingAsset(field);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const { data } = await apiClient.post('/files/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (data?.url) {
        setSettings({
          ...settings,
          receipt: { ...settings.receipt, [field]: data.url, show_signature: true },
        });
        toast.success(t('Imagen cargada. Recuerda guardar los cambios.'));
      }
    } catch {
      toast.error(t('No se pudo subir la imagen.'));
    } finally {
      setUploadingAsset(null);
    }
  };

  const demoRate = Number(settings.tax.default_rate || 19) / 100;
  const showDemoTax = settings.tax.enabled || settings.receipt.show_tax_breakdown;
  const demoTax = showDemoTax
    ? settings.tax.prices_include_tax
      ? Math.round(95000 - 95000 / (1 + demoRate))
      : Math.round(95000 * demoRate)
    : 0;
  const demoTotal =
    showDemoTax && !settings.tax.prices_include_tax ? 95000 + demoTax : 95000;

  const previewHtml = buildReceiptHtml({
    invoiceNumber: 'FAC-000128',
    dateStr: new Date().toLocaleString(settings.localization.locale || 'es-CO'),
    paymentMethod: 'Nequi / QR',
    subtotal: 100000,
    discount: 5000,
    tax: demoTax,
    total: demoTotal,
    items: [
      { name: 'Artículo de Demostración', sku: 'REP-4501', quantity: 2, unit_price: 50000, total: 100000 },
    ],
    customerName: 'Cliente Ejemplo',
    customerDocument: '1045678901',
    sellerName: `${user?.first_name || 'Asesor'} ${user?.last_name || ''}`.trim(),
    businessName: activeBusiness?.name || user?.tenant_config?.branding?.brand_name || 'Mi Negocio',
    businessTaxId: activeBusiness?.tax_id || '900123456-7',
    businessAddress: activeBusiness?.address || 'Calle 10 # 20-30',
    businessPhone: activeBusiness?.phone || '+57 300 000 0000',
    brandName: user?.tenant_config?.branding?.brand_name,
    primaryColor: user?.tenant_config?.branding?.primary_color,
    logoUrl: user?.tenant_config?.branding?.logo_url,
    qrDataUrl: previewQrDataUrl || null,
    cufe: settings.receipt.show_qr ? '9f8e7d6c5b4a3210fedcba9876543210abcdef1234567890' : null,
    settings,
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Menú lateral de Configuración estilo Shopify / Linear */}
      <aside className="lg:col-span-3 floating-container p-3.5 space-y-3.5 lg:sticky lg:top-20">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={settingsSearch}
            onChange={(e) => setSettingsSearch(e.target.value)}
            placeholder={t('settings.search_placeholder', 'Buscar ajuste (IVA, ticket, SMTP...)')}
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none focus:border-sky-500"
          />
        </div>

        <nav className="space-y-3.5 max-h-[68vh] overflow-y-auto pr-0.5">
          {filteredGroups.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">{t('Sin ajustes para «{{v0}}»', { v0: settingsSearch })}</p>
          ) : (
            filteredGroups.map((group) => (
              <div key={group.groupKey} className="space-y-1">
                <div className="px-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  {group.groupLabel}
                </div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={`w-full text-left px-2.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition cursor-pointer ${
                        active
                          ? 'bg-sky-600 text-white shadow-xs'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </nav>
      </aside>

      {/* Contenido de la sección activa */}
      <div className="lg:col-span-9 space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-1 border-b border-slate-200/70 dark:border-slate-800">
          <div className="flex items-center gap-2">
            {currentTabMeta && <currentTabMeta.icon className="w-4 h-4 text-sky-500" />}
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {currentTabMeta?.label || t('Configuración')}
            </h2>
          </div>

          {tab !== 'sequences' && tab !== 'roles' && tab !== 'branch_geo' && tab !== 'branch_overrides' && tab !== 'integrations' && (
            <button
              type="button"
              disabled={saving}
              onClick={saveTenantSettings}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow cursor-pointer"
            >
              <Save className="w-4 h-4" /> {saving ? t('settings.saving', 'Guardando...') : t('settings.save', 'Guardar Cambios')}
            </button>
          )}
        </div>

      {/* 1. LOCALIZACIÓN E IMPUESTOS */}
      {tab === 'localization' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="floating-container p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-sky-500" />  {t('Localización, Moneda y Portal White-Label')} </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">{t('País base')}</label>
                <select
                  value={settings.localization.country_iso2}
                  onChange={(e) => {
                    const c = countries.find((x) => x.iso2 === e.target.value);
                    setSettings({
                      ...settings,
                      localization: {
                        ...settings.localization,
                        country_iso2: e.target.value,
                        currency: c?.default_currency || settings.localization.currency,
                        currency_symbol: c?.currency_symbol || settings.localization.currency_symbol,
                        locale: c?.default_locale || settings.localization.locale,
                        timezone: c?.default_timezone || settings.localization.timezone,
                      },
                      tax: {
                        ...settings.tax,
                        name: c?.default_tax_name || settings.tax.name,
                        default_rate: c?.default_tax_rate ?? settings.tax.default_rate,
                      },
                    });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  {countries.length === 0 && <option value="CO">{t('Colombia (CO)')}</option>}
                  {countries.map((c) => (
                    <option key={c.iso2} value={c.iso2}>
                      {c.name} ({c.default_currency})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">{t('Código Moneda (ISO)')}</label>
                <input
                  value={settings.localization.currency}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      localization: { ...settings.localization, currency: e.target.value.toUpperCase() },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">{t('Símbolo')}</label>
                <input
                  value={settings.localization.currency_symbol}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      localization: { ...settings.localization, currency_symbol: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">{t('Decimales')}</label>
                <select
                  value={settings.localization.decimal_places}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      localization: { ...settings.localization, decimal_places: Number(e.target.value) },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <option value={0}>{t('0 (ej. $45.000)')}</option>
                  <option value={2}>{t('2 (ej. $45.000,00)')}</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">{t('Zona Horaria (IANA)')}</label>
                <input
                  value={settings.localization.timezone}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      localization: { ...settings.localization, timezone: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">{t('Slug White-Label (Login propio)')}</label>
                <input
                  value={slug}
                  placeholder="mi-empresa"
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
            </div>
            {slug && (
              <p className="text-[11px] text-sky-600 dark:text-sky-400">
                 {t('URL de acceso personalizado para tu equipo:')} <strong>{t('{{v0}}/login?org={{v1}}', { v0: window.location.origin, v1: slug })}</strong>
              </p>
            )}
          </div>

          <div className="floating-container p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('Impuestos (IVA / IGV / ITBIS)')}</h3>
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={settings.tax.enabled}
                onChange={(e) => setSettings({ ...settings, tax: { ...settings.tax, enabled: e.target.checked } })}
                className="rounded"
              />
               {t('Activar cálculo de impuestos en ventas y links de pago')} </label>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-500 mb-1">{t('Nombre del impuesto')}</label>
                <input
                  value={settings.tax.name}
                  onChange={(e) => setSettings({ ...settings, tax: { ...settings.tax, name: e.target.value } })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">{t('Tarifa por defecto (%)')}</label>
                <input
                  type="number"
                  step="0.5"
                  value={settings.tax.default_rate}
                  onChange={(e) =>
                    setSettings({ ...settings, tax: { ...settings.tax, default_rate: Number(e.target.value) } })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={settings.tax.prices_include_tax}
                onChange={(e) =>
                  setSettings({ ...settings, tax: { ...settings.tax, prices_include_tax: e.target.checked } })
                }
                className="rounded"
              />
               {t('Los precios de los productos ya incluyen impuesto (IVA incluido)')} </label>
          </div>
        </div>
      )}

      {/* 2. EDITOR DE TICKET / RECIBO */}
      {tab === 'receipt' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="floating-container p-5 space-y-4 text-xs">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('Plantilla de Comprobante POS y PDF')}</h3>
            <div>
              <label className="block text-slate-500 mb-1.5">{t('Estilo visual de plantilla (4 diseños)')}</label>
              <div className="grid grid-cols-2 gap-2">
                {DOCUMENT_TEMPLATE_STYLES.map((tpl) => {
                  const active = (settings.receipt.template_style || 'classic') === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() =>
                        setSettings({ ...settings, receipt: { ...settings.receipt, template_style: tpl.id } })
                      }
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                        active
                          ? 'border-sky-500 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="font-semibold text-[11.5px]">{tpl.name}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">{tpl.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">{t('Formato de papel')}</label>
              <div className="flex gap-2">
                {['58mm', '80mm', 'A4'].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setSettings({ ...settings, receipt: { ...settings.receipt, paper_width: w } })}
                    className={`px-3 py-1.5 rounded-xl border font-medium ${
                      settings.receipt.paper_width === w
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-500 mb-1">{t('Alineación de cabecera y logo')}</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['left', 'Izquierda'],
                      ['center', 'Centrado'],
                      ['right', 'Derecha'],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        setSettings({ ...settings, receipt: { ...settings.receipt, logo_alignment: val } })
                      }
                      className={`py-1.5 px-2 rounded-lg border font-medium cursor-pointer ${
                        (settings.receipt.logo_alignment || 'center') === val
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">{t('Color de cabecera / acento PDF')}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={settings.receipt.header_color || user?.tenant_config?.branding?.primary_color || '#0F4C81'}
                    onChange={(e) =>
                      setSettings({ ...settings, receipt: { ...settings.receipt, header_color: e.target.value } })
                    }
                    className="w-9 h-8 rounded cursor-pointer border-0 bg-transparent p-0"
                  />
                  <input
                    value={settings.receipt.header_color || ''}
                    placeholder={t('Usa color de marca')}
                    onChange={(e) =>
                      setSettings({ ...settings, receipt: { ...settings.receipt, header_color: e.target.value } })
                    }
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['show_logo', t('Mostrar logo')],
                  ['show_tax_id', t('Mostrar NIT/RUC')],
                  ['show_address', t('Mostrar dirección')],
                  ['show_phone', t('Mostrar teléfono')],
                  ['show_customer_doc', t('Documento del cliente')],
                  ['show_seller', t('Nombre del vendedor')],
                  ['show_sku', t('Código SKU por ítem')],
                  ['show_tax_breakdown', t('Desglose impuesto')],
                  ['show_payment_method', t('Método de pago')],
                  ['show_qr', t('Mostrar QR')],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={
                      key === 'show_customer_doc' || key === 'show_seller'
                        ? (settings.receipt as any)[key] !== false
                        : Boolean((settings.receipt as any)[key])
                    }
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        receipt: { ...settings.receipt, [key]: e.target.checked },
                      })
                    }
                  />
                  {label}
                </label>
              ))}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.receipt.qr_with_logo !== false}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      receipt: { ...settings.receipt, qr_with_logo: e.target.checked },
                    })
                  }
                />
                 {t('Logo en el QR (estilo marca)')} </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settings.receipt.show_watermark)}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      receipt: { ...settings.receipt, show_watermark: e.target.checked },
                    })
                  }
                />
                 {t('Marca de agua de fondo')} </label>
            </div>
            {settings.receipt.show_watermark && (
              <div>
                <label className="block text-slate-500 mb-1">{t('Texto de marca de agua')}</label>
                <input
                  value={settings.receipt.watermark_text || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, receipt: { ...settings.receipt, watermark_text: e.target.value } })
                  }
                  placeholder={activeBusiness?.name || user?.tenant_config?.branding?.brand_name || t('PAGADO / ORIGINAL')}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
            )}
            {settings.receipt.show_qr && (
              <div>
                <label className="block text-slate-500 mb-1">{t('Estilo visual del código QR')}</label>
                <div className="flex gap-2">
                  {(
                    [
                      ['rounded', 'Redondeado moderno (Telegram / Instagram)'],
                      ['classic', 'Cuadrado clásico'],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          receipt: { ...settings.receipt, qr_style: val },
                        })
                      }
                      className={`px-3 py-1.5 rounded-xl border font-medium cursor-pointer ${
                        (settings.receipt.qr_style || 'rounded') === val
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div>
              <label className="block text-slate-500 mb-1">{t('Texto de cabecera')}</label>
              <input
                value={settings.receipt.header_text || ''}
                onChange={(e) =>
                  setSettings({ ...settings, receipt: { ...settings.receipt, header_text: e.target.value } })
                }
                placeholder={t('Ej. Régimen Común · Factura POS')}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">{t('Política de garantía / devolución')}</label>
              <textarea
                rows={2}
                value={settings.receipt.warranty_text || ''}
                onChange={(e) =>
                  setSettings({ ...settings, receipt: { ...settings.receipt, warranty_text: e.target.value } })
                }
                placeholder={t('Garantía de 30 días presentando este comprobante...')}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">{t('Pie de página')}</label>
              <input
                value={settings.receipt.footer_text || ''}
                onChange={(e) =>
                  setSettings({ ...settings, receipt: { ...settings.receipt, footer_text: e.target.value } })
                }
                placeholder={t('¡Gracias por su compra!')}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">{t('Redes sociales / WhatsApp en pie de recibo')}</label>
              <input
                value={settings.receipt.social_footer || ''}
                onChange={(e) =>
                  setSettings({ ...settings, receipt: { ...settings.receipt, social_footer: e.target.value } })
                }
                placeholder={t('WhatsApp: +57 300 000 0000 · @miempresa')}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>

            {/* Firma digital y sello comercial en facturas/cotizaciones */}
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5">
              <label className="flex items-center justify-between font-semibold cursor-pointer">
                <span>{t('Incluir firma autorizada y/o sello comercial')}</span>
                <input
                  type="checkbox"
                  checked={Boolean(settings.receipt.show_signature)}
                  onChange={(e) =>
                    setSettings({ ...settings, receipt: { ...settings.receipt, show_signature: e.target.checked } })
                  }
                />
              </label>
              {settings.receipt.show_signature && (
                <div className="space-y-2">
                  <div>
                    <label className="block text-slate-500 mb-1">{t('Etiqueta bajo la firma')}</label>
                    <input
                      value={settings.receipt.signature_label || ''}
                      onChange={(e) =>
                        setSettings({ ...settings, receipt: { ...settings.receipt, signature_label: e.target.value } })
                      }
                      placeholder={t('Firma Autorizada / Gerencia')}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <label className="btn-secondary text-[11px] py-1.5 px-2.5 cursor-pointer justify-center">
                      <Upload size={13} /> {uploadingAsset === 'signature_image_url' ? t('Subiendo...') : t('Subir Firma PNG')}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleUploadReceiptAsset('signature_image_url', e.target.files?.[0])}
                      />
                    </label>
                    <label className="btn-secondary text-[11px] py-1.5 px-2.5 cursor-pointer justify-center">
                      <Upload size={13} /> {uploadingAsset === 'stamp_image_url' ? t('Subiendo...') : t('Subir Sello PNG')}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleUploadReceiptAsset('stamp_image_url', e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="floating-container p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Eye className="w-4 h-4 text-sky-500" />  {t('Vista Previa en Vivo (')}{settings.receipt.paper_width})
            </h3>
            <div className="bg-slate-100 dark:bg-slate-950 rounded-xl p-4 flex justify-center overflow-auto max-h-[600px]">
              <iframe
                title={t('Vista previa recibo')}
                srcDoc={previewHtml}
                className="bg-white rounded-lg shadow border border-slate-200"
                style={{
                  width: settings.receipt.paper_width === '58mm' ? '235px' : settings.receipt.paper_width === 'A4' ? '100%' : '325px',
                  height: '560px',
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* 2B. LISTAS DE PRECIOS */}
      {tab === 'price_lists' && (
        <PriceListsTab settings={settings} setSettings={setSettings} />
      )}

      {/* 2B2. CUPONES, COMBOS Y PUNTOS */}
      {tab === 'promotions' && (
        <PromotionsAndLoyaltyTab settings={settings} setSettings={setSettings} />
      )}

      {/* 2C. OVERRIDES POR SEDE */}
      {tab === 'branch_overrides' && (
        <BranchOverridesTab
          activeBusiness={activeBusiness}
          settings={settings}
          onSaved={async () => {
            await fetchMe();
            await loadAll();
          }}
        />
      )}

      {/* 2D. CATÁLOGO PÚBLICO */}
      {tab === 'public_catalog' && (
        <PublicCatalogTab
          settings={settings}
          setSettings={setSettings}
          slug={slug}
          businesses={ownerBusinesses}
        />
      )}

      {/* 2E. AUTOMATIZACIONES Y SMTP CORPORATIVO */}
      {tab === 'automations' && (
        <AutomationsAndSmtpTab
          settings={settings}
          setSettings={setSettings}
          smtpPassword={smtpPassword}
          setSmtpPassword={setSmtpPassword}
          clearSmtpPassword={clearSmtpPassword}
          setClearSmtpPassword={setClearSmtpPassword}
          userEmail={user?.email}
        />
      )}

      {/* 2F. API KEYS Y WEBHOOKS */}
      {tab === 'integrations' && <ApiKeysAndWebhooksTab />}

      {/* 3. CONSECUTIVOS ATÓMICOS */}
      {tab === 'sequences' && (
        <div className="floating-container p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                 {t('Consecutivos Secuenciales por Sede (')}{activeBusiness?.name || t('Selecciona sede')})
              </h3>
              <p className="text-xs text-slate-500">
                 {t('Numeración atómica sin saltos ni duplicados bajo concurrencia (`SELECT ... FOR UPDATE`).')} </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(['SALE', 'CREDIT_NOTE', 'PURCHASE', 'SUPPORT_DOC'] as const).map((dtype) => {
              const existing = sequences.find((s) => s.doc_type === dtype) || {
                doc_type: dtype,
                prefix: dtype === 'SALE' ? 'FAC-' : dtype === 'CREDIT_NOTE' ? 'NC-' : dtype === 'PURCHASE' ? 'COM-' : 'DS-',
                current_number: 0,
                padding: 5,
                is_active: true,
              };
              const updateLocal = (patch: Partial<SequenceItem>) => {
                setSequences((prev) => {
                  const idx = prev.findIndex((x) => x.doc_type === dtype);
                  if (idx >= 0) {
                    const copy = [...prev];
                    copy[idx] = { ...copy[idx], ...patch };
                    return copy;
                  }
                  return [...prev, { ...existing, ...patch }];
                });
              };
              return (
                <div key={dtype} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 dark:text-slate-100">{dtype}</span>
                    <button
                      type="button"
                      onClick={() => saveSequence(existing)}
                      className="px-3 py-1 rounded-lg bg-sky-600 text-white font-medium hover:bg-sky-700"
                    >
                       {t('Guardar')} </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[11px] text-slate-500">{t('Prefijo')}</label>
                      <input
                        value={existing.prefix}
                        onChange={(e) => updateLocal({ prefix: e.target.value })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500">{t('Actual')}</label>
                      <input
                        type="number"
                        value={existing.current_number}
                        onChange={(e) => updateLocal({ current_number: Number(e.target.value) })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-500">{t('Dígitos')}</label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={existing.padding}
                        onChange={(e) => updateLocal({ padding: Number(e.target.value) })}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500">
                     {t('Siguiente:')} <strong>{existing.prefix}{String(existing.current_number + 1).padStart(existing.padding || 5, '0')}</strong>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. CATÁLOGOS DINÁMICOS */}
      {tab === 'catalogs' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
          {(
            [
              ['payment_methods', t('Métodos de Pago POS')],
              ['expense_categories', t('Categorías de Gastos')],
              ['unit_measures', t('Unidades de Medida')],
            ] as const
          ).map(([listKey, title]) => {
            const list = settings.catalogs[listKey] || [];
            return (
              <div key={listKey} className="floating-container p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm text-slate-900 dark:text-white">{title}</h4>
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        catalogs: {
                          ...settings.catalogs,
                          [listKey]: [...list, { code: `CUSTOM_${list.length + 1}`, label: 'Nuevo ítem', active: true }],
                        },
                      })
                    }
                    className="p-1.5 rounded-lg bg-sky-600 text-white hover:bg-sky-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {list.map((item, idx) => (
                    <div key={`${item.code}-${idx}`} className="flex items-center gap-1.5">
                      <input
                        value={item.code}
                        onChange={(e) => {
                          const next = [...list];
                          next[idx] = { ...item, code: e.target.value.toUpperCase() };
                          setSettings({ ...settings, catalogs: { ...settings.catalogs, [listKey]: next } });
                        }}
                        className="w-24 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-[11px]"
                      />
                      <input
                        value={item.label}
                        onChange={(e) => {
                          const next = [...list];
                          next[idx] = { ...item, label: e.target.value };
                          setSettings({ ...settings, catalogs: { ...settings.catalogs, [listKey]: next } });
                        }}
                        className="flex-1 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = list.filter((_, i) => i !== idx);
                          setSettings({ ...settings, catalogs: { ...settings.catalogs, [listKey]: next } });
                        }}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 5. REGLAS DE INVENTARIO, PRECIOS Y CRÉDITO */}
      {tab === 'rules' && (
        <div className="floating-container p-5 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('Inventario y Lotes')}</h3>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.inventory_rules.allow_negative_stock}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    inventory_rules: { ...settings.inventory_rules, allow_negative_stock: e.target.checked },
                  })
                }
              />
               {t('Permitir ventas con stock negativo')} </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.inventory_rules.block_sale_below_cost}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    inventory_rules: { ...settings.inventory_rules, block_sale_below_cost: e.target.checked },
                  })
                }
              />
               {t('Bloquear ventas por debajo del precio de costo')} </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.inventory_rules.enforce_min_price}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    inventory_rules: { ...settings.inventory_rules, enforce_min_price: e.target.checked },
                  })
                }
              />
               {t('Respetar precio mínimo de venta configurado por producto')} </label>
            <div>
              <label className="block text-slate-500 mb-1">{t('Estrategia de descuento de lotes')}</label>
              <select
                value={settings.inventory_rules.lot_deduction_strategy}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    inventory_rules: { ...settings.inventory_rules, lot_deduction_strategy: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                <option value="FIFO">{t('FIFO (Primero en entrar, primero en salir)')}</option>
                <option value="FEFO">{t('FEFO (Primero en vencer, primero en salir)')}</option>
                <option value="MANUAL">{t('Manual')}</option>
              </select>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('Descuentos, Márgenes y Crédito')}</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-500 mb-1">{t('Umbral stock bajo')}</label>
                <input
                  type="number"
                  value={settings.inventory_rules.default_low_stock_threshold}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      inventory_rules: {
                        ...settings.inventory_rules,
                        default_low_stock_threshold: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">{t('Tope descuento encargados (%)')}</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={settings.inventory_rules.max_discount_pct_staff}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      inventory_rules: {
                        ...settings.inventory_rules,
                        max_discount_pct_staff: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">{t('Margen sugerido (%)')}</label>
                <input
                  type="number"
                  value={settings.inventory_rules.default_target_margin_pct}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      inventory_rules: {
                        ...settings.inventory_rules,
                        default_target_margin_pct: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">{t('Días de crédito estándar')}</label>
                <input
                  type="number"
                  value={settings.inventory_rules.default_credit_days}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      inventory_rules: {
                        ...settings.inventory_rules,
                        default_credit_days: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. CAMPOS PERSONALIZADOS MULTI-ENTIDAD + DISEÑADOR DE ETIQUETAS */}
      {tab === 'custom_fields' && (() => {
        const schemaField =
          cfEntity === 'customers'
            ? 'customer_custom_fields_schema'
            : cfEntity === 'sales'
            ? 'sale_custom_fields_schema'
            : 'custom_fields_schema';
        const activeFields: CustomFieldDef[] = (settings as any)[schemaField] || [];
        const updateActiveFields = (next: CustomFieldDef[]) =>
          setSettings({ ...settings, [schemaField]: next } as OperationalSettings);

        const bcCfg: BarcodeLabelSettings = {
          size: settings.barcode_label?.size || '50x25mm',
          show_name: settings.barcode_label?.show_name !== false,
          show_sku: settings.barcode_label?.show_sku !== false,
          show_price: settings.barcode_label?.show_price !== false,
          show_brand: settings.barcode_label?.show_brand !== false,
          show_logo: Boolean(settings.barcode_label?.show_logo),
          price_prefix: settings.barcode_label?.price_prefix ?? 'PVP',
        };
        const updateBc = (patch: Partial<BarcodeLabelSettings>) =>
          setSettings({ ...settings, barcode_label: { ...bcCfg, ...patch } });

        return (
        <div className="space-y-4 text-xs">
          <div className="floating-container p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                   {t('Campos Personalizados por Industria (Productos, Clientes y Ventas)')} </h3>
                <p className="text-slate-500">
                   {t('Agrega datos clave de tu operación (ej. Placa, Kilometraje, Técnico, Chasis, Talla) sin tocar código.')} </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {cfEntity === 'products' &&
                  ['REPUESTOS', 'FARMACIA', 'MODA', 'TECNOLOGIA'].map((ind) => (
                    <button
                      key={ind}
                      type="button"
                      onClick={() => applyIndustryPreset(ind)}
                      className="px-2.5 py-1 rounded-lg border border-sky-300 dark:border-sky-700 text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-900/30"
                    >
                      {t('Preset {{v0}}', { v0: ind })}</button>
                  ))}
                {cfEntity === 'customers' && (
                  <button
                    type="button"
                    onClick={() => {
                      updateActiveFields([
                        { key: 'placa_vehiculo', label: t('Placa vehículo'), type: 'text', show_in_table: true },
                        { key: 'tipo_cliente', label: t('Tipo cliente (Taller / Final)'), type: 'text', show_in_table: true },
                      ]);
                      toast.info(t('Preset de clientes cargado. Recuerda guardar.'));
                    }}
                    className="px-2.5 py-1 rounded-lg border border-sky-300 dark:border-sky-700 text-sky-700 dark:text-sky-300"
                  >
                     {t('Preset Taller / Repuestos')} </button>
                )}
                {cfEntity === 'sales' && (
                  <button
                    type="button"
                    onClick={() => {
                      updateActiveFields([
                        { key: 'placa', label: t('Placa / Orden de trabajo'), type: 'text', show_in_receipt: true },
                        { key: 'kilometraje', label: t('Kilometraje'), type: 'number', show_in_receipt: true },
                        { key: 'tecnico', label: t('Técnico / Mecánico asignado'), type: 'text', show_in_receipt: true },
                      ]);
                      toast.info(t('Preset de ventas cargado. Recuerda guardar.'));
                    }}
                    className="px-2.5 py-1 rounded-lg border border-sky-300 dark:border-sky-700 text-sky-700 dark:text-sky-300"
                  >
                     {t('Preset Orden de Servicio')} </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    updateActiveFields([
                      ...activeFields,
                      {
                        key: `campo_${activeFields.length + 1}`,
                        label: t('Nuevo Campo'),
                        type: 'text',
                        show_in_table: true,
                      },
                    ])
                  }
                  className="px-3 py-1 rounded-lg bg-sky-600 text-white font-medium flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />  {t('Añadir Campo')} </button>
              </div>
            </div>

            {/* Selector de entidad */}
            <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-700 pb-3">
              {(
                [
                  ['products', `${t('Productos')} (${(settings.custom_fields_schema || []).length})`],
                  ['customers', `${t('Clientes')} (${(settings.customer_custom_fields_schema || []).length})`],
                  ['sales', `${t('Ventas / POS')} (${(settings.sale_custom_fields_schema || []).length})`],
                ] as const
              ).map(([ek, lbl]) => (
                <button
                  key={ek}
                  type="button"
                  onClick={() => setCfEntity(ek)}
                  className={`px-3 py-1.5 rounded-xl font-semibold border transition cursor-pointer ${
                    cfEntity === ek
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {activeFields.length === 0 ? (
              <p className="text-slate-500 py-3">
                 {t('No hay campos personalizados configurados para esta entidad. Usa «Añadir Campo» o un preset rápido.')} </p>
            ) : (
              <div className="space-y-2">
                {activeFields.map((cf, idx) => (
                  <div key={`${cf.key}-${idx}`} className="grid grid-cols-12 gap-2 items-center p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                    <input
                      value={cf.key}
                      placeholder="clave_tecnica"
                      onChange={(e) => {
                        const next = [...activeFields];
                        next[idx] = { ...cf, key: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') };
                        updateActiveFields(next);
                      }}
                      className="col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                    />
                    <input
                      value={cf.label}
                      placeholder={t('Etiqueta visible')}
                      onChange={(e) => {
                        const next = [...activeFields];
                        next[idx] = { ...cf, label: e.target.value };
                        updateActiveFields(next);
                      }}
                      className="col-span-4 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                    <select
                      value={cf.type}
                      onChange={(e) => {
                        const next = [...activeFields];
                        next[idx] = { ...cf, type: e.target.value };
                        updateActiveFields(next);
                      }}
                      className="col-span-3 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    >
                      <option value="text">{t('Texto')}</option>
                      <option value="number">{t('Número')}</option>
                      <option value="date">{t('Fecha')}</option>
                      <option value="select">{t('Lista desplegable')}</option>
                    </select>
                    <div className="col-span-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => updateActiveFields(activeFields.filter((_, i) => i !== idx))}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Diseñador de Etiquetas de Código de Barras Térmicas */}
          <div className="floating-container p-5 grid grid-cols-1 lg:grid-cols-2 gap-5 items-center">
            <div className="space-y-3.5">
              <div className="flex items-center gap-2">
                <Barcode className="w-4 h-4 text-sky-500" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                   {t('Diseñador de Etiquetas de Código de Barras (Impresora Térmica)')} </h3>
              </div>
              <p className="text-slate-500">
                 {t('Configura el formato por defecto para imprimir etiquetas Code128 directamente desde tu Inventario.')} </p>

              <div>
                <label className="block text-slate-500 mb-1">{t('Tamaño del rollo térmico')}</label>
                <div className="flex gap-2">
                  {(['40x20mm', '50x25mm', '60x40mm'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => updateBc({ size: sz })}
                      className={`px-3 py-1.5 rounded-xl border font-semibold cursor-pointer ${
                        bcCfg.size === sz
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['show_name', t('Mostrar nombre producto')],
                    ['show_sku', t('Mostrar código / SKU')],
                    ['show_price', t('Mostrar precio venta')],
                    ['show_brand', t('Mostrar nombre marca')],
                    ['show_logo', t('Mostrar logo en miniatura')],
                  ] as const
                ).map(([k, lbl]) => (
                  <label key={k} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean((bcCfg as any)[k])}
                      onChange={(e) => updateBc({ [k]: e.target.checked })}
                    />
                    {lbl}
                  </label>
                ))}
              </div>

              <div>
                <label className="block text-slate-500 mb-1">{t('Prefijo del precio (opcional)')}</label>
                <input
                  value={bcCfg.price_prefix}
                  onChange={(e) => updateBc({ price_prefix: e.target.value })}
                  placeholder={t('Ej. PVP')}
                  className="w-48 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
            </div>

            <div className="p-5 rounded-xl bg-slate-100/90 dark:bg-slate-950/70 border border-dashed border-slate-300 dark:border-slate-700 space-y-2.5 text-center">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                {t('Vista previa etiqueta ({{v0}})', { v0: bcCfg.size })}</div>
              <BarcodeLabelPreview
                name="Pastillas de Freno Cerámica Delantera"
                code="REP-4501-CER"
                price={145000}
                brandName={activeBusiness?.name || user?.tenant_config?.branding?.brand_name || '360PARTES'}
                logoUrl={activeBusiness?.logo || user?.tenant_config?.branding?.logo_url}
                config={bcCfg}
                settings={settings}
              />
            </div>
          </div>
        </div>
        );
      })()}

      {/* 7. PLANTILLAS DE ROLES REUTILIZABLES */}
      {tab === 'roles' && (
        <div className="floating-container p-5 space-y-4 text-xs">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{t('Plantillas de Roles de Equipo')}</h3>
          <div className="flex flex-wrap gap-2">
            <input
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              placeholder={t('Ej. Cajero Nocturno, Bodeguero, Contador...')}
              className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <input
              value={newRoleDesc}
              onChange={(e) => setNewRoleDesc(e.target.value)}
              placeholder={t('Descripción breve')}
              className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <button
              type="button"
              onClick={createRoleTemplate}
              className="px-4 py-2 rounded-xl bg-sky-600 text-white font-semibold hover:bg-sky-700"
            >
               {t('Crear Plantilla')} </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {roleTemplates.map((rt) => (
              <div key={rt.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{rt.name}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{rt.description || t('Sin descripción')}</p>
                </div>
                <button
                  type="button"
                  onClick={() => deleteRoleTemplate(rt.id)}
                  className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. ALERTAS, PLANTILLAS WHATSAPP/EMAIL E IA */}
      {tab === 'ai_notif' && (() => {
        const msgTemplates = {
          ...DEFAULT_MESSAGE_TEMPLATES,
          ...(settings.notifications.message_templates || {}),
        };
        const updateMsgTemplate = (patch: Partial<typeof msgTemplates>) =>
          setSettings({
            ...settings,
            notifications: {
              ...settings.notifications,
              message_templates: { ...msgTemplates, ...patch },
            },
          });
        const sampleVars = {
          cliente: 'Carlos Pérez',
          empresa: user?.tenant_config?.branding?.brand_name || 'Mi Empresa',
          sede: activeBusiness?.name || 'Sede Principal',
          factura: 'FAC-000128',
          total: '$145.000',
          saldo: '$85.000',
          link_pago: `${window.location.origin}/pay/ejemplo`,
        };

        return (
        <div className="space-y-4 text-xs">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="floating-container p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <BellRing className="w-4 h-4 text-amber-500" />  {t('Reglas de Notificaciones en Tiempo Real')} </h3>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifications.low_stock_alert}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    notifications: { ...settings.notifications, low_stock_alert: e.target.checked },
                  })
                }
              />
               {t('Alertar automáticamente cuando un producto llegue a stock crítico')} </label>
            {hasModule('online_payments') && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.notifications.online_payment_alert}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      notifications: { ...settings.notifications, online_payment_alert: e.target.checked },
                    })
                  }
                />
                 {t('Notificar al aprobarse pagos online (Wompi / MP / Stripe / QR)')} </label>
            )}
            <div>
              <label className="block text-slate-500 mb-1">{t('Alertar ventas destacadas mayores a (opcional)')}</label>
              <input
                type="number"
                value={settings.notifications.large_sale_alert_amount ?? ''}
                placeholder={t('Ej. 1000000')}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    notifications: {
                      ...settings.notifications,
                      large_sale_alert_amount: e.target.value ? Number(e.target.value) : null,
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
          </div>

          {hasModule('ai_copilot') && (
          <div className="floating-container p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-500" />  {t('Copiloto IA (Prompt Propio + BYOK)')} </h3>
            <div>
              <label className="block text-slate-500 mb-1">{t('Instrucciones de negocio para el Copiloto IA')}</label>
              <textarea
                rows={4}
                value={settings.ai_config?.system_instructions || ''}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    ai_config: { ...(settings.ai_config || {}), system_instructions: e.target.value },
                  })
                }
                placeholder={t('Ej. Prioriza alertas de alta rotación, sugiere compras cuando queden menos de 5 días de stock...')}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">
                 {t('API Key propia de Groq (BYOK opcional · cifrada con Fernet)')} {user?.tenant_config?.has_custom_ai_key && (
                  <span className="ml-2 text-emerald-600 font-semibold">{t('✓ Configurada')}</span>
                )}
              </label>
              <input
                type="password"
                value={aiByokKey}
                onChange={(e) => setAiByokKey(e.target.value)}
                placeholder={t('gsk_... (dejar vacío para usar la global)')}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
          </div>
          )}
        </div>

        {/* Plantillas Editables de WhatsApp y Correos White-Label */}
        <div className="floating-container p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-500" />  {t('Plantillas de Mensajes (WhatsApp y Correos White-Label)')} </h3>
              <p className="text-slate-500 mt-0.5">
                 {t('Personaliza el tono y texto de tus mensajes enviados por WhatsApp y la firma de los correos de tu marca.')} </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['whatsapp_sale_receipt', t('Comprobante de venta')],
                    ['whatsapp_payment_link', t('Link de pago')],
                    ['whatsapp_debt_reminder', t('Recordatorio de cartera')],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setActiveMsgTemplate(k)}
                    className={`px-3 py-1.5 rounded-xl border font-semibold cursor-pointer ${
                      activeMsgTemplate === k
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <textarea
                rows={4}
                value={msgTemplates[activeMsgTemplate]}
                onChange={(e) => updateMsgTemplate({ [activeMsgTemplate]: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />

              <div className="space-y-1">
                <span className="text-[11px] text-slate-500">{t('Haz clic para insertar variable dinámica:')}</span>
                <div className="flex flex-wrap gap-1.5">
                  {['{cliente}', '{empresa}', '{sede}', '{factura}', '{total}', '{saldo}', '{link_pago}'].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() =>
                        updateMsgTemplate({
                          [activeMsgTemplate]: `${msgTemplates[activeMsgTemplate]} ${v}`.trim(),
                        })
                      }
                      className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-[11px] hover:border-emerald-500 cursor-pointer"
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-emerald-500/[0.08] border border-emerald-500/25 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                   {t('Vista previa en WhatsApp')} </div>
                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap">
                  {renderMessageTemplate(msgTemplates[activeMsgTemplate], sampleVars)}
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5">
                <label className="flex items-center gap-2 cursor-pointer font-medium">
                  <input
                    type="checkbox"
                    checked={msgTemplates.email_use_brand_colors !== false}
                    onChange={(e) => updateMsgTemplate({ email_use_brand_colors: e.target.checked })}
                  />
                   {t('Usar mi logo y color corporativo en correos del sistema (recuperación y avisos)')} </label>
                <div>
                  <label className="block text-slate-500 mb-1">{t('Pie de firma para correos electrónicos')}</label>
                  <input
                    value={msgTemplates.email_brand_footer}
                    onChange={(e) => updateMsgTemplate({ email_brand_footer: e.target.value })}
                    placeholder={t('Ej. Atentamente, el equipo de Mi Empresa · +57 300 000 0000')}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>
        );
      })()}

      {/* 9. UBICACIÓN GEOGRÁFICA DE LA SEDE */}
      {tab === 'branch_geo' && (
        <div className="floating-container p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                 {t('Georreferenciación de la Sede:')} {activeBusiness?.name || t('Sin sede activa')}
              </h3>
              <p className="text-slate-500">
                 {t('Ubica esta sede en OpenStreetMap para búsquedas de stock cercano y facturación DIAN/Factus.')} </p>
            </div>
            <button
              type="button"
              disabled={saving || !activeBusiness?.id}
              onClick={saveBranchGeo}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />  {t('Guardar Ubicación')} </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-500 mb-1">{t('Ciudad / Municipio DANE')}</label>
              <select
                value={branchGeo.city_dane_code}
                onChange={(e) => {
                  const city = cities.find((c) => c.code === e.target.value);
                  setBranchGeo({
                    ...branchGeo,
                    city_dane_code: e.target.value,
                    latitude: city?.latitude ?? branchGeo.latitude,
                    longitude: city?.longitude ?? branchGeo.longitude,
                  });
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {cities.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">{t('Dirección formateada')}</label>
              <input
                value={branchGeo.formatted_address}
                onChange={(e) => setBranchGeo({ ...branchGeo, formatted_address: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">{t('Radio de cobertura (km)')}</label>
              <input
                type="number"
                value={branchGeo.coverage_radius_km}
                onChange={(e) => setBranchGeo({ ...branchGeo, coverage_radius_km: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
          </div>
          <BranchMapPicker
            latitude={branchGeo.latitude}
            longitude={branchGeo.longitude}
            onSelectLocation={(lat, lng, addr) =>
              setBranchGeo((prev) => ({
                ...prev,
                latitude: lat,
                longitude: lng,
                formatted_address: addr || prev.formatted_address,
              }))
            }
          />
        </div>
      )}
      {tab === 'deep_personalization' && (
        <DeepPersonalizationTab settings={settings} setSettings={setSettings} />
      )}
      </div>
    </div>
  );
}
