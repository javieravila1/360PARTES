import { useEffect, useState } from 'react';
import apiClient from '../api/client';
import { toast } from 'react-toastify';
import {
  Activity,
  Search,
  RefreshCw,
  LogIn,
  PlusCircle,
  Edit3,
  Trash2,
  ArrowRight,
  Clock,
  Globe,
  Store,
  User,
  X,
  RotateCcw,
  FileJson,
} from 'lucide-react';

interface AuditLogItem {
  id: string;
  created_at: string;
  action: string;
  entity: string;
  entity_id: string;
  user_id?: string | null;
  user_name: string;
  user_email?: string | null;
  user_global_role?: string | null;
  business_id?: string | null;
  business_name?: string | null;
  summary: string;
  method?: string | null;
  path?: string | null;
  ip_address?: string | null;
  user_agent?: string | null;
  before?: Record<string, any> | null;
  after?: Record<string, any> | null;
  changes: Record<string, { before: any; after: any }>;
}

interface Props {
  owners: { id: string; first_name: string; last_name: string; email: string }[];
  businesses: { id: string; name: string; owner_id?: string | null }[];
}

const ACTION_STYLES: Record<string, { label: string; cls: string }> = {
  LOGIN: { label: 'Inicio sesión', cls: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-400' },
  LOGOUT: { label: 'Cierre sesión', cls: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300' },
  CREATE: { label: 'Registro', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400' },
  UPDATE: { label: 'Modificación', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400' },
  ADJUST_STOCK: { label: '+ Stock', cls: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400' },
  DELETE: { label: 'Eliminación', cls: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400' },
  RETURN: { label: 'Devolución', cls: 'bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-400' },
  PAYMENT: { label: 'Abono', cls: 'bg-teal-100 text-teal-700 dark:bg-teal-950/60 dark:text-teal-400' },
  CHANGE_PASSWORD: { label: 'Clave', cls: 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-400' },
  CHANGE_EMAIL: { label: 'Correo', cls: 'bg-purple-100 text-purple-700 dark:bg-purple-950/60 dark:text-purple-400' },
  BACKUP: { label: 'Backup BD', cls: 'bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-400' },
};

const FIELD_LABELS: Record<string, string> = {
  name: 'Nombre',
  sku: 'SKU',
  barcode: 'Código de barras',
  cost_price: 'Precio de costo',
  selling_price: 'Precio de venta',
  wholesale_price: 'Precio mayorista',
  current_stock: 'Stock actual',
  min_stock: 'Stock mínimo',
  description: 'Descripción',
  location: 'Ubicación',
  category_id: 'Categoría ID',
  brand_id: 'Marca ID',
  total: 'Total',
  subtotal: 'Subtotal',
  payment_method: 'Método de pago',
  payment_status: 'Estado pago',
  notes: 'Notas',
  amount: 'Monto',
  category: 'Categoría',
  concept: 'Concepto',
  contact_name: 'Contacto',
  total_amount: 'Monto total',
  paid_amount: 'Pagado',
  balance: 'Saldo',
  status: 'Estado',
  is_active: 'Activo',
  email: 'Correo',
  first_name: 'Nombre',
  last_name: 'Apellido',
  phone: 'Teléfono',
  currency: 'Moneda',
  tenant_config: 'Configuración Tenant',
  batches_summary: 'Lotes',
  details: 'Detalle de productos',
};

const formatVal = (val: any): string => {
  if (val === null || val === undefined) return '—';
  if (typeof val === 'boolean') return val ? 'Sí' : 'No';
  if (typeof val === 'object') return JSON.stringify(val, null, 2);
  return String(val);
};

const formatDateTime = (iso?: string | null) => {
  if (!iso) return '—';
  // Backend guarda UTC naive en created_at: asegurar sufijo Z si no tiene zona
  const normalized = iso.endsWith('Z') || /[+-]\d{2}:\d{2}$/.test(iso) ? iso : `${iso}Z`;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('es-CO', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

export default function SuperAdminAuditTab({ owners, businesses }: Props) {
  const [items, setItems] = useState<AuditLogItem[]>([]);
  const [stats, setStats] = useState({ total_logs: 0, logins_today: 0, updates_today: 0, deletes_today: 0 });
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState<AuditLogItem | null>(null);

  // Filtros
  const [ownerId, setOwnerId] = useState('');
  const [businessId, setBusinessId] = useState('');
  const [action, setAction] = useState('');
  const [entity, setEntity] = useState('');
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(0);
  const pageSize = 40;

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('limit', String(pageSize));
      params.set('offset', String(page * pageSize));
      if (ownerId) params.set('owner_id', ownerId);
      if (businessId) params.set('business_id', businessId);
      if (action) params.set('action', action);
      if (entity) params.set('entity', entity);
      if (search.trim()) params.set('search', search.trim());
      if (startDate) params.set('start_date', startDate);
      if (endDate) params.set('end_date', endDate);

      const { data } = await apiClient.get(`/superadmin/audit-logs?${params.toString()}`);
      setItems(data.items || []);
      setTotal(data.total || 0);
      if (data.stats) setStats(data.stats);
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || 'Error al cargar auditoría');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [ownerId, businessId, action, entity, startDate, endDate, page]);

  const filteredBusinesses = ownerId ? businesses.filter((b) => b.owner_id === ownerId) : businesses;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const clearFilters = () => {
    setOwnerId('');
    setBusinessId('');
    setAction('');
    setEntity('');
    setSearch('');
    setStartDate('');
    setEndDate('');
    setPage(0);
  };

  return (
    <div className="space-y-4">
      {/* Estadísticas de auditoría */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
            <Activity size={20} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-400">Eventos filtrados</p>
            <p className="text-xl font-black">{stats.total_logs.toLocaleString('es-CO')}</p>
          </div>
        </div>
        <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
            <LogIn size={20} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-400">Logins hoy</p>
            <p className="text-xl font-black text-sky-600 dark:text-sky-400">{stats.logins_today}</p>
          </div>
        </div>
        <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
            <Edit3 size={20} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-400">Cambios hoy</p>
            <p className="text-xl font-black text-amber-600 dark:text-amber-400">{stats.updates_today}</p>
          </div>
        </div>
        <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
            <Trash2 size={20} />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-400">Eliminaciones hoy</p>
            <p className="text-xl font-black text-rose-600 dark:text-rose-400">{stats.deletes_today}</p>
          </div>
        </div>
      </div>

      {/* Filtros avanzados */}
      <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <select
            value={ownerId}
            onChange={(e) => {
              setOwnerId(e.target.value);
              setBusinessId('');
              setPage(0);
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/60 text-xs font-semibold outline-none"
          >
            <option value="">Todos los dueños</option>
            {owners.map((o) => (
              <option key={o.id} value={o.id}>
                {o.first_name} {o.last_name} ({o.email})
              </option>
            ))}
          </select>

          <select
            value={businessId}
            onChange={(e) => {
              setBusinessId(e.target.value);
              setPage(0);
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/60 text-xs font-semibold outline-none"
          >
            <option value="">Todos los negocios</option>
            {filteredBusinesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            value={action}
            onChange={(e) => {
              setAction(e.target.value);
              setPage(0);
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/60 text-xs font-semibold outline-none"
          >
            <option value="">Todas las acciones</option>
            <option value="LOGIN">Inicios de sesión (LOGIN)</option>
            <option value="CREATE">Creaciones (CREATE)</option>
            <option value="UPDATE">Modificaciones (UPDATE)</option>
            <option value="ADJUST_STOCK">Ajustes de stock (+ Stock)</option>
            <option value="DELETE">Eliminaciones (DELETE)</option>
            <option value="RETURN">Devoluciones (RETURN)</option>
            <option value="PAYMENT">Abonos a créditos (PAYMENT)</option>
            <option value="CHANGE_PASSWORD">Cambio de contraseña</option>
            <option value="BACKUP">Backups de BD</option>
          </select>

          <select
            value={entity}
            onChange={(e) => {
              setEntity(e.target.value);
              setPage(0);
            }}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/60 text-xs font-semibold outline-none"
          >
            <option value="">Todas las entidades</option>
            <option value="Auth">Sesión / Cuenta (Auth)</option>
            <option value="Product">Productos</option>
            <option value="Sale">Ventas</option>
            <option value="Expense">Gastos</option>
            <option value="Debt">Créditos / Deudas</option>
            <option value="Business">Negocios</option>
            <option value="Category">Categorías</option>
            <option value="Brand">Marcas</option>
            <option value="Customer">Clientes</option>
            <option value="Supplier">Proveedores</option>
            <option value="Staff">Encargados</option>
            <option value="Owner">Dueños / Permisos</option>
          </select>

          <div className="flex gap-1.5">
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(0);
              }}
              className="flex-1 px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/60 text-xs outline-none"
              title="Desde"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(0);
              }}
              className="flex-1 px-2 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/60 text-xs outline-none"
              title="Hasta"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setPage(0);
                  fetchLogs();
                }
              }}
              placeholder="Buscar texto en acción, producto, factura, IP o cambios (presiona Enter)..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900/60 text-xs outline-none focus:border-indigo-500"
            />
          </div>
          <button
            onClick={() => {
              setPage(0);
              fetchLogs();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--brand-primary)] hover:brightness-110 text-white text-xs font-bold cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Consultar
          </button>
          <button
            onClick={clearFilters}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 text-xs font-bold cursor-pointer"
          >
            <RotateCcw size={13} /> Limpiar
          </button>
        </div>
      </div>

      {/* Tabla de auditoría */}
      <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-14 text-center text-sm text-slate-400">Cargando registros de auditoría...</div>
        ) : items.length === 0 ? (
          <div className="p-14 text-center text-sm text-slate-400">
            No se encontraron eventos de auditoría con los filtros aplicados.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase text-slate-500 dark:text-slate-300">Fecha y Hora</th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase text-slate-500 dark:text-slate-300">Acción</th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase text-slate-500 dark:text-slate-300">Usuario</th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase text-slate-500 dark:text-slate-300">Negocio</th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase text-slate-500 dark:text-slate-300">Detalle / Cambios</th>
                  <th className="px-4 py-3 text-[11px] font-bold uppercase text-slate-500 dark:text-slate-300 text-right">
                    Antes / Después
                  </th>
                </tr>
              </thead>
              <tbody>
                {items.map((log) => {
                  const style = ACTION_STYLES[log.action] || {
                    label: log.action,
                    cls: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
                  };
                  const diffCount = Object.keys(log.changes || {}).length;
                  return (
                    <tr
                      key={log.id}
                      onClick={() => setSelectedLog(log)}
                      className="border-b border-slate-100 dark:border-slate-700/70 hover:bg-indigo-50/40 dark:hover:bg-slate-700/40 cursor-pointer transition"
                    >
                      <td className="px-4 py-3 text-xs font-mono text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {formatDateTime(log.created_at)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${style.cls}`}>
                          {style.label}
                        </span>
                        <span className="ml-1.5 text-[11px] font-semibold text-slate-400">{log.entity}</span>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p className="font-bold text-slate-800 dark:text-slate-100">{log.user_name}</p>
                        <p className="text-[11px] text-slate-400">{log.user_email || log.ip_address || '-'}</p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {log.business_name ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 font-semibold">
                            <Store size={11} className="text-indigo-500" />
                            {log.business_name}
                          </span>
                        ) : (
                          <span className="text-slate-400">Global</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700 dark:text-slate-200 max-w-md truncate">
                        {log.summary}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {diffCount > 0 ? (
                          <span className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-[11px] font-bold border border-amber-200/70 dark:border-amber-800/50">
                            {diffCount} cambio{diffCount === 1 ? '' : 's'} · Ver diff
                          </span>
                        ) : log.before || log.after ? (
                          <span className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-300 text-[11px] font-bold">
                            Ver registro
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">Ver detalle</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="px-4 py-3 bg-slate-50 dark:bg-slate-800/70 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Página {page + 1} de {totalPages} ({total} eventos)
            </span>
            <div className="flex gap-2">
              <button
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-bold disabled:opacity-40 cursor-pointer"
              >
                Anterior
              </button>
              <button
                disabled={page + 1 >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-bold disabled:opacity-40 cursor-pointer"
              >
                Siguiente
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL INSPECTOR DE AUDITORIA (ANTES VS DESPUES) */}
      {selectedLog && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      (ACTION_STYLES[selectedLog.action] || { cls: 'bg-slate-100 text-slate-700' }).cls
                    }`}
                  >
                    {(ACTION_STYLES[selectedLog.action] || { label: selectedLog.action }).label}
                  </span>
                  <span className="text-xs font-bold text-slate-400">
                    {selectedLog.entity} · ID: {selectedLog.entity_id}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{selectedLog.summary}</h3>
              </div>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-500"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Metadatos */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700">
                  <span className="text-slate-400 flex items-center gap-1 mb-1">
                    <User size={12} /> Usuario
                  </span>
                  <p className="font-bold">{selectedLog.user_name}</p>
                  <p className="text-slate-400 truncate">{selectedLog.user_email || '—'}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700">
                  <span className="text-slate-400 flex items-center gap-1 mb-1">
                    <Store size={12} /> Negocio
                  </span>
                  <p className="font-bold">{selectedLog.business_name || 'Global / Sin negocio'}</p>
                  <p className="text-slate-400 font-mono text-[11px]">{selectedLog.method} {selectedLog.path}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700">
                  <span className="text-slate-400 flex items-center gap-1 mb-1">
                    <Clock size={12} /> Fecha y Hora
                  </span>
                  <p className="font-bold font-mono">{formatDateTime(selectedLog.created_at)}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700">
                  <span className="text-slate-400 flex items-center gap-1 mb-1">
                    <Globe size={12} /> Origen (IP / Dispositivo)
                  </span>
                  <p className="font-bold font-mono">{selectedLog.ip_address || '—'}</p>
                  <p className="text-[10px] text-slate-400 truncate" title={selectedLog.user_agent || ''}>
                    {selectedLog.user_agent || '—'}
                  </p>
                </div>
              </div>

              {/* Tabla de Cambios Exactos (Diff Antes -> Después) */}
              {Object.keys(selectedLog.changes || {}).length > 0 && (
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
                    <ArrowRight size={14} className="text-amber-500" /> Campos modificados (Antes vs Después)
                  </h4>
                  <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                        <tr>
                          <th className="px-4 py-2.5 font-bold">Campo</th>
                          <th className="px-4 py-2.5 font-bold text-rose-600 dark:text-rose-400">Valor ANTES</th>
                          <th className="px-4 py-2.5 font-bold text-emerald-600 dark:text-emerald-400">Valor DESPUÉS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(selectedLog.changes).map(([field, diff]) => (
                          <tr key={field} className="border-b border-slate-100 dark:border-slate-700/70 last:border-0">
                            <td className="px-4 py-2.5 font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                              {FIELD_LABELS[field] || field}
                            </td>
                            <td className="px-4 py-2.5 bg-rose-50/60 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 font-mono whitespace-pre-wrap break-all">
                              {formatVal(diff.before)}
                            </td>
                            <td className="px-4 py-2.5 bg-emerald-50/60 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 font-mono whitespace-pre-wrap break-all">
                              {formatVal(diff.after)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Snapshots completos: Cómo se veía ANTES y cómo quedó DESPUÉS */}
              {(selectedLog.before || selectedLog.after) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedLog.before && (
                    <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/30 dark:bg-rose-950/20 overflow-hidden">
                      <div className="px-4 py-2.5 bg-rose-100/70 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                        <FileJson size={14} /> Cómo se veía el registro ANTES
                      </div>
                      <pre className="p-4 text-[11px] font-mono overflow-x-auto max-h-72 text-slate-700 dark:text-slate-200">
                        {JSON.stringify(selectedLog.before, null, 2)}
                      </pre>
                    </div>
                  )}

                  {selectedLog.after && (
                    <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/30 dark:bg-emerald-950/20 overflow-hidden">
                      <div className="px-4 py-2.5 bg-emerald-100/70 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                        <PlusCircle size={14} /> Cómo quedó el registro DESPUÉS
                      </div>
                      <pre className="p-4 text-[11px] font-mono overflow-x-auto max-h-72 text-slate-700 dark:text-slate-200">
                        {JSON.stringify(selectedLog.after, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-700 flex justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 text-white text-xs font-bold cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
