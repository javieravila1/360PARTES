import { useEffect } from 'react';
import { X } from 'lucide-react';

export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

const SIZE_CLASSES: Record<DrawerSize, string> = {
  sm: 'max-w-md',
  md: 'max-w-xl',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  '2xl': 'max-w-5xl',
};

interface SideDrawerProps {
  isOpen?: boolean;
  open?: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  badge?: React.ReactNode;
  headerExtra?: React.ReactNode;
  size?: DrawerSize;
  children: React.ReactNode;
  footer?: React.ReactNode;
  hideHeader?: boolean;
  bodyClassName?: string;
}

/**
 * Panel lateral derecho de altura completa con fondo translúcido unificado
 * para todos los formularios (registro/edición) y modales de información del ERP.
 */
export function SideDrawer({
  isOpen,
  open,
  onClose,
  title,
  subtitle,
  badge,
  headerExtra,
  size = 'md',
  children,
  footer,
  hideHeader = false,
  bodyClassName = 'p-6',
}: SideDrawerProps) {
  const visible = Boolean(isOpen ?? open);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/55 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`relative w-full ${SIZE_CLASSES[size]} h-full flex flex-col shadow-2xl border-l border-slate-200/80 dark:border-slate-700/80 bg-[var(--erp-surface)] dark:bg-[var(--erp-surface-dark)] text-slate-900 dark:text-slate-100 animate-drawer-in`}
        onClick={(e) => e.stopPropagation()}
      >
        {!hideHeader && (
          <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-4 shrink-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                {title && <h2 className="text-lg font-semibold tracking-tight truncate">{title}</h2>}
                {badge}
              </div>
              {subtitle && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                  {subtitle}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {headerExtra}
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0 cursor-pointer"
                title="Cerrar (Esc)"
              >
                <X size={17} />
              </button>
            </div>
          </div>
        )}

        <div className={`flex-1 overflow-y-auto ${bodyClassName}`}>{children}</div>

        {footer && (
          <div className="px-6 py-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export default SideDrawer;
