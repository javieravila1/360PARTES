import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import apiClient from '../../api/client';
import { useBusinessStore } from '../../store/businessStore';
import { useAuthStore } from '../../store/authStore';
import { DEFAULT_RETURN_STAGES } from '../../utils/formatting';
import { ProcessStepper } from '../../components/ProcessStepper';
import { Search, Undo2, ChevronDown, ChevronUp, AlertTriangle, Calendar, CheckCircle2, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { ExcelActions } from '../../components/ExcelActions';
import { SideDrawer } from '../../components/SideDrawer';
import TablePagination from '../../components/TablePagination';
import { useTranslation } from 'react-i18next';

export default function Returns() {
  const { t } = useTranslation();
  const currentBusiness = useBusinessStore((state) => state.currentBusiness);
  const authUser = useAuthStore((s) => s.user);
  const returnMaxDaysNoPin = Number(
    authUser?.tenant_config?.settings?.inventory_rules?.approval_rules?.return_max_days_without_pin || 0
  );
  const returnStages =
    authUser?.tenant_config?.settings?.workspace_customization?.process_workflows?.return_stages?.length
      ? authUser.tenant_config.settings.workspace_customization.process_workflows.return_stages
      : DEFAULT_RETURN_STAGES;
  const [returnPin, setReturnPin] = useState('');
  const [returnStageIdx, setReturnStageIdx] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();
  const [sales, setSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedSale, setExpandedSale] = useState<string | null>(null);
  const [returnQuantities, setReturnQuantities] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState('');
  const [searchTerm, setSearchTerm] = useState<string>(() => searchParams.get('q') || '');
  const [currentPage, setCurrentPage] = useState<number>(() => {
    const p = parseInt(searchParams.get('page') || '1', 10);
    return Number.isFinite(p) && p > 0 ? p : 1;
  });
  const itemsPerPage = 10;

  // Filtro de rango de fechas (Desde - Hasta)
  const [startDate, setStartDate] = useState<string>(() => searchParams.get('from') || '');
  const [endDate, setEndDate] = useState<string>(() => searchParams.get('to') || '');

  useEffect(() => {
    const next = new URLSearchParams();
    if (searchTerm.trim()) next.set('q', searchTerm.trim());
    if (startDate) next.set('from', startDate);
    if (endDate) next.set('to', endDate);
    if (currentPage > 1) next.set('page', String(currentPage));
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
  }, [searchTerm, startDate, endDate, currentPage, searchParams, setSearchParams]);

  // Modal de confirmación de devolución
  const [saleToReturn, setSaleToReturn] = useState<any | null>(null);
  const [confirmItems, setConfirmItems] = useState<{ id: string; name: string; quantity: number; unit_price: number }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const fetchSales = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/sales/');
      // Sort to show recent first
      setSales(data.sort((a: any, b: any) => new Date(b.sale_date || b.created_at).getTime() - new Date(a.sale_date || a.created_at).getTime()));
    } catch (e) {
      toast.error(t('Error al cargar ventas'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentBusiness) fetchSales();
  }, [currentBusiness]);

  const onInitiateReturn = (sale: any) => {
    const items = sale.details
      .filter((d: any) => (returnQuantities[d.id] || 0) > 0)
      .map((d: any) => ({
        id: d.id,
        name: d.product_name,
        quantity: returnQuantities[d.id],
        unit_price: d.unit_price
      }));

    if (items.length === 0) {
      toast.warning(t('Ingresa al menos 1 cantidad a devolver'));
      return;
    }

    setConfirmItems(items);
    setSaleToReturn(sale);
  };

  const saleDaysElapsed = saleToReturn
    ? Math.floor(
        (Date.now() - new Date(saleToReturn.sale_date || saleToReturn.created_at || Date.now()).getTime()) /
          86400000
      )
    : 0;
  const requiresReturnPin = returnMaxDaysNoPin > 0 && saleDaysElapsed > returnMaxDaysNoPin;

  const executeReturn = async () => {
    if (!saleToReturn || confirmItems.length === 0) return;

    setIsSubmitting(true);
    try {
      if (requiresReturnPin) {
        if (!returnPin.trim()) {
          toast.warning(t('Esta venta tiene {{v0}} días (límite sin PIN: {{v1}} días). Ingresa el PIN del supervisor.', { v0: saleDaysElapsed, v1: returnMaxDaysNoPin }));
          setIsSubmitting(false);
          return;
        }
        await apiClient.post('/settings/verify-approval-pin', { pin: returnPin.trim() });
      }
      await apiClient.post(`/sales/${saleToReturn.id}/return`, {
        items: confirmItems.map(item => ({ sale_detail_id: item.id, quantity: item.quantity })),
        notes: notes
      });
      toast.success(t('Devolución procesada con éxito'));
      setSaleToReturn(null);
      setConfirmItems([]);
      setExpandedSale(null);
      setReturnQuantities({});
      setNotes('');
      setReturnPin('');
      fetchSales();
    } catch (e: any) {
      toast.error(e.response?.data?.detail || t('Error al procesar devolución'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const parseLocal = (dateStr: string) => {
    if (!dateStr) return new Date();
    if (dateStr.length === 10) return new Date(dateStr + 'T00:00:00');
    return new Date(dateStr);
  };

  const filteredSales = sales.filter(sale => {
    const invoiceId = sale.invoice_number || sale.id.substring(0, 8).toUpperCase();
    const matchesSearch = invoiceId.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;

    if (startDate || endDate) {
      const saleDateObj = parseLocal(sale.sale_date || sale.created_at);
      if (startDate) {
        const start = new Date(startDate + 'T00:00:00');
        if (saleDateObj < start) return false;
      }
      if (endDate) {
        const end = new Date(endDate + 'T23:59:59');
        if (saleDateObj > end) return false;
      }
    }

    return true;
  });

  const totalPages = Math.ceil(filteredSales.length / itemsPerPage);
  const paginatedSales = filteredSales.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">{t('Devoluciones')}</h1>
          <p className="text-slate-500 mt-2">{t('Selecciona la venta y los repuestos a devolver al inventario')}</p>
        </div>
        <div className="flex gap-2 items-center">
          <ExcelActions data={sales} filename="Devoluciones" />
          <div className="bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 p-3 rounded-xl border border-orange-200 dark:border-orange-800/50 flex items-center gap-3 shadow-sm">
              <Undo2 size={24} />
              <div className="text-sm font-medium">{t('Reversa ventas y restaura stock')}</div>
          </div>
        </div>
      </div>

      <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700/50 overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-700/50 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder={t('Buscar por ID de venta o factura...')} 
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-sm transition-shadow dark:text-white"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Selector de Rango de Fechas (Desde - Hasta) idéntico al Dashboard */}
            <div className="flex items-center gap-1.5 bg-white/90 dark:bg-slate-800/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-700/50 p-1.5 px-3 rounded-2xl shadow-sm">
              <Calendar size={15} className="text-indigo-500 mr-1 flex-shrink-0" />
              
              <div className="flex items-center gap-1">
                <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{t('Desde')}</span>
                <input
                  id="returns-start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="bg-transparent border-none outline-none text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer focus:ring-0 p-1 dark:[color-scheme:dark]"
                />
              </div>

              <span className="text-slate-300 dark:text-slate-600 font-bold px-0.5">-</span>

              <div className="flex items-center gap-1">
                <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{t('Hasta')}</span>
                <input
                  id="returns-end-date"
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="bg-transparent border-none outline-none text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer focus:ring-0 p-1 dark:[color-scheme:dark]"
                />
              </div>

              {(startDate || endDate) && (
                <button
                  id="returns-date-clear"
                  onClick={() => { setStartDate(''); setEndDate(''); }}
                  title={t('Limpiar rango de fechas')}
                  className="ml-1 p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="px-2.5 py-1.5 text-xs text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950/30 rounded-lg font-bold transition"
              >
                 {t('Limpiar búsqueda')} </button>
            )}
          </div>
        </div>
        {loading ? (
          <div className="p-8 text-center text-slate-500">{t('Cargando ventas...')}</div>
        ) : filteredSales.length === 0 ? (
          <div className="p-12 text-center text-slate-400">{t('No hay ventas que coincidan con la búsqueda')}</div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {paginatedSales.map((sale) => (
              <div key={sale.id} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors">
                <div 
                  className="flex justify-between items-center cursor-pointer"
                  onClick={() => setExpandedSale(expandedSale === sale.id ? null : sale.id)}
                >
                  <div>
                    <div className="font-bold text-slate-800 dark:text-slate-200 text-lg">
                       {t('Venta #')}{sale.invoice_number || sale.id.substring(0, 8).toUpperCase()}
                    </div>
                    <div className="text-sm text-slate-500 mt-1">
                      {new Date(sale.sale_date || sale.created_at).toLocaleString()} • <span className={`font-semibold ${sale.payment_status === 'REFUNDED' ? 'text-red-500' : 'text-indigo-500'}`}>{sale.payment_status === 'REFUNDED' ? t('REEMBOLSADA') : sale.payment_method}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="font-mono-num font-bold text-lg sm:text-xl">${sale.total.toLocaleString()}</div>
                    <button
                      type="button"
                      aria-label={expandedSale === sale.id ? t('Contraer venta') : t('Ver productos de la venta')}
                      className="liquid-glass-pill w-9 h-9 flex items-center justify-center text-slate-500 dark:text-slate-300 transition-transform duration-200"
                    >
                      {expandedSale === sale.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                  </div>
                </div>

                {expandedSale === sale.id && (
                  <div className="mt-6 p-5 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700">
                    <h4 className="font-bold mb-4 text-sm text-slate-600 dark:text-slate-400 uppercase tracking-wider">{t('Productos de la factura')}</h4>
                    <div className="space-y-3">
                      {sale.details.map((item: any, i: number) => (
                        <div key={item.id || i} className="flex items-center justify-between bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                          <div className="flex-1">
                            <p className="font-semibold text-slate-800 dark:text-slate-200">{item.product_name}</p>
                            <p className="text-sm text-slate-500">{t('Comprados: {{v0}} | Precio c/u: ${{v1}}', { v0: item.quantity, v1: item.unit_price })}</p>
                          </div>
                          
                          {item.quantity > 0 ? (
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-medium text-slate-500">{t('Cant. a devolver:')}</span>
                              <input 
                                type="number" 
                                min="0" 
                                max={item.quantity}
                                value={returnQuantities[item.id] || ''}
                                onChange={(e) => setReturnQuantities({...returnQuantities, [item.id]: Number(e.target.value)})}
                                className="w-20 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-orange-500 outline-none"
                                placeholder="0"
                              />
                            </div>
                          ) : (
                            <span className="text-red-500 font-bold text-sm bg-red-100 dark:bg-red-900/30 px-3 py-1 rounded-full">{t('Devuelto')}</span>
                          )}
                        </div>
                      ))}
                    </div>

                    {sale.details.some((d: any) => d.quantity > 0) && (
                      <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700">
                        <label className="label-field">{t('Motivo de Devolución (Opcional)')}</label>
                        <input
                          type="text"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="input-field py-2.5 mb-4"
                          placeholder={t('Ej: Producto dañado, cliente cambió de opinión...')}
                        />
                        <button
                          type="button"
                          onClick={() => onInitiateReturn(sale)}
                          className="btn-warning w-full py-3"
                        >
                          <Undo2 size={18} />
                           {t('Procesar Devolución Seleccionada')} </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <TablePagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredSales.length}
          itemsPerPage={itemsPerPage}
          onPageChange={(p) => {
            setCurrentPage(p);
            setExpandedSale(null);
          }}
        />
      </div>

      {/* Drawer Confirmación de Devolución */}
      <SideDrawer
        open={!!(saleToReturn && confirmItems.length > 0)}
        onClose={() => { if (!isSubmitting) { setSaleToReturn(null); setConfirmItems([]); } }}
        title={t('Confirmar Devolución')}
        subtitle={t('Esta acción restaurará el stock de los artículos seleccionados')}
        size="md"
        footer={
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => { setSaleToReturn(null); setConfirmItems([]); }}
              disabled={isSubmitting}
              className="btn-secondary disabled:opacity-50"
            >
               {t('Cancelar')} </button>
            <button
              type="button"
              onClick={executeReturn}
              disabled={isSubmitting}
              className="btn-warning text-sm px-5 py-2"
            >
              {isSubmitting ? t('Procesando...') : <><CheckCircle2 size={16} />  {t('Confirmar Devolución')}</>}
            </button>
          </div>
        }
      >
        {saleToReturn && confirmItems.length > 0 && (
          <div className="space-y-4">
            <ProcessStepper
              compact
              currentStep={returnStageIdx}
              onStepClick={(idx) => setReturnStageIdx(idx)}
              steps={returnStages.map((s) => ({ id: s.key, title: s.label }))}
            />
            {requiresReturnPin && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-2">
                <div className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                  {t('Aprobación requerida: han pasado {{v0}} días desde la venta (máx. sin PIN: {{v1}} días)', { v0: saleDaysElapsed, v1: returnMaxDaysNoPin })}</div>
                <input
                  type="password"
                  inputMode="numeric"
                  value={returnPin}
                  onChange={(e) => setReturnPin(e.target.value)}
                  placeholder={t('Ingresa el PIN del supervisor / dueño')}
                  className="input-field font-mono-num text-xs"
                />
              </div>
            )}
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25">
              <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                 {t('Se reembolsarán los productos indicados y sus unidades reingresarán automáticamente al inventario.')} </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 space-y-2 text-sm">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
                <span className="text-slate-500">{t('Factura / Venta')}</span>
                <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
                  #{saleToReturn.invoice_number || saleToReturn.id.substring(0, 8).toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t('Total a Reembolsar')}</span>
                <span className="font-mono-num font-bold text-rose-500 text-lg">
                  ${confirmItems.reduce((acc, item) => acc + (item.quantity * item.unit_price), 0).toLocaleString()}
                </span>
              </div>
              {notes && (
                <div className="flex justify-between pt-1">
                  <span className="text-slate-500">{t('Motivo')}</span>
                  <span className="font-medium text-slate-700 dark:text-slate-300 italic max-w-[220px] truncate">{notes}</span>
                </div>
              )}
            </div>

            <div>
              <p className="text-[11px] font-mono-num uppercase tracking-wider text-slate-500 mb-2">
                {t('Repuestos a devolver ({{v0}} unidades)', { v0: confirmItems.reduce((a, b) => a + b.quantity, 0) })}</p>
              <div className="space-y-2">
                {confirmItems.map((item) => (
                  <div key={item.id} className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-800 px-3 py-2.5 rounded-lg text-xs">
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="font-semibold text-slate-800 dark:text-white truncate">{item.name}</p>
                      <p className="text-slate-500 font-mono-num">{t('{{v0}} un. × ${{v1}}', { v0: item.quantity, v1: Number(item.unit_price).toLocaleString() })}</p>
                    </div>
                    <span className="font-mono-num font-semibold text-rose-500">${(item.quantity * item.unit_price).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </SideDrawer>
    </div>
  );
}
