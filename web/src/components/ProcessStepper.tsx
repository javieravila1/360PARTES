import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface ProcessStepItem {
  id: string;
  title: string;
  description?: string;
  optional?: boolean;
}

interface ProcessStepperProps {
  steps: ProcessStepItem[];
  currentStep: number; // 0-based index
  onStepClick?: (index: number) => void;
  compact?: boolean;
  className?: string;
}

/**
 * Indicador visual de pasos de proceso (reutilizable para formularios guiados,
 * flujos de venta POS, compras, cotizaciones y portal B2B).
 */
export function ProcessStepper({
  steps,
  currentStep,
  onStepClick,
  compact = false,
  className = '',
}: ProcessStepperProps) {
  const { t, i18n } = useTranslation();
  const tx = (s: string) => (i18n.exists(s) ? t(s) : s);
  if (!steps.length) return null;

  return (
    <nav
      aria-label={t('Pasos del proceso')}
      className={`w-full ${
        compact
          ? 'px-2 py-2 rounded-xl bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.08]'
          : 'px-3.5 py-3 rounded-2xl bg-slate-50/90 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800'
      } ${className}`}
    >
      <ol className="flex items-center justify-between gap-1.5 sm:gap-2">
        {steps.map((step, idx) => {
          const isCompleted = idx < currentStep;
          const isActive = idx === currentStep;
          const clickable = Boolean(onStepClick);

          return (
            <li key={step.id} className="flex items-center flex-1 last:flex-none min-w-0">
              <button
                type="button"
                data-no-auto-icon="true"
                disabled={!clickable}
                onClick={() => onStepClick?.(idx)}
                className={`group flex items-center gap-2 text-left min-w-0 rounded-xl transition ${
                  clickable ? 'cursor-pointer hover:opacity-95' : 'cursor-default'
                }`}
              >
                <span
                  className={`shrink-0 flex items-center justify-center rounded-full font-mono-num font-bold transition-all ${
                    compact ? 'w-5 h-5 text-[10px]' : 'w-7 h-7 text-xs'
                  } ${
                    isCompleted
                      ? 'bg-emerald-500 text-white shadow-xs'
                      : isActive
                      ? 'text-white shadow-sm ring-4 ring-sky-500/20'
                      : 'bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                  }`}
                  style={
                    isActive
                      ? { backgroundColor: 'var(--brand-primary, #0F4C81)' }
                      : undefined
                  }
                >
                  {isCompleted ? (
                    <Check size={compact ? 11 : 14} strokeWidth={3} />
                  ) : (
                    idx + 1
                  )}
                </span>

                <span className="min-w-0 flex flex-col">
                  <span
                    className={`truncate font-semibold leading-tight ${
                      compact ? 'text-[10.5px]' : 'text-xs'
                    } ${
                      isActive
                        ? 'text-slate-900 dark:text-white'
                        : isCompleted
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {tx(step.title)}
                  </span>
                  {!compact && step.description && (
                    <span className="hidden sm:block text-[10.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {tx(step.description)}
                    </span>
                  )}
                </span>
              </button>

              {idx < steps.length - 1 && (
                <div className="flex-1 mx-1.5 sm:mx-3 h-[2px] rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden min-w-[14px]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isCompleted ? 'w-full bg-emerald-500' : isActive ? 'w-1/2 bg-sky-500/70' : 'w-0'
                    }`}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default ProcessStepper;
