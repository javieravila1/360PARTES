import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Kanban,
  List,
  MessageCircle,
  Plus,
  Printer,
  Search,
  Settings2,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { useBusinessStore } from '../../store/businessStore';
import { SideDrawer } from '../../components/SideDrawer';
import { ProcessStepper } from '../../components/ProcessStepper';
import ModuleQuickGuide from '../../components/ModuleQuickGuide';
import {
  buildCommercialDocHtml,
  formatMoney,
  type PipelineStageDef,
} from '../../utils/formatting';
import { buildWhatsAppUrl } from '../../utils/messageTemplates';
import { useTranslation } from 'react-i18next';

const DEFAULT_STAGES: PipelineStageDef[] = [
  { key: 'DRAFT', label: 'Borrador / Cotización', color: '#64748B', notify_whatsapp: false },
  { key: 'APPROVED', label: 'Aprobada', color: '#0284C7', notify_whatsapp: true },
  { key: 'IN_PROGRESS', label: 'En Alistamiento / Proceso', color: '#D97706', notify_whatsapp: true },
  { key: 'READY', label: 'Lista para Entrega', color: '#7C3AED', notify_whatsapp: true },
  { key: 'DELIVERED', label: 'Entregada', color: '#059669', notify_whatsapp: true },
  { key: 'CONVERTED', label: 'Facturada (POS)', color: '#10B981', notify_whatsapp: false },
];

const DOC_TYPE_LABELS: Record<string, string> = {
  QUOTE: 'Cotización',
  WORK_ORDER: 'Orden de Servicio',
  DELIVERY_NOTE: 'Remisión',
  WARRANTY: 'Garantía',
};

export default function CommercialDocsPage() {
  const { t } = useTranslation();
  const currentBusiness = useBusinessStore((s) => s.currentBusiness);
  const authUser = useAuthStore((s) => s.user);
  const fetchMe = useAuthStore((s) => s.fetchMe);
  const opSettings = authUser?.tenant_config?.settings;
  const branding = authUser?.tenant_config?.branding;

  const stages: PipelineStageDef[] =
    opSettings?.pipeline_stages && opSettings.pipeline_stages.length > 0
      ? opSettings.pipeline_stages
      : DEFAULT_STAGES;

  const [docs, setDocs] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');

  // Drawer crear documento
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [docStep, setDocStep] = useState(0);
  const [docType, setDocType] = useState<'QUOTE' | 'WORK_ORDER' | 'DELIVERY_NOTE' | 'WARRANTY'>('QUOTE');
  const [customerId, setCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [warrantyDays, setWarrantyDays] = useState(30);
  const [notes, setNotes] = useState('');
  const [terms, setTerms] = useState('Validez de la oferta: 15 días calendario. Precios sujetos a disponibilidad.');
  const [pickProductId, setPickProductId] = useState('');
  const [pickQty, setPickQty] = useState(1);
  const [items, setItems] = useState<Array<{ product_id?: string; name: string; sku?: string; quantity: number; unit_price: number }>>([]);
  const [saving, setSaving] = useState(false);

  // Drawer configurar etapas Kanban
  const [stagesOpen, setStagesOpen] = useState(false);
  const [editStages, setEditStages] = useState<PipelineStageDef[]>(stages);

  const loadData = async () => {
    setLoading(true);
    try {
      const [dRes, cRes, pRes] = await Promise.all([
        apiClient.get('/commercial-docs/'),
        apiClient.get('/contacts/customers').catch(() => ({ data: [] })),
        apiClient.get('/products/').catch(() => ({ data: [] })),
      ]);
      setDocs(dRes.data || []);
      setCustomers(cRes.data || []);
      setProducts(pRes.data || []);
    } catch {
      toast.error(t('Error al cargar documentos comerciales.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentBusiness?.id) loadData();
  }, [currentBusiness?.id]);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return docs.filter((d) => {
      if (typeFilter && d.doc_type !== typeFilter) return false;
      if (!q) return true;
      return (
        (d.doc_number || '').toLowerCase().includes(q) ||
        (d.customer_name || '').toLowerCase().includes(q) ||
        (d.notes || '').toLowerCase().includes(q)
      );
    });
  }, [docs, typeFilter, search]);

  const addItemFromProduct = () => {
    const prod = products.find((p) => p.id === pickProductId);
    if (!prod) return;
    setItems((prev) => [
      ...prev,
      {
        product_id: prod.id,
        name: prod.name,
        sku: prod.sku,
        quantity: pickQty,
        unit_price: Number(prod.selling_price || 0),
      },
    ]);
    setPickProductId('');
    setPickQty(1);
  };

  const handleCreateDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.warning(t('Agrega al menos un producto o servicio al documento.'));
      return;
    }
    setSaving(true);
    try {
      const cust = customers.find((c) => c.id === customerId);
      await apiClient.post('/commercial-docs/', {
        doc_type: docType,
        status: stages[0]?.key || 'DRAFT',
        customer_id: customerId || null,
        customer_name: customerName.trim() || cust?.name || 'Cliente General',
        customer_phone: customerPhone.trim() || cust?.phone || null,
        customer_document: cust?.document_id || null,
        items,
        valid_until: validUntil || null,
        warranty_days: docType === 'WARRANTY' ? warrantyDays : null,
        notes: notes.trim() || null,
        terms_and_conditions: terms.trim() || null,
      });
      toast.success(t('{{v0}} creada correctamente.', { v0: DOC_TYPE_LABELS[docType] }));
      setDrawerOpen(false);
      setDocStep(0);
      setItems([]);
      setNotes('');
      setCustomerId('');
      setCustomerName('');
      setCustomerPhone('');
      loadData();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo guardar el documento.'));
    } finally {
      setSaving(false);
    }
  };

  const handleMoveStage = async (doc: any, nextStatus: string) => {
    try {
      await apiClient.put(`/commercial-docs/${doc.id}`, { status: nextStatus });
      setDocs((prev) => prev.map((d) => (d.id === doc.id ? { ...d, status: nextStatus } : d)));
      const st = stages.find((s) => s.key === nextStatus);
      toast.success(t('{{v0}} movida a «{{v1}}».', { v0: doc.doc_number, v1: st?.label || nextStatus }));
    } catch {
      toast.error(t('No se pudo actualizar el estado.'));
    }
  };

  const handleConvertToSale = async (doc: any) => {
    try {
      await apiClient.post(`/commercial-docs/${doc.id}/convert-to-sale`, {
        payment_method: 'EFECTIVO',
        payment_status: 'PAID',
      });
      toast.success(t('{{v0}} convertida en venta POS e inventario descontado.', { v0: doc.doc_number }));
      loadData();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || t('No se pudo convertir en venta.'));
    }
  };

  const handlePrintDoc = (doc: any) => {
    const html = buildCommercialDocHtml({
      docType: doc.doc_type,
      docNumber: doc.doc_number,
      statusLabel: stages.find((s) => s.key === doc.status)?.label || doc.status,
      dateStr: new Date(doc.created_at || Date.now()).toLocaleDateString(opSettings?.localization?.locale || 'es-CO'),
      validUntil: doc.valid_until,
      warrantyDays: doc.warranty_days,
      customerName: doc.customer_name || 'Cliente General',
      customerDocument: doc.customer_document,
      customerPhone: doc.customer_phone,
      items: doc.items || [],
      subtotal: Number(doc.subtotal || 0),
      discount: Number(doc.discount || 0),
      tax: Number(doc.tax || 0),
      total: Number(doc.total || 0),
      notes: doc.notes,
      terms: doc.terms_and_conditions,
      businessName: currentBusiness?.name || branding?.brand_name || '360PARTES',
      businessTaxId: currentBusiness?.tax_id,
      businessAddress: currentBusiness?.address,
      businessPhone: currentBusiness?.phone,
      primaryColor: branding?.primary_color,
      logoUrl: branding?.logo_url,
      settings: opSettings,
    });
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(html.replace('</body>', '<script>window.onload=function(){window.print();};</script></body>'));
      win.document.close();
    }
  };

  const notifyStatusWhatsApp = (doc: any) => {
    const st = stages.find((s) => s.key === doc.status)?.label || doc.status;
    const msg = `Hola ${doc.customer_name || 'cliente'}, te informamos desde ${branding?.brand_name || currentBusiness?.name} que tu ${DOC_TYPE_LABELS[doc.doc_type] || 'documento'} ${doc.doc_number} pasó al estado: *${st}*.`;
    window.open(buildWhatsAppUrl(doc.customer_phone, msg), '_blank');
  };

  const handleSaveStages = async () => {
    try {
      await apiClient.put('/settings/tenant', { pipeline_stages_config: editStages });
      await fetchMe();
      setStagesOpen(false);
      toast.success(t('Etapas del pipeline guardadas.'));
    } catch {
      toast.error(t('No se pudieron guardar las etapas.'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ClipboardList className="text-sky-500" />  {t('Cotizaciones, Órdenes, Remisiones y Garantías')} </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
             {t('Gestiona tu flujo de trabajo en Kanban personalizado, imprime documentos comerciales y convierte a venta en 1 clic.')} </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEditStages(stages);
              setStagesOpen(true);
            }}
            className="btn-secondary text-xs py-2 px-3"
          >
            <Settings2 size={14} />  {t('Personalizar Etapas')} </button>
          <button type="button" onClick={() => setDrawerOpen(true)} className="btn-primary text-xs py-2 px-4">
            <Plus size={15} />  {t('Nuevo Documento')} </button>
        </div>
      </div>

      <ModuleQuickGuide
        moduleKey="commercial_docs"
        title="¿Cómo usar Cotizaciones, Órdenes y Garantías en 3 pasos?"
        subtitle="Lleva tus pedidos por columnas (Borrador → Aprobada → Lista) y conviértelos en venta real en 1 clic."
        firstVisitTitle="¡Bienvenido a Cotizaciones y Órdenes!"
        firstVisitMessage="Usa este tablero visual para cotizar a clientes, registrar órdenes de taller o remisiones sin descontar inventario todavía. Cuando el cliente apruebe, lo pasas a factura con el botón verde 'Facturar'."
        aiPrompt="Explícame en palabras simples cómo crear una cotización, avisarle al cliente por WhatsApp y convertirla en venta."
        steps={[
          {
            title: 'Crea el documento',
            detail: 'Pulsa "+ Nuevo Documento", elige si es Cotización, Orden, Remisión o Garantía y agrega los productos.',
          },
          {
            title: 'Mueve su estado',
            detail: 'Cambia la etapa a Aprobada, En Alistamiento o Lista para Entrega y notifica por WhatsApp en 1 clic.',
          },
          {
            title: 'Convierte a venta real',
            detail: 'Cuando el cliente pague, pulsa "Facturar" para convertirlo en venta del POS automáticamente.',
          },
        ]}
      />

      {/* Filtros + Switch Kanban/Tabla */}
      <div className="floating-card p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('Buscar folio, cliente o notas...')}
              className="input-field pl-8 py-1.5 text-xs"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {([
              ['', t('Todos')],
              ['QUOTE', t('Cotizaciones')],
              ['WORK_ORDER', t('Órdenes')],
              ['DELIVERY_NOTE', t('Remisiones')],
              ['WARRANTY', t('Garantías')],
            ] as const).map(([val, lbl]) => (
              <button
                key={val || 'all'}
                type="button"
                onClick={() => setTypeFilter(val)}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                  typeFilter === val
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer ${
              viewMode === 'kanban' ? 'bg-white dark:bg-slate-900 shadow text-sky-600' : 'text-slate-500'
            }`}
          >
            <Kanban size={13} />  {t('Kanban')} </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer ${
              viewMode === 'table' ? 'bg-white dark:bg-slate-900 shadow text-sky-600' : 'text-slate-500'
            }`}
          >
            <List size={13} />  {t('Lista')} </button>
        </div>
      </div>

      {loading ? (
        <div className="floating-card p-10 text-center text-sm text-slate-500">{t('Cargando documentos...')}</div>
      ) : viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 items-start">
          {stages.map((st) => {
            const colDocs = filteredDocs.filter((d) => d.status === st.key);
            return (
              <div key={st.key} className="floating-card p-3 space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200/70 dark:border-slate-800">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: st.color || '#0284C7' }} />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{st.label}</span>
                  </div>
                  <span className="text-[11px] font-mono-num font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {colDocs.length}
                  </span>
                </div>

                {colDocs.length === 0 ? (
                  <p className="text-[11px] text-slate-400 text-center py-6">{t('Sin documentos aquí')}</p>
                ) : (
                  <div className="space-y-2.5">
                    {colDocs.map((doc) => (
                      <div key={doc.id} className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/60 space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-mono font-extrabold text-sky-600 dark:text-sky-400">{doc.doc_number}</span>
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                            {DOC_TYPE_LABELS[doc.doc_type] || doc.doc_type}
                          </span>
                        </div>
                        <div className="font-semibold text-slate-900 dark:text-white truncate">{doc.customer_name || t('Cliente')}</div>
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>{t('{{v0}} ítem(s)', { v0: (doc.items || []).length })}</span>
                          <span className="font-mono-num font-bold text-slate-900 dark:text-white">
                            {formatMoney(doc.total, opSettings)}
                          </span>
                        </div>

                        <select
                          value={doc.status}
                          onChange={(e) => handleMoveStage(doc, e.target.value)}
                          className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[11px]"
                        >
                          {stages.map((sOpt) => (
                            <option key={sOpt.key} value={sOpt.key}>{sOpt.label}</option>
                          ))}
                        </select>

                        <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-200/60 dark:border-slate-800">
                          <div className="flex items-center gap-1">
                            <button type="button" onClick={() => handlePrintDoc(doc)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer" title={t('Imprimir PDF')}>
                              <Printer size={14} />
                            </button>
                            <button type="button" onClick={() => notifyStatusWhatsApp(doc)} className="p-1.5 rounded-lg hover:bg-emerald-500/10 text-emerald-500 cursor-pointer" title={t('Avisar por WhatsApp')}>
                              <MessageCircle size={14} />
                            </button>
                          </div>
                          {!doc.converted_sale_id && doc.doc_type !== 'DELIVERY_NOTE' && doc.doc_type !== 'WARRANTY' ? (
                            <button
                              type="button"
                              onClick={() => handleConvertToSale(doc)}
                              className="px-2 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <ShoppingCart size={12} />  {t('Facturar')} </button>
                          ) : doc.converted_sale_id ? (
                            <span className="text-[10.5px] text-emerald-600 font-semibold inline-flex items-center gap-1">
                              <CheckCircle2 size={12} />  {t('Facturada')} </span>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="table-container overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr>
                <th className="px-4 py-3">{t('Folio')}</th>
                <th className="px-4 py-3">{t('Tipo')}</th>
                <th className="px-4 py-3">{t('Cliente')}</th>
                <th className="px-4 py-3">{t('Estado')}</th>
                <th className="px-4 py-3">{t('Total')}</th>
                <th className="px-4 py-3 text-right">{t('Acciones')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocs.map((doc) => (
                <tr key={doc.id}>
                  <td className="px-4 py-3 font-mono font-bold text-sky-600">{doc.doc_number}</td>
                  <td className="px-4 py-3">{DOC_TYPE_LABELS[doc.doc_type] || doc.doc_type}</td>
                  <td className="px-4 py-3 font-medium">{doc.customer_name || t('Cliente')}</td>
                  <td className="px-4 py-3">
                    <select
                      value={doc.status}
                      onChange={(e) => handleMoveStage(doc, e.target.value)}
                      className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                    >
                      {stages.map((sOpt) => (
                        <option key={sOpt.key} value={sOpt.key}>{sOpt.label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 font-mono-num font-bold">{formatMoney(doc.total, opSettings)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button type="button" onClick={() => handlePrintDoc(doc)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer" title={t('Imprimir PDF')}>
                        <Printer size={14} />
                      </button>
                      <button type="button" onClick={() => notifyStatusWhatsApp(doc)} className="p-1.5 rounded-lg text-emerald-500 hover:bg-emerald-500/10 cursor-pointer" title={t('WhatsApp')}>
                        <MessageCircle size={14} />
                      </button>
                      {!doc.converted_sale_id && (
                        <button type="button" onClick={() => handleConvertToSale(doc)} className="px-2 py-1 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer">
                           {t('Facturar')} </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          await apiClient.delete(`/commercial-docs/${doc.id}`);
                          loadData();
                        }}
                        className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Drawer Crear Documento */}
      <SideDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setDocStep(0); }}
        title={t('Nuevo Documento Comercial')}
        subtitle={t('Cotización, Orden de Servicio, Remisión o Certificado de Garantía')}
        size="lg"
        footer={
          <div className="flex justify-between gap-2 w-full">
            <button
              type="button"
              onClick={() => (docStep > 0 ? setDocStep(docStep - 1) : setDrawerOpen(false))}
              className="btn-secondary"
            >
              {docStep > 0 ? t('Anterior') : t('Cancelar')}
            </button>
            {docStep < 2 ? (
              <button
                type="button"
                onClick={() => {
                  if (docStep === 0 && !customerName.trim() && !customerId) {
                    toast.warning(t('Indica el nombre del cliente para continuar.'));
                    return;
                  }
                  if (docStep === 1 && items.length === 0) {
                    toast.warning(t('Agrega al menos un producto o servicio para continuar.'));
                    return;
                  }
                  setDocStep(docStep + 1);
                }}
                className="btn-primary"
              >
                 {t('Siguiente paso')} </button>
            ) : (
              <button type="submit" form="commercial-doc-form" disabled={saving} className="btn-primary">
                {saving ? t('Guardando...') : t('Crear Documento')}
              </button>
            )}
          </div>
        }
      >
        <form id="commercial-doc-form" onSubmit={handleCreateDoc} className="space-y-4 text-xs">
          <ProcessStepper
            currentStep={docStep}
            onStepClick={(idx) => setDocStep(idx)}
            steps={[
              { id: 'client', title: t('Tipo y Cliente'), description: t('Documento y destinatario') },
              { id: 'items', title: t('Ítems y Precios'), description: t('Productos o servicios') },
              { id: 'terms', title: t('Condiciones'), description: t('Notas y confirmación') },
            ]}
          />

          {docStep === 0 && (
          <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(['QUOTE', 'WORK_ORDER', 'DELIVERY_NOTE', 'WARRANTY'] as const).map((dt) => (
              <button
                key={dt}
                type="button"
                onClick={() => setDocType(dt)}
                className={`py-2 px-2 rounded-xl border font-semibold cursor-pointer ${
                  docType === dt ? 'bg-sky-600 text-white border-sky-600' : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                {DOC_TYPE_LABELS[dt]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="label-field">{t('Cliente registrado (opcional)')}</label>
              <select
                value={customerId}
                onChange={(e) => {
                  setCustomerId(e.target.value);
                  const c = customers.find((x) => x.id === e.target.value);
                  if (c) {
                    setCustomerName(c.name);
                    setCustomerPhone(c.phone || '');
                  }
                }}
                className="input-field"
              >
                <option value="">{t('-- Cliente libre / nuevo --')}</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-field">{t('Nombre cliente *')}</label>
              <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-field">{t('WhatsApp / Teléfono')}</label>
              <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="input-field font-mono-num" />
            </div>
            {docType === 'WARRANTY' ? (
              <div>
                <label className="label-field">{t('Días de garantía')}</label>
                <input type="number" min={1} value={warrantyDays} onChange={(e) => setWarrantyDays(Number(e.target.value) || 30)} className="input-field font-mono-num" />
              </div>
            ) : (
              <div>
                <label className="label-field">{t('Válida hasta (opcional)')}</label>
                <input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className="input-field font-mono-num" />
              </div>
            )}
          </div>
          </div>
          )}

          {docStep === 1 && (
          <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 space-y-2.5">
            <div className="font-semibold">{t('Ítems del documento')}</div>
            <div className="flex flex-wrap gap-2">
              <select value={pickProductId} onChange={(e) => setPickProductId(e.target.value)} className="flex-1 min-w-[200px] input-field py-1.5">
                <option value="">{t('Selecciona producto del inventario...')}</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} — {formatMoney(p.selling_price, opSettings)}</option>
                ))}
              </select>
              <input type="number" min={1} value={pickQty} onChange={(e) => setPickQty(Math.max(1, Number(e.target.value) || 1))} className="w-20 input-field py-1.5 font-mono-num" />
              <button type="button" onClick={addItemFromProduct} className="btn-secondary text-xs py-1.5 px-3">{t('+ Agregar')}</button>
            </div>
            {items.length > 0 && (
              <div className="space-y-1.5">
                {items.map((it, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60">
                    <span className="truncate font-medium">{it.quantity}× {it.name}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono-num font-bold">{formatMoney(it.quantity * it.unit_price, opSettings)}</span>
                      <button type="button" onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))} className="text-rose-500 cursor-pointer">×</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          )}

          {docStep === 2 && (
          <div className="space-y-3">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex items-center justify-between">
            <div>
              <div className="text-[10.5px] uppercase tracking-wider text-slate-500">{t('Resumen del documento')}</div>
              <div className="font-semibold text-slate-900 dark:text-white mt-0.5">
                {DOC_TYPE_LABELS[docType]} · {customerName || t('Cliente General')} ({items.length}  {t('ítem')}{items.length === 1 ? '' : 's'})
              </div>
            </div>
            <div className="font-mono-num font-bold text-sm text-sky-600 dark:text-sky-400">
              {formatMoney(items.reduce((acc, it) => acc + it.quantity * it.unit_price, 0), opSettings)}
            </div>
          </div>
          <div>
            <label className="label-field">{t('Notas / Diagnóstico / Detalle')}</label>
            <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="label-field">{t('Términos y condiciones del documento')}</label>
            <textarea rows={2} value={terms} onChange={(e) => setTerms(e.target.value)} className="input-field" />
          </div>
          </div>
          )}
        </form>
      </SideDrawer>

      {/* Drawer Personalizar Etapas Kanban */}
      <SideDrawer
        open={stagesOpen}
        onClose={() => setStagesOpen(false)}
        title={t('Personalizar Etapas del Pipeline Kanban')}
        subtitle={t('Adapta el flujo de estados a tu negocio (ej. Taller, Distribuidora, Ferretería)')}
        size="md"
        footer={
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setStagesOpen(false)} className="btn-secondary">{t('Cancelar')}</button>
            <button type="button" onClick={handleSaveStages} className="btn-primary">{t('Guardar Etapas')}</button>
          </div>
        }
      >
        <div className="space-y-2.5 text-xs">
          {editStages.map((st, idx) => (
            <div key={idx} className="flex items-center gap-2 p-2 rounded-xl border border-slate-200 dark:border-slate-700">
              <input
                type="color"
                value={st.color || '#0284C7'}
                onChange={(e) => {
                  const next = [...editStages];
                  next[idx] = { ...st, color: e.target.value };
                  setEditStages(next);
                }}
                className="w-7 h-7 rounded border-0 bg-transparent p-0 cursor-pointer"
              />
              <input
                value={st.label}
                onChange={(e) => {
                  const next = [...editStages];
                  next[idx] = { ...st, label: e.target.value };
                  setEditStages(next);
                }}
                className="flex-1 input-field py-1"
              />
              {editStages.length > 2 && (
                <button
                  type="button"
                  onClick={() => setEditStages((prev) => prev.filter((_, i) => i !== idx))}
                  className="p-1.5 text-rose-500 cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              setEditStages((prev) => [
                ...prev,
                { key: `STAGE_${prev.length + 1}`, label: 'Nueva Etapa', color: '#0EA5E9', notify_whatsapp: true },
              ])
            }
            className="btn-secondary text-xs w-full"
          >
            <Plus size={14} />  {t('Añadir etapa')} </button>
        </div>
      </SideDrawer>
    </div>
  );
}
