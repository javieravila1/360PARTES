
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import apiClient from '../../api/client';
import { PackagePlus, Receipt, AlertCircle, CheckCircle2, DollarSign, Calendar, List, Pencil, Trash2, AlertTriangle } from 'lucide-react';
import { toast } from 'react-toastify';
import { useBusinessStore } from '../../store/businessStore';
import { useAuthStore } from '../../store/authStore';
import { DEFAULT_PURCHASE_STAGES } from '../../utils/formatting';
import { ExcelActions } from '../../components/ExcelActions';
import { SideDrawer } from '../../components/SideDrawer';
import { ProcessStepper } from '../../components/ProcessStepper';
import { SearchableSelect } from '../../components/SearchableSelect';
import TablePagination from '../../components/TablePagination';
import { useTranslation } from 'react-i18next';

const EXPENSE_CATEGORY_OPTIONS = [
  { value: 'SERVICIOS', label: 'Servicios (Luz, Agua, Internet)' },
  { value: 'NOMINA', label: 'Nómina / Empleados' },
  { value: 'ARRIENDO', label: 'Arriendo' },
  { value: 'OTROS', label: 'Otros Gastos' },
];

export default function Purchases() {
  const { t } = useTranslation();
  const { currentBusiness } = useBusinessStore();
  const authUser = useAuthStore((s) => s.user);
  const approvalRules = authUser?.tenant_config?.settings?.inventory_rules?.approval_rules;
  const purchaseStages =
    authUser?.tenant_config?.settings?.workspace_customization?.process_workflows?.purchase_stages?.length
      ? authUser.tenant_config.settings.workspace_customization.process_workflows.purchase_stages
      : DEFAULT_PURCHASE_STAGES;
  const [purchaseStageIdx, setPurchaseStageIdx] = useState(0);
  const [approvalPin, setApprovalPin] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<string>(() => (searchParams.get('tab') || 'GASTOS').toUpperCase());

  // --- ESTADOS GASTOS ---
  const [expenses, setExpenses] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(() => {
    const p = parseInt(searchParams.get('page') || '1', 10);
    return Number.isFinite(p) && p > 0 ? p : 1;
  });

  useEffect(() => {
    const next = new URLSearchParams();
    if (activeTab && activeTab !== 'GASTOS') next.set('tab', activeTab.toLowerCase());
    if (currentPage > 1) next.set('page', String(currentPage));
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
  }, [activeTab, currentPage, searchParams, setSearchParams]);
  const itemsPerPage = 10;
  
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = expenses.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(expenses.length / itemsPerPage);

  const [expenseForm, setExpenseForm] = useState({
    category: 'OTROS',
    description: '',
    amount: '',
    expense_date: new Date().toISOString().split('T')[0],
    payment_method: 'TRANSFER'
  });

  const [showConfirmExpenseModal, setShowConfirmExpenseModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<any | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<any | null>(null);

  // --- ESTADOS COMPRAS (DEUDAS A PROVEEDORES) ---
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [debts, setDebts] = useState<any[]>([]);

  const [debtForm, setDebtForm] = useState({
    supplier_id: '',
    concept: '',
    total_amount: '',
    credit_date: new Date().toISOString().split('T')[0],
    due_date: '',
    notes: ''
  });

  const [editingDebt, setEditingDebt] = useState<any | null>(null);
  const [deletingDebt, setDeletingDebt] = useState<any | null>(null);

  const [paymentModal, setPaymentModal] = useState<{ isOpen: boolean, debt: any, amount: string, date: string }>({
    isOpen: false, debt: null, amount: '', date: new Date().toISOString().split('T')[0]
  });

  const [detailsModal, setDetailsModal] = useState<{ isOpen: boolean, debt: any }>({
    isOpen: false, debt: null
  });

  const fetchData = async () => {
    try {
      const [expRes, supRes, debtsRes] = await Promise.all([
        apiClient.get('/cash/expenses'),
        apiClient.get('/contacts/suppliers'),
        apiClient.get('/debts/?debt_type=PAYABLE')
      ]);
      setExpenses(expRes.data);
      setSuppliers(supRes.data);
      setDebts(debtsRes.data);
    } catch (error: any) {
      if (error?.code === 'ERR_CANCELED' || error?.response?.status === 401) return;
      toast.error(t('Error al cargar datos'));
    }
  };

  useEffect(() => {
    if (currentBusiness) {
      fetchData();
    }
  }, [currentBusiness]);

  const onExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(expenseForm.amount);
    if (!amount || amount <= 0) return toast.warning(t('Ingrese un monto válido'));
    if (!expenseForm.description.trim()) return toast.warning(t('Ingrese una descripción'));
    setShowConfirmExpenseModal(true);
  };

  const executeCreateExpense = async () => {
    try {
      const amountNum = Number(expenseForm.amount);
      const pinThreshold = Number(approvalRules?.expense_pin_threshold || 0);
      if (pinThreshold > 0 && amountNum >= pinThreshold) {
        if (!approvalPin.trim()) {
          toast.warning(t('Este gasto supera ${{v0}}. Ingresa el PIN del supervisor.', { v0: pinThreshold.toLocaleString('es-CO') }));
          return;
        }
        try {
          await apiClient.post('/settings/verify-approval-pin', { pin: approvalPin.trim() });
        } catch (err: any) {
          toast.error(err?.response?.data?.detail || t('PIN de supervisor inválido.'));
          return;
        }
      }
      const payload = {
        ...expenseForm,
        amount: amountNum
      };
      await apiClient.post('/cash/expenses', payload);
      toast.success(t('Gasto registrado exitosamente'));
      setExpenseForm({ ...expenseForm, description: '', amount: '' });
      setApprovalPin('');
      setShowConfirmExpenseModal(false);
      fetchData();
    } catch (error) {
      toast.error(t('Error al registrar gasto'));
    }
  };

  const handleUpdateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExpense) return;
    const amount = Number(editingExpense.amount);
    if (!amount || amount <= 0) return toast.warning(t('Ingrese un monto válido'));
    try {
      await apiClient.put(`/cash/expenses/${editingExpense.id}`, {
        category: editingExpense.category,
        description: editingExpense.description,
        amount: amount,
        expense_date: editingExpense.expense_date,
        payment_method: editingExpense.payment_method,
        notes: editingExpense.notes
      });
      toast.success(t('Gasto actualizado exitosamente'));
      setEditingExpense(null);
      fetchData();
    } catch (error) {
      toast.error(t('Error al actualizar gasto'));
    }
  };

  const handleDeleteExpense = async () => {
    if (!deletingExpense) return;
    try {
      await apiClient.delete(`/cash/expenses/${deletingExpense.id}`);
      toast.success(t('Gasto eliminado exitosamente'));
      setDeletingExpense(null);
      fetchData();
    } catch (error) {
      toast.error(t('Error al eliminar gasto'));
    }
  };

  const handleUpdateDebt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDebt) return;
    const amount = Number(editingDebt.total_amount);
    if (!amount || amount <= 0) return toast.warning(t('Ingrese un monto válido'));
    try {
      await apiClient.put(`/debts/${editingDebt.id}`, {
        concept: editingDebt.concept,
        contact_name: editingDebt.contact_name,
        total_amount: amount,
        credit_date: editingDebt.credit_date || null,
        due_date: editingDebt.due_date || null,
        notes: editingDebt.notes || null
      });
      toast.success(t('Crédito actualizado exitosamente'));
      setEditingDebt(null);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || t('Error al actualizar el crédito'));
    }
  };

  const handleDeleteDebt = async () => {
    if (!deletingDebt) return;
    try {
      await apiClient.delete(`/debts/${deletingDebt.id}`);
      toast.success(t('Registro de crédito eliminado exitosamente'));
      setDeletingDebt(null);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || t('Error al eliminar el crédito'));
    }
  };

  const handleCreateDebt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!debtForm.supplier_id) return toast.warning(t('Seleccione un proveedor'));
    try {
      const supplier = suppliers.find(s => s.id === debtForm.supplier_id);
      const payload = {
        debt_type: 'PAYABLE',
        concept: debtForm.concept.trim() || t('Compra de mercancía'),
        contact_name: supplier?.company_name || 'Proveedor',
        total_amount: Number(debtForm.total_amount),
        credit_date: debtForm.credit_date || null,
        due_date: debtForm.due_date || null,
        notes: debtForm.notes
      };
      if (payload.total_amount <= 0) return toast.warning(t('Ingrese un monto válido'));
      await apiClient.post('/debts/', payload);
      toast.success(t('Crédito registrado exitosamente'));
      setDebtForm({ ...debtForm, total_amount: '', due_date: '', notes: '' });
      fetchData();
    } catch (error) {
      toast.error(t('Error al registrar la deuda'));
    }
  };

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        amount: Number(paymentModal.amount),
        payment_date: paymentModal.date
      };
      if (payload.amount <= 0) return toast.warning(t('Ingrese un monto válido'));
      await apiClient.post(`/debts/${paymentModal.debt.id}/payments`, payload);
      toast.success(t('Abono registrado'));
      setPaymentModal({ isOpen: false, debt: null, amount: '', date: new Date().toISOString().split('T')[0] });
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.detail || t('Error al registrar el abono'));
    }
  };

  const pendingDebts = debts.filter(d => d.status !== 'PAID');
  const finishedDebts = debts.filter(d => d.status === 'PAID');

  return (
    <div className="flex flex-col h-full gap-5">
      <div className="flex flex-wrap justify-between items-center gap-3 pb-4 border-b border-slate-200/80 dark:border-slate-800">
        <div className="inline-flex p-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/70">
          <button
            onClick={() => setActiveTab('GASTOS')}
            className={`px-4 py-2 rounded-md text-xs sm:text-sm font-medium flex items-center gap-2 transition ${
              activeTab === 'GASTOS' ? 'text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
            style={activeTab === 'GASTOS' ? { backgroundColor: 'var(--brand-primary)' } : undefined}
          >
            <Receipt size={16} />  {t('Gastos Generales')} </button>
          <button
            onClick={() => setActiveTab('COMPRAS')}
            className={`px-4 py-2 rounded-md text-xs sm:text-sm font-medium flex items-center gap-2 transition ${
              activeTab === 'COMPRAS' ? 'text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
            style={activeTab === 'COMPRAS' ? { backgroundColor: 'var(--brand-primary)' } : undefined}
          >
            <PackagePlus size={16} />  {t('Gastos a Proveedores')} </button>
        </div>
        <ExcelActions data={activeTab === 'GASTOS' ? expenses : debts} filename={activeTab === 'GASTOS' ? 'Gastos' : 'Proveedores'} />
      </div>

      {activeTab === 'GASTOS' && (
        <div className="flex flex-col lg:flex-row gap-5">
          <div className="lg:w-1/3 floating-card p-5 space-y-4">
            <h2 className="text-base font-semibold">{t('Registrar Gasto')}</h2>
            <ProcessStepper
              compact
              currentStep={
                !expenseForm.amount
                  ? 0
                  : !expenseForm.description.trim()
                  ? 1
                  : 2
              }
              steps={[
                { id: 'amount', title: t('Fecha y Monto') },
                { id: 'detail', title: t('Categoría') },
                { id: 'confirm', title: t('Guardar') },
              ]}
            />
            <form onSubmit={onExpenseSubmit} className="space-y-3.5">
              <div>
                <label className="label-field">{t('Fecha')}</label>
                <input type="date" value={expenseForm.expense_date} onChange={e => setExpenseForm({ ...expenseForm, expense_date: e.target.value })} className="input-field font-mono-num" required />
              </div>
              <div>
                <label className="label-field">{t('Monto')}</label>
                <input
                  type="number"
                  step="any"
                  value={expenseForm.amount}
                  onChange={e => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                  className="input-field font-mono-num [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  placeholder={t('Ej. 150000')}
                  required
                />
              </div>
              <div>
                <label className="label-field">{t('Categoría')}</label>
                <SearchableSelect
                  value={expenseForm.category}
                  onChange={v => setExpenseForm({ ...expenseForm, category: v })}
                  options={EXPENSE_CATEGORY_OPTIONS}
                  allowClear={false}
                  searchPlaceholder="Buscar categoría..."
                />
              </div>
              <div>
                <label className="label-field">{t('Descripción')}</label>
                <input type="text" value={expenseForm.description} onChange={e => setExpenseForm({ ...expenseForm, description: e.target.value })} className="input-field" required />
              </div>
              <button type="submit" className="btn-primary w-full py-3 mt-4">{t('Guardar Gasto')}</button>
            </form>
          </div>

          <div className="flex-1 table-container overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/[0.07] flex items-center justify-between bg-slate-50/50 dark:bg-white/[0.015]">
              <h2 className="text-base font-semibold text-slate-800 dark:text-white">{t('Historial de Gastos')}</h2>
              <span className="text-xs font-mono-num text-slate-500 dark:text-slate-400">{t('{{v0}} registros', { v0: expenses.length })}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr>
                    <th className="px-5 py-3.5">{t('Fecha')}</th>
                    <th className="px-5 py-3.5">{t('Categoría')}</th>
                    <th className="px-5 py-3.5">{t('Descripción')}</th>
                    <th className="px-5 py-3.5 text-right">{t('Monto')}</th>
                    <th className="px-5 py-3.5 text-center">{t('Acciones')}</th>
                  </tr>
                </thead>
                <tbody>
                  {currentItems.map(exp => (
                    <tr key={exp.id}>
                      <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300 font-mono-num text-xs">{exp.expense_date}</td>
                      <td className="px-5 py-3.5">
                        <span className="erp-badge bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-white/[0.10]">
                          {exp.category}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700 dark:text-slate-200 text-sm">{exp.description}</td>
                      <td className="px-5 py-3.5 text-right text-rose-500 font-mono-num font-bold text-sm">${Number(exp.amount).toLocaleString()}</td>
                      <td className="px-5 py-3.5 text-center">
                        <div className="inline-flex justify-center items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditingExpense({ ...exp, amount: String(exp.amount) })}
                            className="p-2 text-slate-400 hover:text-sky-500 hover:bg-sky-500/10 rounded-lg transition cursor-pointer"
                            title={t('Editar gasto')}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingExpense(exp)}
                            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition cursor-pointer"
                            title={t('Eliminar gasto')}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {expenses.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-slate-400 text-sm">{t('No hay gastos registrados')}</td></tr>}
                </tbody>
              </table>
            </div>

            <TablePagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={expenses.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      )}

      {activeTab === 'COMPRAS' && (
        <div className="flex flex-col gap-6">
          <ProcessStepper
            currentStep={purchaseStageIdx}
            onStepClick={(idx) => setPurchaseStageIdx(idx)}
            steps={purchaseStages.map((s) => ({ id: s.key, title: s.label }))}
          />
          <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
            <h2 className="text-xl font-bold mb-6 text-slate-800 dark:text-white flex items-center">
              <DollarSign className="mr-2 text-indigo-500" />  {t('Registrar Gasto/Crédito con Proveedor')} </h2>
            <form onSubmit={handleCreateDebt} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              <div>
                <label className="label-field">{t('Proveedor')}</label>
                <SearchableSelect
                  value={debtForm.supplier_id}
                  onChange={v => setDebtForm({ ...debtForm, supplier_id: v })}
                  options={suppliers.map(s => ({ value: s.id, label: s.company_name, sublabel: s.document_id || s.phone }))}
                  placeholder={t('Seleccione proveedor...')}
                  searchPlaceholder="Buscar proveedor..."
                  allowClear={false}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-500 dark:text-slate-400">{t('Monto Total')}</label>
                <input type="text" inputMode="numeric" value={!debtForm.total_amount ? '' : Number(debtForm.total_amount).toLocaleString('es-CO')} onChange={e => { const val = e.target.value.replace(/\D/g, ''); setDebtForm({ ...debtForm, total_amount: val }); }} className="w-full border dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-xl p-3 text-sm dark:text-white outline-none" placeholder="0" required />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-500 dark:text-slate-400">{t('Fecha de Crédito')}</label>
                <input type="date" value={debtForm.credit_date} onChange={e => setDebtForm({ ...debtForm, credit_date: e.target.value })} className="w-full border dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-xl p-3 text-sm dark:text-white outline-none" required />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-500 dark:text-slate-400">{t('Fecha Límite')}</label>
                <input type="date" value={debtForm.due_date} onChange={e => setDebtForm({ ...debtForm, due_date: e.target.value })} className="w-full border dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-xl p-3 text-sm dark:text-white outline-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1 text-slate-500 dark:text-slate-400">{t('Concepto')}</label>
                <input type="text" value={debtForm.concept} onChange={e => setDebtForm({ ...debtForm, concept: e.target.value })} placeholder={t('Compra de mercancía')} className="w-full border dark:border-slate-600 bg-slate-50 dark:bg-slate-700 rounded-xl p-3 text-sm dark:text-white outline-none" />
              </div>
              <div className="md:col-span-5">
                <button type="submit" className="w-full bg-[var(--brand-primary)] hover:brightness-110 text-white font-bold py-3 rounded-xl shadow-md transition">{t('Crear Registro')}</button>
              </div>
            </form>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Deudas Pendientes */}
            <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col h-[600px]">
              <h3 className="text-lg font-bold mb-4 flex items-center text-amber-600"><AlertCircle className="mr-2" />  {t('Créditos Pendientes')}</h3>
              <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                {pendingDebts.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-400 font-medium">{t('No hay deudas pendientes')}</div>
                ) : pendingDebts.map(debt => {
                  const progress = Math.min(100, Math.round((debt.paid_amount / debt.total_amount) * 100));
                  const isOverdue = debt.due_date && new Date(debt.due_date) < new Date();
                  return (
                    <div key={debt.id} className={`p-5 rounded-2xl border transition-all ${isOverdue ? 'border-rose-300 bg-rose-50 dark:bg-rose-900/10' : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/30'}`}>
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-bold text-slate-800 dark:text-white">{debt.contact_name}</h4>
                          <p className="text-xs text-slate-500">{debt.concept}</p>
                          <p className="text-xs text-slate-500 font-bold mt-1">{t('Crédito: {{v0}}', { v0: new Date(debt.created_at).toLocaleDateString() })}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-black text-slate-800 dark:text-white">${debt.total_amount.toLocaleString()}</p>
                          {debt.due_date && <p className={`text-xs font-bold mt-1 ${isOverdue ? 'text-rose-600' : 'text-slate-500'}`}><Calendar size={12} className="inline mr-1" />  {t('Vence:')} {debt.due_date}</p>}
                        </div>
                      </div>

                      <div className="mt-4">
                        <div className="flex justify-between text-xs font-bold mb-1">
                          <span className="text-emerald-600">{t('Pagado: ${{v0}}', { v0: debt.paid_amount.toLocaleString() })}</span>
                          <span className="text-amber-600">{t('Resta: ${{v0}}', { v0: debt.balance.toLocaleString() })}</span>
                        </div>
                        <div className="w-full bg-slate-200 dark:bg-slate-600 rounded-full h-2">
                          <div className="bg-emerald-500 h-2 rounded-full transition-all" style={{ width: `${progress}%` }}></div>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap justify-between items-center gap-2">
                        <button onClick={() => setDetailsModal({ isOpen: true, debt })} className="text-sm text-indigo-600 dark:text-indigo-400 font-bold flex items-center hover:underline">
                          <List size={16} className="mr-1" />  {t('Detalles')} </button>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingDebt({
                              id: debt.id,
                              contact_name: debt.contact_name || '',
                              concept: debt.concept || '',
                              total_amount: String(debt.total_amount || ''),
                              credit_date: debt.created_at ? debt.created_at.substring(0, 10) : '',
                              due_date: debt.due_date || '',
                              notes: debt.notes || ''
                            })}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-600 rounded-lg transition"
                            title={t('Editar crédito')}
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingDebt(debt)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-600 rounded-lg transition"
                            title={t('Eliminar crédito')}
                          >
                            <Trash2 size={16} />
                          </button>
                          <button onClick={() => setPaymentModal({ isOpen: true, debt, amount: '', date: new Date().toISOString().split('T')[0] })} className="text-sm bg-slate-800 dark:bg-slate-600 text-white px-3.5 py-1.5 rounded-lg font-bold hover:bg-slate-700 transition">
                             {t('Abonar Dinero')} </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Deudas Finalizadas */}
            <div className="bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col h-[600px]">
              <h3 className="text-lg font-bold mb-4 flex items-center text-emerald-600"><CheckCircle2 className="mr-2" />  {t('Créditos Finalizados')}</h3>
              <div className="flex-1 overflow-y-auto pr-2 space-y-3">
                {finishedDebts.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-slate-400 font-medium">{t('No hay créditos finalizados')}</div>
                ) : finishedDebts.map(debt => {
                  const lastPayment = debt.payments && debt.payments.length > 0
                    ? debt.payments[debt.payments.length - 1].payment_date
                    : 'N/A';
                  return (
                    <div key={debt.id} className="p-4 rounded-xl border border-emerald-100 dark:border-emerald-900/50 bg-emerald-50/50 dark:bg-emerald-900/10 flex flex-col">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-slate-800 dark:text-white text-sm">{debt.contact_name}</h4>
                          <p className="text-xs text-slate-500 font-medium">{debt.concept}</p>
                          <p className="text-xs font-semibold text-emerald-600 mt-2">{t('Iniciado: {{v0}} | Finalizado: {{v1}}', { v0: new Date(debt.created_at).toLocaleDateString(), v1: lastPayment })}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-black text-emerald-600">${debt.total_amount.toLocaleString()}</p>
                          <span className="bg-emerald-100 text-emerald-700 text-[10px] font-black px-2 py-1 rounded mt-1 inline-block">{t('PAGADO')}</span>
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t border-emerald-200/50 dark:border-emerald-800 flex justify-between items-center">
                        <button onClick={() => setDetailsModal({ isOpen: true, debt })} className="text-xs text-emerald-700 dark:text-emerald-400 font-bold flex items-center hover:underline">
                          <List size={14} className="mr-1" />  {t('Ver Abonos')} </button>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingDebt({
                              id: debt.id,
                              contact_name: debt.contact_name || '',
                              concept: debt.concept || '',
                              total_amount: String(debt.total_amount || ''),
                              credit_date: debt.created_at ? debt.created_at.substring(0, 10) : '',
                              due_date: debt.due_date || '',
                              notes: debt.notes || ''
                            })}
                            className="p-1.5 text-blue-600 hover:bg-emerald-100 dark:hover:bg-slate-700 rounded-lg transition"
                            title={t('Editar crédito')}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingDebt(debt)}
                            className="p-1.5 text-rose-600 hover:bg-rose-100 dark:hover:bg-slate-700 rounded-lg transition"
                            title={t('Eliminar crédito')}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Drawer para Abonar */}
      <SideDrawer
        open={paymentModal.isOpen}
        onClose={() => setPaymentModal({ isOpen: false, debt: null, amount: '', date: '' })}
        title={t('Abonar a Crédito')}
        subtitle={paymentModal.debt?.contact_name}
        size="sm"
        footer={
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setPaymentModal({ isOpen: false, debt: null, amount: '', date: '' })} className="btn-secondary">{t('Cancelar')}</button>
            <button type="submit" form="debt-payment-form" className="px-4 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium transition cursor-pointer">{t('Registrar Abono')}</button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 flex justify-between items-center text-sm">
            <span className="text-slate-500">{t('Resta por pagar')}</span>
            <span className="font-mono-num font-bold text-rose-500 text-base">${paymentModal.debt?.balance.toLocaleString()}</span>
          </div>

          <form id="debt-payment-form" onSubmit={handleAddPayment} className="space-y-4">
            <div>
              <label className="label-field">{t('Fecha del Abono')}</label>
              <input
                type="date"
                value={paymentModal.date}
                onChange={e => setPaymentModal({ ...paymentModal, date: e.target.value })}
                className="input-field font-mono-num"
                required
              />
            </div>
            <div>
              <label className="label-field">{t('Cantidad a abonar ($)')}</label>
              <input
                type="text"
                inputMode="numeric"
                value={!paymentModal.amount ? '' : Number(paymentModal.amount).toLocaleString('es-CO')}
                onChange={e => { const val = e.target.value.replace(/\D/g, ''); setPaymentModal({ ...paymentModal, amount: val }); }}
                className="input-field text-lg font-mono-num font-bold text-center py-3"
                placeholder="0"
                required
              />
            </div>
          </form>
        </div>
      </SideDrawer>

      {/* Drawer de Detalles de Abonos */}
      <SideDrawer
        open={detailsModal.isOpen}
        onClose={() => setDetailsModal({ isOpen: false, debt: null })}
        title={t('Detalle de Abonos')}
        subtitle={detailsModal.debt ? `${detailsModal.debt.contact_name} · ${detailsModal.debt.concept}` : undefined}
        size="md"
        footer={
          <div className="flex justify-end">
            <button onClick={() => setDetailsModal({ isOpen: false, debt: null })} className="btn-secondary">{t('Cerrar')}</button>
          </div>
        }
      >
        <div className="space-y-2.5">
          {!detailsModal.debt?.payments || detailsModal.debt.payments.length === 0 ? (
            <p className="text-center text-slate-400 text-sm py-10">{t('Aún no se han registrado abonos')}</p>
          ) : (
            detailsModal.debt.payments.map((p: any, i: number) => (
              <div key={i} className="flex justify-between items-center p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200/70 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 p-2 rounded-lg">
                    <CheckCircle2 size={17} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-white">{t('Abono #')}{i + 1}</p>
                    <p className="text-xs font-mono-num text-slate-500">{p.payment_date}</p>
                  </div>
                </div>
                <p className="text-base font-mono-num font-bold text-emerald-600 dark:text-emerald-400">${p.amount.toLocaleString()}</p>
              </div>
            ))
          )}
        </div>
      </SideDrawer>

      {/* Drawer Confirmación de Gasto */}
      <SideDrawer
        open={showConfirmExpenseModal}
        onClose={() => setShowConfirmExpenseModal(false)}
        title={t('Confirmar Registro de Gasto')}
        subtitle={t('Verifica los datos antes de contabilizar este egreso')}
        size="sm"
        footer={
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setShowConfirmExpenseModal(false)} className="btn-secondary">{t('Cancelar')}</button>
            <button type="button" onClick={executeCreateExpense} className="btn-primary">{t('Confirmar y Guardar')}</button>
          </div>
        }
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25">
            <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-600 dark:text-slate-300">{t('Este gasto impactará el balance neto y los gastos totales del negocio.')}</p>
          </div>
          <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl space-y-2.5 border border-slate-200/70 dark:border-slate-800 text-sm">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200 dark:border-slate-800">
              <span className="text-slate-500">{t('Monto del Gasto')}</span>
              <span className="font-mono-num font-bold text-rose-500 text-lg">${Number(expenseForm.amount).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t('Categoría')}</span>
              <span className="font-semibold text-slate-800 dark:text-slate-100">{expenseForm.category}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-500 shrink-0">{t('Descripción')}</span>
              <span className="font-medium text-slate-700 dark:text-slate-200 text-right">{expenseForm.description}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t('Fecha')}</span>
              <span className="font-mono-num text-slate-700 dark:text-slate-200">{expenseForm.expense_date}</span>
            </div>
          </div>
          {Number(approvalRules?.expense_pin_threshold || 0) > 0 &&
            Number(expenseForm.amount || 0) >= Number(approvalRules?.expense_pin_threshold || 0) && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-2">
                <div className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                  {t('Aprobación requerida: el monto supera ${{v0}}', { v0: Number(approvalRules?.expense_pin_threshold).toLocaleString('es-CO') })}</div>
                <input
                  type="password"
                  inputMode="numeric"
                  value={approvalPin}
                  onChange={(e) => setApprovalPin(e.target.value)}
                  placeholder={t('Ingresa el PIN del supervisor / dueño')}
                  className="input-field font-mono-num text-xs"
                />
              </div>
            )}
        </div>
      </SideDrawer>

      {/* Drawer Editar Gasto */}
      <SideDrawer
        open={!!editingExpense}
        onClose={() => setEditingExpense(null)}
        title={t('Editar Gasto')}
        subtitle={t('Modifica la fecha, categoría, descripción o monto del gasto')}
        size="md"
        footer={
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setEditingExpense(null)} className="btn-secondary">{t('Cancelar')}</button>
            <button type="submit" form="edit-expense-form" className="btn-primary">{t('Guardar Cambios')}</button>
          </div>
        }
      >
        {editingExpense && (
          <form id="edit-expense-form" onSubmit={handleUpdateExpense} className="space-y-4">
            <div>
              <label className="label-field">{t('Fecha')}</label>
              <input type="date" value={editingExpense.expense_date} onChange={e => setEditingExpense({ ...editingExpense, expense_date: e.target.value })} className="input-field font-mono-num" required />
            </div>
            <div>
              <label className="label-field">{t('Monto')}</label>
              <input
                type="number"
                step="any"
                value={editingExpense.amount}
                onChange={e => setEditingExpense({ ...editingExpense, amount: e.target.value })}
                className="input-field font-mono-num"
                required
              />
            </div>
            <div>
              <label className="label-field">{t('Categoría')}</label>
              <SearchableSelect
                value={editingExpense.category}
                onChange={v => setEditingExpense({ ...editingExpense, category: v })}
                options={EXPENSE_CATEGORY_OPTIONS}
                allowClear={false}
                searchPlaceholder="Buscar categoría..."
              />
            </div>
            <div>
              <label className="label-field">{t('Descripción')}</label>
              <input type="text" value={editingExpense.description} onChange={e => setEditingExpense({ ...editingExpense, description: e.target.value })} className="input-field" required />
            </div>
          </form>
        )}
      </SideDrawer>

      {/* Drawer Eliminar Gasto */}
      <SideDrawer
        open={!!deletingExpense}
        onClose={() => setDeletingExpense(null)}
        title={t('Eliminar Gasto')}
        subtitle={t('Confirmación de eliminación permanente')}
        size="sm"
        footer={
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setDeletingExpense(null)} className="btn-secondary">{t('Cancelar')}</button>
            <button type="button" onClick={handleDeleteExpense} className="px-4 py-2 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium transition cursor-pointer">{t('Sí, Eliminar')}</button>
          </div>
        }
      >
        {deletingExpense && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25">
            <div className="w-10 h-10 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <Trash2 size={20} />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
               {t('Se eliminará el gasto')} <strong className="text-slate-900 dark:text-white">{deletingExpense.description}</strong>  {t('por valor de')} <strong className="font-mono-num text-rose-500">${Number(deletingExpense.amount).toLocaleString()}</strong>.
            </p>
          </div>
        )}
      </SideDrawer>

      {/* Drawer Editar Crédito */}
      <SideDrawer
        open={!!editingDebt}
        onClose={() => setEditingDebt(null)}
        title={t('Editar Crédito a Proveedor')}
        subtitle={t('Actualiza proveedor, concepto, monto o fechas de vencimiento')}
        size="md"
        footer={
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setEditingDebt(null)} className="btn-secondary">{t('Cancelar')}</button>
            <button type="submit" form="edit-debt-form" className="btn-primary">{t('Guardar Cambios')}</button>
          </div>
        }
      >
        {editingDebt && (
          <form id="edit-debt-form" onSubmit={handleUpdateDebt} className="space-y-4">
            <div>
              <label className="label-field">{t('Proveedor / Contacto')}</label>
              <input type="text" value={editingDebt.contact_name} onChange={e => setEditingDebt({ ...editingDebt, contact_name: e.target.value })} className="input-field" required />
            </div>
            <div>
              <label className="label-field">{t('Concepto')}</label>
              <input type="text" value={editingDebt.concept} onChange={e => setEditingDebt({ ...editingDebt, concept: e.target.value })} className="input-field" required />
            </div>
            <div>
              <label className="label-field">{t('Monto Total')}</label>
              <input type="number" step="any" value={editingDebt.total_amount} onChange={e => setEditingDebt({ ...editingDebt, total_amount: e.target.value })} className="input-field font-mono-num" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-field">{t('Fecha de Crédito')}</label>
                <input type="date" value={editingDebt.credit_date} onChange={e => setEditingDebt({ ...editingDebt, credit_date: e.target.value })} className="input-field font-mono-num" />
              </div>
              <div>
                <label className="label-field">{t('Fecha Límite')}</label>
                <input type="date" value={editingDebt.due_date} onChange={e => setEditingDebt({ ...editingDebt, due_date: e.target.value })} className="input-field font-mono-num" />
              </div>
            </div>
            <div>
              <label className="label-field">{t('Notas (Opcional)')}</label>
              <textarea value={editingDebt.notes} onChange={e => setEditingDebt({ ...editingDebt, notes: e.target.value })} rows={3} className="input-field" />
            </div>
          </form>
        )}
      </SideDrawer>

      {/* Drawer Eliminar Crédito */}
      <SideDrawer
        open={!!deletingDebt}
        onClose={() => setDeletingDebt(null)}
        title={t('Eliminar Crédito')}
        subtitle={t('Confirmación de eliminación permanente')}
        size="sm"
        footer={
          <div className="flex justify-end gap-2.5">
            <button type="button" onClick={() => setDeletingDebt(null)} className="btn-secondary">{t('Cancelar')}</button>
            <button type="button" onClick={handleDeleteDebt} className="px-4 py-2 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium transition cursor-pointer">{t('Sí, Eliminar')}</button>
          </div>
        }
      >
        {deletingDebt && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25">
            <div className="w-10 h-10 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <Trash2 size={20} />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
               {t('Se eliminará el crédito de')} <strong className="text-slate-900 dark:text-white">{deletingDebt.contact_name}</strong>  {t('por valor de')} <strong className="font-mono-num text-rose-500">${Number(deletingDebt.total_amount).toLocaleString()}</strong>  {t('y sus abonos asociados.')} </p>
          </div>
        )}
      </SideDrawer>
    </div>
  );
}
