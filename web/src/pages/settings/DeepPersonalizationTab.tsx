import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  GitBranch,
  KeyRound,
  Plus,
  ShieldAlert,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { toast } from 'react-toastify';
import apiClient from '../../api/client';
import {
  DEFAULT_FORM_RULES,
  DEFAULT_PURCHASE_STAGES,
  DEFAULT_RETURN_STAGES,
  type OperationalSettings,
  type PipelineStageDef,
} from '../../utils/formatting';
import { useTranslation } from 'react-i18next';

const PRODUCT_FIELD_LABELS: Record<string, string> = {
  sku: 'Código / SKU',
  image: 'Fotografía del Producto',
  cost_price: 'Costo de Compra ($)',
  brand: 'Marca',
  category: 'Categoría',
};

const CUSTOMER_FIELD_LABELS: Record<string, string> = {
  document_id: 'Cédula / NIT',
  email: 'Correo Electrónico',
  phone: 'Teléfono / WhatsApp',
  address: 'Dirección',
  city: 'Ciudad',
};

export function DeepPersonalizationTab({
  settings,
  setSettings,
}: {
  settings: OperationalSettings;
  setSettings: (s: OperationalSettings) => void;
}) {
  const { t } = useTranslation();
  const [formEntity, setFormEntity] = useState<'products' | 'customers' | 'sales'>('products');
  const [workflowEntity, setWorkflowEntity] = useState<'purchase_stages' | 'return_stages'>('purchase_stages');
  const [newPin, setNewPin] = useState('');
  const [savingPin, setSavingPin] = useState(false);

  const ws = settings.workspace_customization || {};
  const formRules = {
    products: { ...DEFAULT_FORM_RULES.products, ...(ws.form_rules?.products || {}) },
    customers: { ...DEFAULT_FORM_RULES.customers, ...(ws.form_rules?.customers || {}) },
    sales: { ...DEFAULT_FORM_RULES.sales, ...(ws.form_rules?.sales || {}) },
  };
  const approvalRules = {
    expense_pin_threshold: 0,
    discount_pin_threshold_pct: 100,
    return_max_days_without_pin: 0,
    ...(settings.inventory_rules?.approval_rules || {}),
  };
  const workflows = {
    purchase_stages:
      ws.process_workflows?.purchase_stages && ws.process_workflows.purchase_stages.length > 0
        ? ws.process_workflows.purchase_stages
        : DEFAULT_PURCHASE_STAGES,
    return_stages:
      ws.process_workflows?.return_stages && ws.process_workflows.return_stages.length > 0
        ? ws.process_workflows.return_stages
        : DEFAULT_RETURN_STAGES,
  };

  const updateFormRules = (patch: Partial<typeof formRules>) => {
    setSettings({
      ...settings,
      workspace_customization: {
        ...ws,
        form_rules: { ...formRules, ...patch },
      },
    });
  };

  const updateApprovalRules = (patch: Partial<typeof approvalRules>) => {
    setSettings({
      ...settings,
      inventory_rules: {
        ...settings.inventory_rules,
        approval_rules: { ...approvalRules, ...patch },
      },
    });
  };

  const updateWorkflowStages = (key: 'purchase_stages' | 'return_stages', list: PipelineStageDef[]) => {
    setSettings({
      ...settings,
      workspace_customization: {
        ...ws,
        process_workflows: {
          ...workflows,
          [key]: list,
        },
      },
    });
  };

  const handleSavePin = async () => {
    if (newPin.trim().length < 4) {
      toast.warning(t('El PIN debe tener al menos 4 dígitos.'));
      return;
    }
    setSavingPin(true);
    try {
      await apiClient.put('/settings/approval-pin', { pin: newPin.trim() });
      setNewPin('');
      toast.success(t('PIN de aprobación guardado de forma cifrada.'));
    } catch (e: any) {
      toast.error(e?.response?.data?.detail || t('No se pudo guardar el PIN.'));
    } finally {
      setSavingPin(false);
    }
  };

  const activeFieldMap = formEntity === 'products' ? formRules.products : formRules.customers;
  const activeFieldLabels = formEntity === 'products' ? PRODUCT_FIELD_LABELS : CUSTOMER_FIELD_LABELS;
  const orderedFieldKeys = Object.keys(activeFieldLabels).sort(
    (a, b) => (activeFieldMap[a]?.order ?? 99) - (activeFieldMap[b]?.order ?? 99)
  );

  const moveFieldOrder = (key: string, dir: -1 | 1) => {
    const idx = orderedFieldKeys.indexOf(key);
    const target = idx + dir;
    if (idx < 0 || target < 0 || target >= orderedFieldKeys.length) return;
    const nextOrder = [...orderedFieldKeys];
    [nextOrder[idx], nextOrder[target]] = [nextOrder[target], nextOrder[idx]];
    const nextMap = { ...activeFieldMap };
    nextOrder.forEach((k, i) => {
      nextMap[k] = { ...(nextMap[k] || { visible: true, required: false, order: i + 1 }), order: i + 1 };
    });
    updateFormRules(formEntity === 'products' ? { products: nextMap } : { customers: nextMap });
  };

  const activeStages = workflows[workflowEntity];

  return (
    <div className="space-y-5 text-xs">
      {/* 1. PERSONALIZACIÓN DE FORMULARIOS EXISTENTES */}
      <div className="floating-container p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-sky-500" />  {t('Personalización de Formularios Existentes')} </h3>
            <p className="text-slate-500 mt-0.5">
               {t('Define qué campos son visibles, obligatorios y en qué orden aparecen en Productos, Clientes y POS.')} </p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 gap-1">
            {([
              { id: 'products', label: t('Productos') },
              { id: 'customers', label: t('Clientes') },
              { id: 'sales', label: t('Ventas POS') },
            ] as const).map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => setFormEntity(e.id)}
                className={`px-3 py-1 rounded-lg font-semibold cursor-pointer transition ${
                  formEntity === e.id
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700'
                }`}
              >
                {e.label}
              </button>
            ))}
          </div>
        </div>

        {formEntity === 'sales' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                key: 'require_customer' as const,
                label: t('Exigir seleccionar cliente registrado en cada venta'),
                desc: t('Bloquea cobrar a "Consumidor Final" si necesitas fidelización o facturación nominal.'),
              },
              {
                key: 'require_customer_doc' as const,
                label: t('Exigir Cédula / NIT del cliente para facturar'),
                desc: t('Valida que el cliente elegido tenga documento registrado antes de emitir la venta.'),
              },
              {
                key: 'show_discount_input' as const,
                label: t('Mostrar campo de descuento manual en POS'),
                desc: t('Desactívalo si solo permites precios de lista o cupones automáticos.'),
              },
              {
                key: 'show_notes' as const,
                label: t('Mostrar campo de notas/observaciones en POS'),
                desc: t('Permite anotar referencias de despacho, vehículo o garantías en la factura.'),
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40"
              >
                <div>
                  <div className="font-semibold text-slate-800 dark:text-slate-100">{item.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(formRules.sales[item.key])}
                  onChange={(e) =>
                    updateFormRules({ sales: { ...formRules.sales, [item.key]: e.target.checked } })
                  }
                  className="mt-1"
                />
              </label>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {orderedFieldKeys.map((key, idx) => {
              const rule = activeFieldMap[key] || { visible: true, required: false, order: idx + 1 };
              return (
                <div
                  key={key}
                  className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-slate-200/80 dark:bg-slate-800 font-mono-num font-bold flex items-center justify-center text-[11px]">
                      {idx + 1}
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {t(activeFieldLabels[key])}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rule.visible}
                        onChange={(e) => {
                          const visible = e.target.checked;
                          const next = {
                            ...activeFieldMap,
                            [key]: { ...rule, visible, required: visible ? rule.required : false },
                          };
                          updateFormRules(formEntity === 'products' ? { products: next } : { customers: next });
                        }}
                      />
                       {t('Visible')} </label>
                    <label className={`inline-flex items-center gap-1.5 cursor-pointer ${!rule.visible ? 'opacity-40 pointer-events-none' : ''}`}>
                      <input
                        type="checkbox"
                        checked={rule.required}
                        onChange={(e) => {
                          const next = {
                            ...activeFieldMap,
                            [key]: { ...rule, required: e.target.checked },
                          };
                          updateFormRules(formEntity === 'products' ? { products: next } : { customers: next });
                        }}
                      />
                       {t('Obligatorio')} </label>
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveFieldOrder(key, -1)}
                        className="p-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"
                        title={t('Subir')}
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        disabled={idx === orderedFieldKeys.length - 1}
                        onClick={() => moveFieldOrder(key, 1)}
                        className="p-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"
                        title={t('Bajar')}
                      >
                        <ArrowDown size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. REGLAS DE APROBACIÓN CON PIN DE SUPERVISOR */}
      <div className="floating-container p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-500" />  {t('Reglas de Aprobación y Control por PIN')} </h3>
          <p className="text-slate-500 mt-0.5">
             {t('Protege tu caja exigiendo PIN de supervisor cuando un gasto, descuento o devolución supere tus umbrales.')} </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1.5">
            <label className="block font-semibold text-slate-800 dark:text-slate-100">
               {t('Exigir PIN en gastos desde ($)')} </label>
            <input
              type="number"
              min={0}
              step={10000}
              value={approvalRules.expense_pin_threshold || 0}
              onChange={(e) =>
                updateApprovalRules({ expense_pin_threshold: Math.max(0, Number(e.target.value) || 0) })
              }
              className="input-field font-mono-num"
            />
            <p className="text-[11px] text-slate-500">{t('0 = desactivado. Ej. 500000 exige PIN desde $500.000.')}</p>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1.5">
            <label className="block font-semibold text-slate-800 dark:text-slate-100">
               {t('Descuento máximo sin PIN (%)')} </label>
            <input
              type="number"
              min={0}
              max={100}
              value={approvalRules.discount_pin_threshold_pct ?? 100}
              onChange={(e) =>
                updateApprovalRules({
                  discount_pin_threshold_pct: Math.min(100, Math.max(0, Number(e.target.value) || 0)),
                })
              }
              className="input-field font-mono-num"
            />
            <p className="text-[11px] text-slate-500">{t('100 = sin límite. Ej. 15 exige PIN si descuentan más del 15%.')}</p>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 space-y-1.5">
            <label className="block font-semibold text-slate-800 dark:text-slate-100">
               {t('Devolución sin PIN hasta (días)')} </label>
            <input
              type="number"
              min={0}
              max={365}
              value={approvalRules.return_max_days_without_pin || 0}
              onChange={(e) =>
                updateApprovalRules({
                  return_max_days_without_pin: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="input-field font-mono-num"
            />
            <p className="text-[11px] text-slate-500">{t('0 = sin límite. Ej. 7 exige PIN si la venta supera 7 días.')}</p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-amber-500/[0.06] border border-amber-500/25 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-amber-500 shrink-0" />
            <div>
              <div className="font-semibold text-slate-800 dark:text-slate-100">{t('PIN del Supervisor / Dueño')}</div>
              <div className="text-[11px] text-slate-500">{t('Almacenado con cifrado bcrypt. Usado para autorizar operaciones sensibles.')}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="password"
              inputMode="numeric"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              placeholder={t('Nuevo PIN (4-8 dígitos)')}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num w-44"
            />
            <button
              type="button"
              disabled={savingPin}
              onClick={handleSavePin}
              className="btn-primary text-xs py-1.5 px-3"
            >
              <CheckCircle2 size={14} /> {savingPin ? t('Guardando...') : t('Guardar PIN')}
            </button>
          </div>
        </div>
      </div>

      {/* 3. ETAPAS CONFIGURABLES DE PROCESOS (COMPRAS Y DEVOLUCIONES) */}
      <div className="floating-container p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-emerald-500" />  {t('Etapas Configurables por Proceso')} </h3>
            <p className="text-slate-500 mt-0.5">
               {t('Personaliza los pasos de seguimiento visual que ven tus usuarios en Compras a Proveedores y Devoluciones.')} </p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 gap-1">
            <button
              type="button"
              onClick={() => setWorkflowEntity('purchase_stages')}
              className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                workflowEntity === 'purchase_stages' ? 'bg-emerald-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
               {t('Compras a Proveedores')} </button>
            <button
              type="button"
              onClick={() => setWorkflowEntity('return_stages')}
              className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                workflowEntity === 'return_stages' ? 'bg-emerald-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
               {t('Devoluciones / Garantías')} </button>
          </div>
        </div>

        <div className="space-y-2">
          {activeStages.map((st, idx) => (
            <div key={idx} className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 font-mono-num font-bold text-[11px] flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <input
                type="color"
                value={st.color || '#0284C7'}
                onChange={(e) => {
                  const next = [...activeStages];
                  next[idx] = { ...st, color: e.target.value };
                  updateWorkflowStages(workflowEntity, next);
                }}
                className="w-7 h-7 rounded border-0 bg-transparent p-0 cursor-pointer"
              />
              <input
                value={st.label}
                onChange={(e) => {
                  const next = [...activeStages];
                  next[idx] = { ...st, label: e.target.value };
                  updateWorkflowStages(workflowEntity, next);
                }}
                className="flex-1 input-field py-1.5"
              />
              {activeStages.length > 2 && (
                <button
                  type="button"
                  onClick={() =>
                    updateWorkflowStages(
                      workflowEntity,
                      activeStages.filter((_, i) => i !== idx)
                    )
                  }
                  className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              updateWorkflowStages(workflowEntity, [
                ...activeStages,
                {
                  key: `STEP_${activeStages.length + 1}`,
                  label: t('Nueva Etapa'),
                  color: '#0EA5E9',
                },
              ])
            }
            className="btn-secondary text-xs w-full"
          >
            <Plus size={14} />  {t('Añadir etapa a este proceso')} </button>
        </div>
      </div>
    </div>
  );
}
