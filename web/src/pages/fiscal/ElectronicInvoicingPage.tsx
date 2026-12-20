import { useEffect, useState } from 'react';
import {
  FileText,
  ShieldCheck,
  Upload,
  RefreshCw,
  Download,
  Send,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Plus,
  Trash2,
  KeyRound,
  Building2,
  X,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../../api/client';
import { useAuthStore } from '../../store/authStore';
import { formatMoney } from '../../utils/formatting';

type TabKey = 'documents' | 'config' | 'resolutions';

interface ElectronicInvoicingPageProps {
  managedBusinessId?: string;
  managedBusinessName?: string;
  bulkBusinessIds?: string[];
  bulkBusinessNames?: string[];
  onClearBulk?: () => void;
  defaultTab?: TabKey;
  onConfigChanged?: () => void;
}

export default function ElectronicInvoicingPage({
  managedBusinessId,
  managedBusinessName,
  bulkBusinessIds,
  bulkBusinessNames,
  onClearBulk,
  defaultTab = 'documents',
  onConfigChanged,
}: ElectronicInvoicingPageProps = {}) {
  const settings = useAuthStore((s) => s.user?.tenant_config?.settings);
  const isSuperAdmin = Boolean(useAuthStore((s) => s.user?.is_superadmin));
  const canConfigure = isSuperAdmin;
  const isBulkMode = Boolean(canConfigure && bulkBusinessIds && bulkBusinessIds.length > 1);
  const [tab, setTab] = useState<TabKey>(canConfigure ? defaultTab : 'documents');
  const [config, setConfig] = useState<any>(null);
  const [resolutions, setResolutions] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [recentSales, setRecentSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [readiness, setReadiness] = useState<any>(null);
  const [testingConnection, setTestingConnection] = useState(false);

  const bizHeaders = managedBusinessId ? { 'X-Business-ID': managedBusinessId } : undefined;
  const reqOpts = bizHeaders ? { headers: bizHeaders } : undefined;

  // Credenciales sensibles (solo al escribir)
  const [secretsForm, setSecretsForm] = useState({
    software_pin: '',
    factus_client_id: '',
    factus_client_secret: '',
    factus_username: '',
    factus_password: '',
  });
  const [p12File, setP12File] = useState<File | null>(null);
  const [p12Dragging, setP12Dragging] = useState(false);
  const [p12Password, setP12Password] = useState('');

  // Form nueva resolución
  const [resForm, setResForm] = useState({
    doc_type: 'INVOICE',
    resolution_number: '18760000001',
    prefix: 'SETP',
    range_from: 990000000,
    range_to: 995000000,
    current_number: 990000000,
    technical_key: '',
    external_range_id: '',
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cRes, rRes, dRes, sRes, rdRes] = await Promise.all([
        apiClient.get('/fiscal/config', reqOpts).catch(() => ({ data: null })),
        apiClient.get('/fiscal/resolutions', reqOpts).catch(() => ({ data: [] })),
        apiClient.get('/fiscal/documents', reqOpts).catch(() => ({ data: [] })),
        apiClient.get('/sales/', reqOpts).catch(() => ({ data: [] })),
        apiClient.get('/fiscal/readiness', reqOpts).catch(() => ({ data: null })),
      ]);
      setConfig(cRes.data);
      setResolutions(rRes.data || []);
      setDocuments(dRes.data || []);
      setRecentSales((sRes.data || []).slice(0, 15));
      setReadiness(rdRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, [managedBusinessId]);

  const saveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config || !canConfigure) return;
    setSaving(true);
    try {
      const payload = {
        ...config,
        software_pin: secretsForm.software_pin || undefined,
        factus_client_id: secretsForm.factus_client_id || undefined,
        factus_client_secret: secretsForm.factus_client_secret || undefined,
        factus_username: secretsForm.factus_username || undefined,
        factus_password: secretsForm.factus_password || undefined,
      };
      if (isBulkMode && bulkBusinessIds) {
        const { data } = await apiClient.post('/superadmin/fiscal/bulk-config', {
          ...payload,
          business_ids: bulkBusinessIds,
        });
        toast.success(
          `Configuración fiscal aplicada a ${data.updated_count} sedes con cifrado Fernet.`,
        );
      } else {
        const { data } = await apiClient.put('/fiscal/config', payload, reqOpts);
        setConfig(data);
        toast.success('Configuración fiscal guardada con cifrado Fernet.');
      }
      setSecretsForm({
        software_pin: '',
        factus_client_id: '',
        factus_client_secret: '',
        factus_username: '',
        factus_password: '',
      });
      loadAll();
      onConfigChanged?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Error guardando configuración fiscal.');
    } finally {
      setSaving(false);
    }
  };

  const uploadCertificate = async () => {
    if (!canConfigure) return;
    if (!p12File || !p12Password) {
      toast.warning('Selecciona el archivo .p12/.pfx e ingresa su contraseña.');
      return;
    }
    const fd = new FormData();
    fd.append('file', p12File);
    fd.append('password', p12Password);
    try {
      if (isBulkMode && bulkBusinessIds) {
        fd.append('business_ids', bulkBusinessIds.join(','));
        const { data } = await apiClient.post('/superadmin/fiscal/bulk-certificate', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success(
          `Certificado ${data.certificate_filename} aplicado y cifrado en ${data.updated_count} sedes.`,
        );
      } else {
        const { data } = await apiClient.post('/fiscal/config/certificate', fd, {
          headers: { 'Content-Type': 'multipart/form-data', ...(bizHeaders || {}) },
        });
        toast.success(`Certificado ${data.certificate_filename} verificado y cifrado correctamente.`);
      }
      setP12File(null);
      setP12Password('');
      loadAll();
      onConfigChanged?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Error validando certificado .p12.');
    }
  };

  const testFiscalConnection = async () => {
    if (!canConfigure) return;
    setTestingConnection(true);
    try {
      const { data } = await apiClient.post('/fiscal/test-connection', {}, reqOpts);
      toast.success(data.message || 'Conexión fiscal verificada con éxito.');
      loadAll();
      onConfigChanged?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'No se pudo validar la conexión fiscal.');
    } finally {
      setTestingConnection(false);
    }
  };

  const syncFactusRanges = async () => {
    if (!canConfigure) return;
    try {
      if (isBulkMode && bulkBusinessIds) {
        const { data } = await apiClient.post('/superadmin/fiscal/bulk-sync-ranges', {
          business_ids: bulkBusinessIds,
        });
        toast.success(
          `Sincronizados ${data.ranges_per_business} rangos Factus en ${data.synced_businesses} sedes.`,
        );
      } else {
        const { data } = await apiClient.post('/fiscal/factus/sync-ranges', {}, reqOpts);
        toast.success(`Sincronizados ${data.synced_count} rangos de numeración desde Factus.`);
      }
      loadAll();
      onConfigChanged?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'No se pudieron sincronizar los rangos de Factus.');
    }
  };

  const createResolution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canConfigure) return;
    try {
      await apiClient.post(
        '/fiscal/resolutions',
        {
          ...resForm,
          external_range_id: resForm.external_range_id ? Number(resForm.external_range_id) : null,
          technical_key: resForm.technical_key || undefined,
        },
        reqOpts,
      );
      toast.success('Resolución fiscal creada.');
      loadAll();
      onConfigChanged?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Error creando resolución.');
    }
  };

  const emitSale = async (saleId: string) => {
    try {
      const { data } = await apiClient.post(`/fiscal/documents/emit-sale/${saleId}`, {}, reqOpts);
      toast.success(`Documento ${data.full_number} emitido (${data.status}).`);
      loadAll();
      onConfigChanged?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'No se pudo emitir la factura electrónica.');
    }
  };

  const emitCreditNote = async (saleId: string) => {
    try {
      const { data } = await apiClient.post(`/fiscal/documents/credit-note/${saleId}`, {}, reqOpts);
      toast.success(`Nota Crédito ${data.full_number} emitida (${data.status}).`);
      loadAll();
      onConfigChanged?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Error emitiendo Nota Crédito.');
    }
  };

  const retryDoc = async (docId: string) => {
    try {
      const { data } = await apiClient.post(`/fiscal/documents/${docId}/retry`, {}, reqOpts);
      toast.info(`Reintento procesado: ${data.full_number} (${data.status}).`);
      loadAll();
      onConfigChanged?.();
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || 'Error reintentando envío.');
    }
  };

  const downloadXml = async (docId: string, fullNumber: string) => {
    try {
      const resp = await apiClient.get(`/fiscal/documents/${docId}/xml`, {
        responseType: 'blob',
        ...(reqOpts || {}),
      });
      const url = URL.createObjectURL(resp.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${fullNumber}.xml`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('XML no disponible.');
    }
  };

  const downloadPdf = async (docId: string, fullNumber: string) => {
    try {
      const resp = await apiClient.get(`/fiscal/documents/${docId}/pdf`, {
        responseType: 'blob',
        ...(reqOpts || {}),
      });
      const url = URL.createObjectURL(resp.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${fullNumber}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('PDF no disponible.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-500" />
            {isBulkMode
              ? `Configuración Masiva DIAN / Factus (${bulkBusinessIds?.length} sedes)`
              : managedBusinessName
                ? `Configuración DIAN / Factus · ${managedBusinessName}`
                : 'Facturación Electrónica (DIAN Directo & Factus)'}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {canConfigure
              ? 'Parametrización centralizada de credenciales Factus API (OAuth2) o DIAN Directo (.p12), rangos de numeración y pruebas en vivo.'
              : 'Emite facturas electrónicas, notas crédito y descarga PDF/XML. La configuración técnica es administrada por 360PARTES.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {canConfigure && (
            <button
              type="button"
              disabled={testingConnection}
              onClick={testFiscalConnection}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              {testingConnection ? 'Probando...' : 'Probar conexión'}
            </button>
          )}
          <button
            type="button"
            onClick={loadAll}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Actualizar
          </button>
        </div>
      </div>

      {/* Banner de edición masiva cuando hay múltiples sedes marcadas en SuperAdmin */}
      {isBulkMode && bulkBusinessIds && (
        <div className="floating-container p-4 flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-sky-500 bg-sky-50/40 dark:bg-sky-950/20">
          <div className="space-y-1 min-w-0">
            <div className="text-xs font-bold text-sky-900 dark:text-sky-200">
              Modo masivo activo · Los cambios se aplicarán a {bulkBusinessIds.length} sedes a la vez
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 truncate max-w-2xl">
              {(bulkBusinessNames || []).slice(0, 6).join(', ')}
              {(bulkBusinessNames || []).length > 6
                ? ` y ${(bulkBusinessNames || []).length - 6} más`
                : ''}
            </div>
          </div>
          {onClearBulk && (
            <button
              type="button"
              onClick={onClearBulk}
              className="px-3 py-1.5 rounded-xl border border-sky-300 dark:border-sky-700 text-sky-700 dark:text-sky-300 text-[11px] font-semibold hover:bg-sky-100 dark:hover:bg-sky-900/40 cursor-pointer"
            >
              Volver a edición individual
            </button>
          )}
        </div>
      )}

      {/* Aviso de integración gestionada para dueños normales */}
      {!canConfigure && (
        <div className="floating-container p-4 flex flex-wrap items-center justify-between gap-3 border-l-4 border-l-emerald-500">
          <div className="space-y-0.5">
            <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Integración Fiscal Administrada por 360PARTES
            </div>
            <p className="text-[11.5px] text-slate-500 dark:text-slate-400">
              {readiness?.ready_for_emission
                ? `Conexión activa vía ${config?.provider_mode === 'FACTUS' ? 'Factus API' : 'DIAN Directo'} (${config?.environment}) · Emisor NIT ${config?.nit || '—'}${config?.dv ? `-${config.dv}` : ''}. Ya puedes emitir facturas con un clic.`
                : 'Tu conexión de facturación electrónica (Factus / DIAN) está pendiente de activación por el equipo administrador de 360PARTES. No necesitas configurar llaves técnicas.'}
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-bold ${
              readiness?.ready_for_emission
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                : 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
            }`}
          >
            {readiness?.ready_for_emission ? 'Activa y lista' : 'Pendiente de activación'}
          </span>
        </div>
      )}

      {/* Checklist de Alistamiento para Producción DIAN / Factus (completo para SuperAdmin) */}
      {canConfigure && readiness && (
        <div className="floating-container p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Alistamiento de Producción ({readiness.provider_mode} · {readiness.environment})</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    readiness.ready_for_emission
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                      : 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                  }`}
                >
                  {readiness.ready_for_emission ? 'Listo para emitir' : `${readiness.score_percent}% completado`}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Verifica cada requisito antes de pasar tu facturación electrónica a producción.
              </p>
            </div>
            <div className="w-36 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  readiness.ready_for_emission ? 'bg-emerald-500' : 'bg-sky-500'
                }`}
                style={{ width: `${readiness.score_percent}%` }}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {(readiness.checks || []).map((chk: any) => (
              <div
                key={chk.key}
                className="flex items-start gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06] text-[11px]"
              >
                {chk.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <div className="font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                    {chk.label}
                  </div>
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                    {chk.detail}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(canConfigure
          ? ([
              ['config', `Conexión DIAN / Factus (${config?.provider_mode || 'NONE'})`, ShieldCheck],
              ['resolutions', `Resoluciones y Rangos (${resolutions.length})`, Building2],
              ['documents', `Monitor de Documentos (${documents.length})`, FileText],
            ] as const)
          : ([
              ['documents', `Monitor de Documentos (${documents.length})`, FileText],
              ['resolutions', `Resoluciones Activas (${resolutions.length})`, Building2],
            ] as const)
        ).map(([k, label, Icon]) => (
          <button
            key={k}
            type="button"
            onClick={() => setTab(k)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
              tab === k
                ? 'bg-emerald-600 text-white shadow'
                : 'bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {/* TAB 1: MONITOR */}
      {tab === 'documents' && (
        <div className="space-y-4">
          {/* Emisión rápida desde ventas recientes */}
          <div className="floating-container p-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Emisión Rápida desde Ventas Recientes
            </h3>
            <div className="flex flex-wrap gap-2">
              {recentSales.slice(0, 6).map((s) => (
                <div
                  key={s.id}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/60 flex items-center gap-3 text-xs"
                >
                  <div>
                    <div className="font-mono font-bold">{s.invoice_number || s.id.slice(0, 8)}</div>
                    <div className="text-[11px] text-slate-500">{formatMoney(s.total, settings)}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => emitSale(s.id)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold flex items-center gap-1"
                  >
                    <Send className="w-3 h-3" /> Emitir FE
                  </button>
                </div>
              ))}
              {recentSales.length === 0 && (
                <p className="text-xs text-slate-500">Registra una venta en el POS para emitir su factura electrónica.</p>
              )}
            </div>
          </div>

          <div className="floating-container overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-xs text-slate-500">Cargando documentos...</div>
            ) : documents.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                Aún no se han emitido documentos electrónicos en esta sede.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 uppercase text-[10px]">
                    <tr>
                      <th className="px-4 py-3 text-left">Número / Tipo</th>
                      <th className="px-4 py-3 text-left">Modo</th>
                      <th className="px-4 py-3 text-left">CUFE / CUDE</th>
                      <th className="px-4 py-3 text-center">Estado</th>
                      <th className="px-4 py-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {documents.map((d) => (
                      <tr key={d.id}>
                        <td className="px-4 py-3">
                          <div className="font-mono font-bold text-slate-900 dark:text-white">{d.full_number}</div>
                          <div className="text-[11px] text-slate-500">{d.doc_type}</div>
                        </td>
                        <td className="px-4 py-3 font-medium">{d.provider_mode}</td>
                        <td className="px-4 py-3 font-mono text-[11px] text-slate-500 max-w-[220px] truncate" title={d.cufe || d.error_message || ''}>
                          {d.cufe || d.error_message || '—'}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              d.status === 'ACCEPTED'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                                : d.status === 'REJECTED'
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
                                : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                            }`}
                          >
                            {d.status === 'ACCEPTED' ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : d.status === 'REJECTED' ? (
                              <XCircle className="w-3 h-3" />
                            ) : (
                              <AlertTriangle className="w-3 h-3" />
                            )}
                            {d.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1.5">
                            {d.has_xml && (
                              <button
                                type="button"
                                onClick={() => downloadXml(d.id, d.full_number)}
                                className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1"
                              >
                                <Download className="w-3 h-3" /> XML
                              </button>
                            )}
                            {d.pdf_url ? (
                              <a
                                href={d.pdf_url}
                                target="_blank"
                                rel="noreferrer"
                                className="px-2 py-1 rounded-lg border border-sky-200 dark:border-sky-800 text-sky-600 flex items-center gap-1"
                              >
                                <Download className="w-3 h-3" /> PDF
                              </a>
                            ) : d.provider_mode === 'FACTUS' ? (
                              <button
                                type="button"
                                onClick={() => downloadPdf(d.id, d.full_number)}
                                className="px-2 py-1 rounded-lg border border-sky-200 dark:border-sky-800 text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-900/30 flex items-center gap-1 cursor-pointer"
                              >
                                <Download className="w-3 h-3" /> PDF
                              </button>
                            ) : null}
                            {d.sale_id && d.doc_type === 'INVOICE' && (
                              <button
                                type="button"
                                onClick={() => emitCreditNote(d.sale_id)}
                                className="px-2 py-1 rounded-lg border border-amber-300 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-900/30"
                              >
                                Nota Crédito
                              </button>
                            )}
                            {d.status !== 'ACCEPTED' && (
                              <button
                                type="button"
                                onClick={() => retryDoc(d.id)}
                                className="px-2 py-1 rounded-lg bg-sky-600 text-white hover:bg-sky-700"
                              >
                                Reintentar
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CONFIGURACIÓN DIAN DIRECTO Y FACTUS (EXCLUSIVO SUPERADMIN) */}
      {canConfigure && tab === 'config' && config && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 text-xs">
          <form onSubmit={saveConfig} className="lg:col-span-2 floating-container p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Motor de Facturación Electrónica
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-500 mb-1">Modo de Conexión</label>
                <select
                  value={config.provider_mode}
                  onChange={(e) => setConfig({ ...config, provider_mode: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
                >
                  <option value="NONE">Desactivado</option>
                  <option value="DIAN_DIRECT">Conexión Directa DIAN (UBL 2.1 + .p12)</option>
                  <option value="FACTUS">Factus API Colombia (OAuth2)</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Ambiente</label>
                <select
                  value={config.environment}
                  onChange={(e) => setConfig({ ...config, environment: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <option value="SANDBOX">Habilitación / Sandbox</option>
                  <option value="PRODUCTION">Producción Real</option>
                </select>
              </div>
              <div className="flex flex-col justify-end gap-1.5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(config.is_active)}
                    onChange={(e) => setConfig({ ...config, is_active: e.target.checked })}
                  />
                  Activo en esta sede
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(config.auto_emit_on_sale)}
                    onChange={(e) => setConfig({ ...config, auto_emit_on_sale: e.target.checked })}
                  />
                  Emitir automáticamente al vender
                </label>
              </div>
            </div>

            {/* Datos del contribuyente */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div>
                <label className="block text-slate-500 mb-1">NIT Emisor (sin DV)</label>
                <input
                  value={config.nit || ''}
                  onChange={(e) => setConfig({ ...config, nit: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Dígito Verificación (DV)</label>
                <input
                  value={config.dv || ''}
                  onChange={(e) => setConfig({ ...config, dv: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Municipio DANE</label>
                <input
                  value={config.municipality_dane_code || '11001'}
                  onChange={(e) => setConfig({ ...config, municipality_dane_code: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-slate-500 mb-1">Razón Social Legal</label>
                <input
                  value={config.business_legal_name || ''}
                  onChange={(e) => setConfig({ ...config, business_legal_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Correo Fiscal</label>
                <input
                  type="email"
                  value={config.fiscal_email || ''}
                  onChange={(e) => setConfig({ ...config, fiscal_email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
            </div>

            {/* Credenciales específicas DIAN Directo */}
            {config.provider_mode === 'DIAN_DIRECT' && (
              <div className="p-4 rounded-2xl bg-sky-50/50 dark:bg-sky-950/20 border border-sky-200/70 dark:border-sky-800/50 space-y-3">
                <h4 className="font-bold text-sky-800 dark:text-sky-300">
                  Credenciales Conexión Directa DIAN (Anexo Técnico 1.9)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-500 mb-1">Software ID (DIAN)</label>
                    <input
                      value={config.software_id || ''}
                      onChange={(e) => setConfig({ ...config, software_id: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">
                      Software PIN {config.has_software_pin && <span className="text-emerald-600">✓</span>}
                    </label>
                    <input
                      type="password"
                      value={secretsForm.software_pin}
                      onChange={(e) => setSecretsForm({ ...secretsForm, software_pin: e.target.value })}
                      placeholder="PIN de 5 dígitos"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">TestSetId (Habilitación)</label>
                    <input
                      value={config.test_set_id || ''}
                      onChange={(e) => setConfig({ ...config, test_set_id: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Credenciales específicas Factus API */}
            {config.provider_mode === 'FACTUS' && (
              <div className="p-4 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-800/50 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-emerald-800 dark:text-emerald-300">
                    Credenciales Factus API Colombia (OAuth2)
                  </h4>
                  <button
                    type="button"
                    onClick={syncFactusRanges}
                    className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 cursor-pointer"
                  >
                    {isBulkMode
                      ? `Sincronizar Rangos (${bulkBusinessIds?.length} sedes)`
                      : 'Sincronizar Rangos Factus'}
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 mb-1">
                      Client ID {config.has_factus_credentials && <span className="text-emerald-600">✓</span>}
                    </label>
                    <input
                      value={secretsForm.factus_client_id}
                      onChange={(e) => setSecretsForm({ ...secretsForm, factus_client_id: e.target.value })}
                      placeholder="Client ID OAuth2 Factus"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Client Secret</label>
                    <input
                      type="password"
                      value={secretsForm.factus_client_secret}
                      onChange={(e) => setSecretsForm({ ...secretsForm, factus_client_secret: e.target.value })}
                      placeholder="Client Secret Factus"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Usuario Factus (Email)</label>
                    <input
                      value={secretsForm.factus_username}
                      onChange={(e) => setSecretsForm({ ...secretsForm, factus_username: e.target.value })}
                      placeholder="sandbox@factus.com.co"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Contraseña Factus</label>
                    <input
                      type="password"
                      value={secretsForm.factus_password}
                      onChange={(e) => setSecretsForm({ ...secretsForm, factus_password: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow cursor-pointer"
            >
              {saving
                ? 'Guardando...'
                : isBulkMode
                  ? `Guardar Configuración Fiscal en ${bulkBusinessIds?.length} sedes`
                  : 'Guardar Configuración Fiscal'}
            </button>
          </form>

          {/* Tarjeta Certificado Digital .p12 (para DIAN Directo) */}
          <div className="floating-container p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-amber-500" /> Certificado Digital (.p12 / .pfx)
            </h3>
            <p className="text-slate-500 leading-relaxed">
              Requerido para firma XAdES-BES en <strong>Conexión Directa DIAN</strong>. Se valida criptográficamente y se almacena cifrado en reposo con Fernet.
            </p>
            {config.has_certificate_p12 && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-semibold">
                ✓ Certificado activo: {config.certificate_filename || 'certificado.p12'}
              </div>
            )}
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setP12Dragging(true);
              }}
              onDragLeave={() => setP12Dragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setP12Dragging(false);
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) setP12File(dropped);
              }}
              className={`group relative flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-4 py-5 text-center transition-all cursor-pointer ${
                p12Dragging
                  ? 'border-sky-400 bg-sky-500/10 scale-[1.01]'
                  : p12File
                    ? 'border-emerald-500/60 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.08]'
                    : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-white/[0.02] hover:border-sky-500/60 hover:bg-sky-500/[0.04]'
              }`}
            >
              <input
                type="file"
                accept=".p12,.pfx"
                onChange={(e) => setP12File(e.target.files?.[0] || null)}
                className="hidden"
              />
              {p12File ? (
                <div className="w-full flex items-center justify-between gap-2 text-left">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 dark:text-white truncate">
                        {p12File.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {(p12File.size / 1024).toFixed(1)} KB · Listo para verificar
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setP12File(null);
                    }}
                    title="Quitar archivo"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition shrink-0 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="w-10 h-10 rounded-xl bg-sky-500/12 text-sky-500 group-hover:bg-sky-500/20 flex items-center justify-center transition">
                    <Upload className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-100">
                      Seleccionar certificado <span className="text-sky-500">.p12 / .pfx</span>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Haz clic aquí o arrastra el archivo (máx. 2 MB)
                    </div>
                  </div>
                </>
              )}
            </label>
            <input
              type="password"
              value={p12Password}
              onChange={(e) => setP12Password(e.target.value)}
              placeholder="Contraseña del certificado .p12"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
            />
            <button
              type="button"
              onClick={uploadCertificate}
              className="w-full py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-4 h-4" />{' '}
              {isBulkMode
                ? `Subir .p12 a ${bulkBusinessIds?.length} sedes`
                : 'Subir y Verificar .p12'}
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: RESOLUCIONES */}
      {tab === 'resolutions' && (
        <div className={`grid grid-cols-1 ${canConfigure ? 'lg:grid-cols-2' : ''} gap-5 text-xs`}>
          {canConfigure && (
          <form onSubmit={createResolution} className="floating-container p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Nueva Resolución / Rango</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-500 mb-1">Tipo Documento</label>
                <select
                  value={resForm.doc_type}
                  onChange={(e) => setResForm({ ...resForm, doc_type: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <option value="INVOICE">Factura Electrónica</option>
                  <option value="CREDIT_NOTE">Nota Crédito</option>
                  <option value="DEBIT_NOTE">Nota Débito</option>
                  <option value="SUPPORT_DOC">Documento Soporte</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Prefijo</label>
                <input
                  required
                  value={resForm.prefix}
                  onChange={(e) => setResForm({ ...resForm, prefix: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">N° Resolución DIAN</label>
                <input
                  required
                  value={resForm.resolution_number}
                  onChange={(e) => setResForm({ ...resForm, resolution_number: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">ID Rango Factus (opcional)</label>
                <input
                  type="number"
                  value={resForm.external_range_id}
                  onChange={(e) => setResForm({ ...resForm, external_range_id: e.target.value })}
                  placeholder="Ej. 8"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Desde</label>
                <input
                  type="number"
                  value={resForm.range_from}
                  onChange={(e) => setResForm({ ...resForm, range_from: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Hasta</label>
                <input
                  type="number"
                  value={resForm.range_to}
                  onChange={(e) => setResForm({ ...resForm, range_to: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
            </div>
            <div>
              <label className="block text-slate-500 mb-1">Clave Técnica DIAN (para CUFE Directo)</label>
              <input
                type="password"
                value={resForm.technical_key}
                onChange={(e) => setResForm({ ...resForm, technical_key: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Guardar Resolución
            </button>
          </form>
          )}

          <div className="space-y-3">
            {resolutions.length === 0 && (
              <div className="floating-container p-6 text-center text-slate-500">
                Aún no hay resoluciones o rangos sincronizados para esta sede.
              </div>
            )}
            {resolutions.map((r) => (
              <div key={r.id} className="floating-container p-4 flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">
                    {r.doc_type} · Prefijo {r.prefix}
                    {r.external_range_id ? ` (Factus #${r.external_range_id})` : ''}
                  </div>
                  <div className="text-slate-500">
                    Resolución: {r.resolution_number} · Rango {r.range_from} – {r.range_to} (Actual: {r.current_number})
                  </div>
                </div>
                {canConfigure && (
                  <button
                    type="button"
                    onClick={async () => {
                      await apiClient.delete(`/fiscal/resolutions/${r.id}`, reqOpts);
                      loadAll();
                      onConfigChanged?.();
                    }}
                    className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
