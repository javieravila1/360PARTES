import { useEffect, useState } from 'react';
import {
  BadgePercent,
  Building2,
  Check,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
  Play,
  Plus,
  RefreshCw,
  Save,
  Send,
  ShoppingBag,
  Trash2,
  Zap,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import {
  DOCUMENT_TEMPLATE_STYLES,
  formatMoney,
  type AutomationsSettings,
  type OperationalSettings,
  type PublicCatalogSettings,
  type SmtpSettings,
} from '../../utils/formatting';
import { DEFAULT_PRICE_LISTS, resolveUnitPrice, type PriceListDef } from '../../utils/pricingEngine';
import { buildWhatsAppUrl } from '../../utils/messageTemplates';
import { useTranslation } from 'react-i18next';

/* ============================================================================
   1. LISTAS DE PRECIOS Y REGLAS POR VOLUMEN
============================================================================ */
export function PriceListsTab({
  settings,
  setSettings,
}: {
  settings: OperationalSettings;
  setSettings: (s: OperationalSettings) => void;
}) {
  const { t } = useTranslation();
  const lists: PriceListDef[] =
    settings.price_lists && settings.price_lists.length > 0
      ? settings.price_lists
      : DEFAULT_PRICE_LISTS;

  const [simBasePrice, setSimBasePrice] = useState(100000);
  const [simQty, setSimQty] = useState(1);
  const [simListId, setSimListId] = useState(lists[0]?.id || 'public');

  const updateLists = (next: PriceListDef[]) =>
    setSettings({ ...settings, price_lists: next });

  const simResult = resolveUnitPrice(simBasePrice, lists, simListId, simQty);

  return (
    <div className="space-y-4 text-xs">
      <div className="floating-container p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <BadgePercent className="w-4 h-4 text-sky-500" />  {t('Listas de Precios y Tarifas por Volumen')} </h3>
            <p className="text-slate-500 mt-0.5">
               {t('Define tarifas por tipo de cliente (Público, Taller, Mayorista, VIP) y descuentos automáticos por cantidad.')} </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const idx = lists.length + 1;
              updateLists([
                ...lists,
                {
                  id: `lista_${idx}`,
                  name: `Tarifa ${idx}`,
                  description: '',
                  discount_pct: 5,
                  markup_pct: 0,
                  min_qty: 1,
                  is_default: false,
                  active: true,
                },
              ]);
            }}
            className="px-3 py-1.5 rounded-xl bg-sky-600 text-white font-semibold flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />  {t('Nueva Lista')} </button>
        </div>

        <div className="space-y-2.5">
          {lists.map((pl, idx) => (
            <div
              key={`${pl.id}-${idx}`}
              className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end"
            >
              <div className="md:col-span-3">
                <label className="text-[11px] text-slate-500">{t('Nombre tarifa')}</label>
                <input
                  value={pl.name}
                  onChange={(e) => {
                    const next = [...lists];
                    next[idx] = { ...pl, name: e.target.value };
                    updateLists(next);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
                />
              </div>
              <div className="md:col-span-3">
                <label className="text-[11px] text-slate-500">{t('Descripción')}</label>
                <input
                  value={pl.description || ''}
                  onChange={(e) => {
                    const next = [...lists];
                    next[idx] = { ...pl, description: e.target.value };
                    updateLists(next);
                  }}
                  placeholder={t('Ej. Clientes frecuentes')}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-[11px] text-slate-500">{t('Descuento (%)')}</label>
                <input
                  type="number"
                  min={0}
                  max={95}
                  step={0.5}
                  value={pl.discount_pct}
                  onChange={(e) => {
                    const next = [...lists];
                    next[idx] = { ...pl, discount_pct: Math.max(0, Math.min(95, Number(e.target.value) || 0)) };
                    updateLists(next);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-[11px] text-slate-500">{t('Auto desde (UN)')}</label>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={pl.min_qty}
                  onChange={(e) => {
                    const next = [...lists];
                    next[idx] = { ...pl, min_qty: Math.max(1, Number(e.target.value) || 1) };
                    updateLists(next);
                  }}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
                />
              </div>
              <div className="md:col-span-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateLists(lists.map((item, i) => ({ ...item, is_default: i === idx })))
                  }
                  className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                    pl.is_default
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                      : 'border-slate-200 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  {pl.is_default ? t('✓ Default') : t('Predet.')}
                </button>
                {lists.length > 1 && (
                  <button
                    type="button"
                    onClick={() => updateLists(lists.filter((_, i) => i !== idx))}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Simulador en vivo */}
      <div className="floating-container p-4 flex flex-wrap items-end justify-between gap-4 bg-sky-500/[0.04] border border-sky-500/20">
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">{t('Precio base ejemplo')}</label>
            <input
              type="number"
              value={simBasePrice}
              onChange={(e) => setSimBasePrice(Math.max(0, Number(e.target.value) || 0))}
              className="w-32 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">{t('Tarifa cliente')}</label>
            <select
              value={simListId}
              onChange={(e) => setSimListId(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              {lists.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-500 mb-1">{t('Cantidad en carrito')}</label>
            <input
              type="number"
              min={1}
              value={simQty}
              onChange={(e) => setSimQty(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
            />
          </div>
        </div>
        <div className="text-right">
          <div className="text-[11px] text-slate-500">
             {t('Tarifa aplicada:')} <strong>{simResult.appliedListName}</strong>
            {simResult.isVolumeTier && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 font-semibold text-[10px]">
                 {t('Escala volumen automática')} </span>
            )}
          </div>
          <div className="text-lg font-extrabold font-mono-num text-sky-600 dark:text-sky-400">
            {t('{{v0}} / UN', { v0: formatMoney(simResult.unitPrice, settings) })}</div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   2. PERSONALIZACIÓN INDEPENDIENTE POR SEDE (BRANCH OVERRIDES)
============================================================================ */
export function BranchOverridesTab({
  activeBusiness,
  settings,
  onSaved,
}: {
  activeBusiness: any;
  settings: OperationalSettings;
  onSaved: () => Promise<void>;
}) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [overrideReceipt, setOverrideReceipt] = useState(false);
  const [overrideTax, setOverrideTax] = useState(false);
  const [branchReceipt, setBranchReceipt] = useState({
    header_text: '',
    footer_text: '',
    warranty_text: '',
    header_color: '',
    template_style: 'classic',
  });
  const [branchLogo, setBranchLogo] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [branchWhatsapp, setBranchWhatsapp] = useState('');
  const [branchHours, setBranchHours] = useState({
    weekdays: '08:00 - 18:00',
    saturday: '08:00 - 14:00',
    sunday: 'Cerrado',
  });
  const [branchTax, setBranchTax] = useState({
    enabled: false,
    name: 'IVA',
    default_rate: 19,
  });
  const [defaultPriceListId, setDefaultPriceListId] = useState('');

  useEffect(() => {
    if (!activeBusiness?.id) return;
    setLoading(true);
    apiClient
      .get(`/businesses/${activeBusiness.id}`)
      .then((res) => {
        const s = res.data?.settings || {};
        setBranchLogo(res.data?.logo || '');
        if (res.data?.opening_hours && typeof res.data.opening_hours === 'object') {
          setBranchHours({
            weekdays: res.data.opening_hours.weekdays || '08:00 - 18:00',
            saturday: res.data.opening_hours.saturday || '08:00 - 14:00',
            sunday: res.data.opening_hours.sunday || 'Cerrado',
          });
        }
        setBranchWhatsapp(s.public_catalog?.whatsapp_number || '');
        if (s.receipt && Object.keys(s.receipt).length > 0) {
          setOverrideReceipt(true);
          setBranchReceipt({
            header_text: s.receipt.header_text || '',
            footer_text: s.receipt.footer_text || '',
            warranty_text: s.receipt.warranty_text || '',
            header_color: s.receipt.header_color || '',
            template_style: s.receipt.template_style || 'classic',
          });
        } else {
          setOverrideReceipt(false);
        }
        if (s.tax && Object.keys(s.tax).length > 0) {
          setOverrideTax(true);
          setBranchTax({
            enabled: Boolean(s.tax.enabled),
            name: s.tax.name || 'IVA',
            default_rate: Number(s.tax.default_rate ?? 19),
          });
        } else {
          setOverrideTax(false);
        }
        setDefaultPriceListId(s.default_price_list_id || '');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeBusiness?.id]);

  const handleSave = async () => {
    if (!activeBusiness?.id) return;
    setSaving(true);
    try {
      const nextSettings: Record<string, any> = {};
      if (overrideReceipt) nextSettings.receipt = branchReceipt;
      if (overrideTax) nextSettings.tax = branchTax;
      if (defaultPriceListId) nextSettings.default_price_list_id = defaultPriceListId;
      if (branchWhatsapp.trim()) {
        nextSettings.public_catalog = { whatsapp_number: branchWhatsapp.trim() };
      }
      await apiClient.put(`/settings/business/${activeBusiness.id}`, {
        settings: nextSettings,
        logo: branchLogo.trim() || null,
        opening_hours: branchHours,
      });
      await onSaved();
      toast.success(t('Reglas independientes guardadas para {{v0}}.', { v0: activeBusiness.name }));
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('No se pudieron guardar los overrides de sede.'));
    } finally {
      setSaving(false);
    }
  };

  if (!activeBusiness) {
    return (
      <div className="floating-container p-6 text-xs text-slate-500">
         {t('Selecciona una sede activa para configurar sobrescrituras independientes.')} </div>
    );
  }

  const priceLists = settings.price_lists?.length ? settings.price_lists : DEFAULT_PRICE_LISTS;

  return (
    <div className="floating-container p-5 space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="w-4 h-4 text-sky-500" />  {t('Personalización Exclusiva de Sede:')} {activeBusiness.name}
          </h3>
          <p className="text-slate-500 mt-0.5">
             {t('Lo que desactives aquí se hereda automáticamente de tu configuración general de Dueño.')} </p>
        </div>
        <button
          type="button"
          disabled={saving || loading}
          onClick={handleSave}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Save className="w-4 h-4" /> {saving ? t('Guardando...') : t('Guardar Sede')}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3">
          <label className="flex items-center justify-between font-semibold cursor-pointer">
            <span>{t('Sobrescribir textos y color de recibo en esta sede')}</span>
            <input
              type="checkbox"
              checked={overrideReceipt}
              onChange={(e) => setOverrideReceipt(e.target.checked)}
            />
          </label>
          <div className={`space-y-2.5 ${overrideReceipt ? '' : 'opacity-45 pointer-events-none'}`}>
            <div>
              <label className="block text-slate-500 mb-1">{t('Cabecera propia de sede')}</label>
              <input
                value={branchReceipt.header_text}
                onChange={(e) => setBranchReceipt({ ...branchReceipt, header_text: e.target.value })}
                placeholder={t('Ej. Sucursal Norte · Régimen Común')}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-slate-500 mb-1">{t('Garantía propia de sede')}</label>
              <input
                value={branchReceipt.warranty_text}
                onChange={(e) => setBranchReceipt({ ...branchReceipt, warranty_text: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-500 mb-1">{t('Pie de página')}</label>
                <input
                  value={branchReceipt.footer_text}
                  onChange={(e) => setBranchReceipt({ ...branchReceipt, footer_text: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">{t('Color acento PDF')}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={branchReceipt.header_color || '#0F4C81'}
                    onChange={(e) => setBranchReceipt({ ...branchReceipt, header_color: e.target.value })}
                    className="w-8 h-8 rounded border-0 bg-transparent p-0 cursor-pointer"
                  />
                  <input
                    value={branchReceipt.header_color}
                    onChange={(e) => setBranchReceipt({ ...branchReceipt, header_color: e.target.value })}
                    className="flex-1 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                  />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">{t('Estilo de plantilla de recibo/PDF en esta sede')}</label>
              <select
                value={branchReceipt.template_style || 'classic'}
                onChange={(e) => setBranchReceipt({ ...branchReceipt, template_style: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {DOCUMENT_TEMPLATE_STYLES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>{tpl.name} — {tpl.desc}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2.5">
            <div className="font-semibold">{t('Logo propio, WhatsApp y Horarios de esta sede')}</div>
            <div className="flex items-center gap-3">
              {branchLogo ? (
                <img src={branchLogo} alt={t('Logo sede')} className="w-11 h-11 rounded-xl object-contain border border-slate-200 dark:border-slate-700 bg-white p-1" />
              ) : (
                <div className="w-11 h-11 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-[10px] text-slate-400">
                   {t('Heredado')} </div>
              )}
              <label className="btn-secondary text-xs py-1.5 px-3 cursor-pointer">
                {uploadingLogo ? t('Subiendo...') : t('Subir logo de sede')}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setUploadingLogo(true);
                    try {
                      const fd = new FormData();
                      fd.append('file', f);
                      const { data } = await apiClient.post('/files/upload-image', fd, {
                        headers: { 'Content-Type': 'multipart/form-data' },
                      });
                      setBranchLogo(data.url || '');
                      toast.success(t('Logo de sede cargado. Pulsa Guardar Sede.'));
                    } catch {
                      toast.error(t('No se pudo subir el logo.'));
                    } finally {
                      setUploadingLogo(false);
                    }
                  }}
                />
              </label>
              {branchLogo && (
                <button type="button" onClick={() => setBranchLogo('')} className="text-rose-500 text-[11px] hover:underline cursor-pointer">
                   {t('Usar logo global')} </button>
              )}
            </div>
            <div>
              <label className="block text-slate-500 mb-1">{t('WhatsApp exclusivo de esta sede (opcional)')}</label>
              <input
                value={branchWhatsapp}
                onChange={(e) => setBranchWhatsapp(e.target.value)}
                placeholder={t('Ej. 573001234567')}
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-slate-500 mb-1">{t('Lun - Vie')}</label>
                <input value={branchHours.weekdays} onChange={(e) => setBranchHours({ ...branchHours, weekdays: e.target.value })} className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">{t('Sábado')}</label>
                <input value={branchHours.saturday} onChange={(e) => setBranchHours({ ...branchHours, saturday: e.target.value })} className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">{t('Domingo')}</label>
                <input value={branchHours.sunday} onChange={(e) => setBranchHours({ ...branchHours, sunday: e.target.value })} className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-4">
          <div className="space-y-2.5">
            <label className="flex items-center justify-between font-semibold cursor-pointer">
              <span>{t('Sobrescribir impuesto para esta sede')}</span>
              <input
                type="checkbox"
                checked={overrideTax}
                onChange={(e) => setOverrideTax(e.target.checked)}
              />
            </label>
            <div className={`grid grid-cols-3 gap-2 items-end ${overrideTax ? '' : 'opacity-45 pointer-events-none'}`}>
              <label className="flex items-center gap-1.5 cursor-pointer py-1.5">
                <input
                  type="checkbox"
                  checked={branchTax.enabled}
                  onChange={(e) => setBranchTax({ ...branchTax, enabled: e.target.checked })}
                />
                 {t('Cobrar impuesto')} </label>
              <div>
                <label className="block text-slate-500 mb-1">{t('Nombre')}</label>
                <input
                  value={branchTax.name}
                  onChange={(e) => setBranchTax({ ...branchTax, name: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">{t('Tarifa (%)')}</label>
                <input
                  type="number"
                  step={0.5}
                  value={branchTax.default_rate}
                  onChange={(e) => setBranchTax({ ...branchTax, default_rate: Number(e.target.value) || 0 })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
                />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
            <label className="block font-semibold mb-1">{t('Lista de precios predeterminada en POS para esta sede')}</label>
            <select
              value={defaultPriceListId}
              onChange={(e) => setDefaultPriceListId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            >
              <option value="">{t('Heredar tarifa default del Dueño')}</option>
              {priceLists.map((pl) => (
                <option key={pl.id} value={pl.id}>
                  {t('{{v0}} ({{v1}}% desc.)', { v0: pl.name, v1: pl.discount_pct })}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. CATÁLOGO PÚBLICO / MINI-TIENDA EN <slug>.360partes.cloud/catalogo
============================================================================ */
export function PublicCatalogTab({
  settings,
  setSettings,
  slug,
  businesses,
}: {
  settings: OperationalSettings;
  setSettings: (s: OperationalSettings) => void;
  slug: string;
  businesses: Array<{ id: string; name: string }>;
}) {
  const { t } = useTranslation();
  const hasModule = useAuthStore((s) => s.hasModule);
  const cat: PublicCatalogSettings = {
    enabled: false,
    title: '',
    subtitle: t('Explora nuestro catálogo actualizado y haz tu pedido directo.'),
    hero_banner_url: '',
    show_prices: true,
    show_stock: true,
    show_out_of_stock: false,
    whatsapp_number: '',
    allow_online_checkout: true,
    branch_id: null,
    primary_cta_label: 'Pedir por WhatsApp',
    welcome_message: 'Hola {empresa}, quiero hacer el siguiente pedido desde tu catálogo en línea:',
    ...(settings.public_catalog || {}),
  };

  const updateCat = (patch: Partial<PublicCatalogSettings>) =>
    setSettings({ ...settings, public_catalog: { ...cat, ...patch } });

  const catalogUrl = slug
    ? `https://${slug}.360partes.cloud/catalogo`
    : `${window.location.origin}/catalogo`;

  const [copied, setCopied] = useState(false);

  return (
    <div className="floating-container p-5 space-y-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-emerald-500" />  {t('Catálogo Público y Mini-Tienda Online')} </h3>
          <p className="text-slate-500 mt-0.5">
             {t('Comparte tu inventario en vivo con tus clientes para recibir pedidos por WhatsApp o pago online directo.')} </p>
        </div>
        <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={cat.enabled}
            onChange={(e) => updateCat({ enabled: e.target.checked })}
          />
          {cat.enabled ? t('Catálogo Público Activo') : t('Activar Catálogo Público')}
        </label>
      </div>

      {slug ? (
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10.5px] uppercase tracking-wider text-slate-500">{t('Enlace de tu tienda pública')}</div>
            <div className="font-mono font-bold text-sky-600 dark:text-sky-400 truncate">{catalogUrl}</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(catalogUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
                toast.success(t('Enlace copiado.'));
              }}
              className="btn-secondary text-xs py-1.5 px-2.5"
            >
              {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? t('Copiado') : t('Copiar')}
            </button>
            <a
              href={`/catalogo/${slug}`}
              target="_blank"
              rel="noreferrer"
              className="btn-primary text-xs py-1.5 px-3"
            >
              <ExternalLink size={13} />  {t('Ver Tienda')} </a>
          </div>
        </div>
      ) : (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300">
           {t('Configura primero tu')} <strong>{t('Slug White-Label')}</strong>  {t('en la pestaña')} <em>{t('País e Impuestos')}</em>  {t('para tener tu enlace')} <code>tuslug.360partes.cloud/catalogo</code>.
        </div>
      )}

      {/* Enlace directo al Portal de Clientes B2B (/mi-cuenta) — solo si el módulo está habilitado */}
      {slug && hasModule('customer_portal') && (
        <div className="p-3 rounded-xl bg-sky-500/[0.06] border border-sky-500/25 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10.5px] uppercase tracking-wider text-sky-600 dark:text-sky-400 font-semibold">
               {t('Portal de Clientes B2B (Facturas, XML DIAN, Puntos, Órdenes y Pagos)')} </div>
            <div className="font-mono font-bold text-slate-800 dark:text-slate-100 truncate">
              https://{slug}.360partes.cloud/mi-cuenta
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(`https://${slug}.360partes.cloud/mi-cuenta`);
                toast.success(t('Enlace del Portal B2B copiado.'));
              }}
              className="btn-secondary text-xs py-1.5 px-2.5"
            >
              <Copy size={13} />  {t('Copiar')} </button>
            <a
              href={`/mi-cuenta/${slug}`}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary text-xs py-1.5 px-3"
            >
              <ExternalLink size={13} />  {t('Abrir Portal')} </a>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <div className="font-semibold text-slate-800 dark:text-slate-100">{t('Plantilla visual del Catálogo Público')}</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {DOCUMENT_TEMPLATE_STYLES.map((tpl) => {
            const active = (cat.catalog_theme || 'modern') === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => updateCat({ catalog_theme: tpl.id })}
                className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                  active
                    ? 'border-sky-500 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="font-semibold text-[11.5px]">{tpl.name}</div>
                <div className="text-[10.5px] text-slate-500 mt-0.5 leading-snug">{tpl.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-slate-500 mb-1">{t('Título del catálogo')}</label>
          <input
            value={cat.title || ''}
            onChange={(e) => updateCat({ title: e.target.value })}
            placeholder={t('Usa tu nombre comercial por defecto')}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-slate-500 mb-1">{t('WhatsApp para recibir pedidos')}</label>
          <input
            value={cat.whatsapp_number || ''}
            onChange={(e) => updateCat({ whatsapp_number: e.target.value })}
            placeholder="+57 300 000 0000"
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-slate-500 mb-1">{t('Subtítulo / descripción de portada')}</label>
          <input
            value={cat.subtitle || ''}
            onChange={(e) => updateCat({ subtitle: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
        </div>
        <div>
          <label className="block text-slate-500 mb-1">{t('Sede del inventario a mostrar')}</label>
          <select
            value={cat.branch_id || ''}
            onChange={(e) => updateCat({ branch_id: e.target.value || null })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option value="">{t('Primera sede del dueño (automático)')}</option>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-slate-500 mb-1">{t('Texto del botón principal')}</label>
          <input
            value={cat.primary_cta_label || ''}
            onChange={(e) => updateCat({ primary_cta_label: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2">
        {(
          [
            ['show_prices', t('Mostrar precios de venta')],
            ['show_stock', t('Mostrar unidades disponibles')],
            ['show_out_of_stock', t('Mostrar productos agotados')],
            ['allow_online_checkout', t('Permitir pagar online (Wompi/QR)')],
          ] as const
        ).map(([k, lbl]) => (
          <label key={k} className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean((cat as any)[k])}
              onChange={(e) => updateCat({ [k]: e.target.checked })}
            />
            <span>{lbl}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
   4. AUTOMATIZACIONES, CIERRE DIARIO Y SMTP CORPORATIVO PROPIO
============================================================================ */
export function AutomationsAndSmtpTab({
  settings,
  setSettings,
  smtpPassword,
  setSmtpPassword,
  clearSmtpPassword,
  setClearSmtpPassword,
  userEmail,
}: {
  settings: OperationalSettings;
  setSettings: (s: OperationalSettings) => void;
  smtpPassword: string;
  setSmtpPassword: (v: string) => void;
  clearSmtpPassword: boolean;
  setClearSmtpPassword: (v: boolean) => void;
  userEmail?: string;
}) {
  const { t } = useTranslation();
  const auto: AutomationsSettings = {
    daily_closing_enabled: false,
    daily_closing_hour: '20:00',
    daily_closing_email: '',
    low_stock_auto_email: false,
    low_stock_recipient_email: '',
    debt_reminder_auto_enabled: false,
    debt_reminder_days_before: 3,
    high_discount_alert_enabled: true,
    high_discount_threshold_pct: 20,
    sale_void_alert_enabled: true,
    ...(settings.automations || {}),
  };

  const smtp: SmtpSettings = {
    enabled: false,
    host: '',
    port: 465,
    username: '',
    from_email: '',
    from_name: '',
    use_tls: true,
    has_password: false,
    ...(settings.smtp || {}),
  };

  const updateAuto = (patch: Partial<AutomationsSettings>) =>
    setSettings({ ...settings, automations: { ...auto, ...patch } });
  const updateSmtp = (patch: Partial<SmtpSettings>) =>
    setSettings({ ...settings, smtp: { ...smtp, ...patch } });

  const [dailySummary, setDailySummary] = useState<any>(null);
  const [loadingDaily, setLoadingDaily] = useState(false);
  const [sendingDaily, setSendingDaily] = useState(false);
  const [runningChecks, setRunningChecks] = useState(false);
  const [testingSmtp, setTestingSmtp] = useState(false);

  const loadDailySummary = async () => {
    setLoadingDaily(true);
    try {
      const { data } = await apiClient.get('/automations/daily-summary');
      setDailySummary(data);
    } catch {
      // ignore if no active business
    } finally {
      setLoadingDaily(false);
    }
  };

  useEffect(() => {
    loadDailySummary();
  }, []);

  const handleSendDailyEmail = async () => {
    setSendingDaily(true);
    try {
      const { data } = await apiClient.post('/automations/send-daily-summary', {
        to_email: auto.daily_closing_email || userEmail || undefined,
      });
      toast.success(t('Cierre diario enviado a {{v0}}.', { v0: data.sent_to }));
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('No se pudo enviar el cierre diario.'));
    } finally {
      setSendingDaily(false);
    }
  };

  const handleRunChecks = async () => {
    setRunningChecks(true);
    try {
      const { data } = await apiClient.post('/automations/run-checks');
      toast.success(t('Reglas evaluadas: {{v0}} alerta(s) generada(s).', { v0: data.notifications_created }));
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('No se pudieron evaluar las reglas.'));
    } finally {
      setRunningChecks(false);
    }
  };

  const handleTestSmtp = async () => {
    setTestingSmtp(true);
    try {
      const { data } = await apiClient.post('/settings/smtp/test', {
        to_email: userEmail || smtp.from_email || undefined,
      });
      toast.success(data.message || 'SMTP verificado correctamente.');
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('Falló la prueba SMTP. Recuerda guardar primero.'));
    } finally {
      setTestingSmtp(false);
    }
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Reglas Si pasa X -> Haz Y */}
        <div className="floating-container p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />  {t('Reglas Automáticas Operativas')} </h3>
            <button
              type="button"
              disabled={runningChecks}
              onClick={handleRunChecks}
              className="btn-secondary text-[11px] py-1 px-2.5"
            >
              <Play size={12} /> {runningChecks ? t('Evaluando...') : t('Ejecutar reglas ahora')}
            </button>
          </div>

          <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
            <span>{t('Alertar al dueño cada vez que se anule o elimine una venta')}</span>
            <input
              type="checkbox"
              checked={auto.sale_void_alert_enabled}
              onChange={(e) => updateAuto({ sale_void_alert_enabled: e.target.checked })}
            />
          </label>

          <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>{t('Alertar cuando un descuento en POS supere el umbral')}</span>
              <input
                type="checkbox"
                checked={auto.high_discount_alert_enabled}
                onChange={(e) => updateAuto({ high_discount_alert_enabled: e.target.checked })}
              />
            </label>
            {auto.high_discount_alert_enabled && (
              <div className="flex items-center gap-2">
                <span className="text-slate-500">{t('Umbral (%):')}</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={auto.high_discount_threshold_pct}
                  onChange={(e) =>
                    updateAuto({ high_discount_threshold_pct: Number(e.target.value) || 20 })
                  }
                  className="w-20 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
                />
              </div>
            )}
          </div>

          <div className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2">
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>{t('Cierre diario programado por correo')}</span>
              <input
                type="checkbox"
                checked={auto.daily_closing_enabled}
                onChange={(e) => updateAuto({ daily_closing_enabled: e.target.checked })}
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-slate-500">{t('Hora de cierre')}</label>
                <input
                  type="time"
                  value={auto.daily_closing_hour}
                  onChange={(e) => updateAuto({ daily_closing_hour: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">{t('Correo destino')}</label>
                <input
                  type="email"
                  value={auto.daily_closing_email || ''}
                  onChange={(e) => updateAuto({ daily_closing_email: e.target.value })}
                  placeholder={userEmail || 'gerencia@empresa.com'}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Vista Previa en Vivo del Cierre Diario */}
        <div className="floating-container p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
               {t('Cierre Diario en Vivo (')}{dailySummary?.business_name || t('Sede')})
            </h3>
            <button
              type="button"
              onClick={loadDailySummary}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              title={t('Recalcular')}
            >
              <RefreshCw size={13} className={loadingDaily ? 'animate-spin' : ''} />
            </button>
          </div>

          {dailySummary ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800">
                  <div className="text-[10.5px] text-slate-500">{t('Ventas hoy')}</div>
                  <div className="font-bold text-sm font-mono-num">{dailySummary.sales_count}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                  <div className="text-[10.5px] text-emerald-700 dark:text-emerald-300">{t('Total vendido')}</div>
                  <div className="font-bold text-sm font-mono-num text-emerald-700 dark:text-emerald-300">
                    {formatMoney(dailySummary.total_sales, settings)}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <div className="text-[10.5px] text-amber-700 dark:text-amber-300">{t('Gastos hoy')}</div>
                  <div className="font-bold text-sm font-mono-num text-amber-700 dark:text-amber-300">
                    {formatMoney(dailySummary.total_expenses, settings)}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/20">
                  <div className="text-[10.5px] text-sky-700 dark:text-sky-300">{t('Balance neto')}</div>
                  <div className="font-bold text-sm font-mono-num text-sky-700 dark:text-sky-300">
                    {formatMoney(dailySummary.net_balance, settings)}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  disabled={sendingDaily}
                  onClick={handleSendDailyEmail}
                  className="btn-primary text-xs py-1.5 px-3"
                >
                  <Send size={13} /> {sendingDaily ? t('Enviando...') : t('Enviar Cierre por Correo')}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    window.open(buildWhatsAppUrl('', dailySummary.whatsapp_summary || ''), '_blank')
                  }
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageCircle size={13} />  {t('Compartir por WhatsApp')} </button>
              </div>
            </>
          ) : (
            <p className="text-slate-500">{t('Selecciona una sede activa para ver el cierre diario en vivo.')}</p>
          )}
        </div>
      </div>

      {/* Correo Remitente Propio (SMTP Corporativo) */}
      <div className="floating-container p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Mail className="w-4 h-4 text-sky-500" />  {t('Correo Remitente Propio (SMTP Corporativo Opcional)')} </h3>
            <p className="text-slate-500 mt-0.5">
               {t('Conecta tu propio servidor SMTP para enviar recuperaciones, cierres diarios y alertas desde tu dominio corporativo (contraseña cifrada con Fernet).')} </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={smtp.enabled}
                onChange={(e) => updateSmtp({ enabled: e.target.checked })}
              />
               {t('Usar mi SMTP propio')} </label>
            <button
              type="button"
              disabled={testingSmtp}
              onClick={handleTestSmtp}
              className="btn-secondary text-xs py-1.5 px-3"
            >
              <Send size={13} /> {testingSmtp ? t('Probando...') : t('Probar conexión SMTP')}
            </button>
          </div>
        </div>

        <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 ${smtp.enabled ? '' : 'opacity-50'}`}>
          <div>
            <label className="block text-slate-500 mb-1">{t('Servidor Host SMTP')}</label>
            <input
              value={smtp.host}
              onChange={(e) => updateSmtp({ host: e.target.value })}
              placeholder={t('smtp.gmail.com / smtp.zoho.com')}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">{t('Puerto (465 SSL / 587 TLS)')}</label>
            <input
              type="number"
              value={smtp.port}
              onChange={(e) => updateSmtp({ port: Number(e.target.value) || 465 })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">{t('Usuario SMTP')}</label>
            <input
              value={smtp.username}
              onChange={(e) => updateSmtp({ username: e.target.value })}
              placeholder="facturacion@tuempresa.com"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="flex items-center justify-between text-slate-500 mb-1">
              <span>{t('Contraseña / App Password')}</span>
              {smtp.has_password && !clearSmtpPassword && (
                <span className="text-[10px] text-emerald-600 font-semibold">{t('✓ Guardada cifrada')}</span>
              )}
            </label>
            <div className="flex gap-1.5">
              <input
                type="password"
                value={smtpPassword}
                onChange={(e) => {
                  setSmtpPassword(e.target.value);
                  setClearSmtpPassword(false);
                }}
                placeholder={smtp.has_password ? t('•••••••• (dejar vacío para mantener)') : 'Clave SMTP'}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              {smtp.has_password && !clearSmtpPassword && (
                <button
                  type="button"
                  onClick={() => {
                    setClearSmtpPassword(true);
                    setSmtpPassword('');
                  }}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-rose-500 cursor-pointer"
                  title={t('Eliminar contraseña guardada')}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
          <div>
            <label className="block text-slate-500 mb-1">{t('Correo remitente (From)')}</label>
            <input
              type="email"
              value={smtp.from_email}
              onChange={(e) => updateSmtp({ from_email: e.target.value })}
              placeholder="facturacion@tuempresa.com"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">{t('Nombre remitente')}</label>
            <input
              value={smtp.from_name}
              onChange={(e) => updateSmtp({ from_name: e.target.value })}
              placeholder={t('Ej. AutoMax Facturación')}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
