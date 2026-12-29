import { useEffect, useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useI18nStore } from '../i18n/translations';
import { startScreenButtonGuide } from './InteractivePageGuide';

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
 * Panel lateral derecho de altura completa con animaciones suaves de apertura y cierre
 * para todos los formularios (registro/edición) y paneles de detalle del ERP.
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
  const { t, i18n } = useTranslation();
  const lang = useI18nStore((s) => s.lang);
  const isEn = lang === 'en';
  const tx = (s?: string) => (s && i18n.exists(s) ? t(s) : s);
  const visible = Boolean(isOpen ?? open);
  const [mounted, setMounted] = useState(visible);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      setClosing(false);
      return;
    }
    if (mounted) {
      setClosing(true);
      const timer = setTimeout(() => {
        setMounted(false);
        setClosing(false);
      }, 215);
      return () => clearTimeout(timer);
    }
  }, [visible, mounted]);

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

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-md ${
        closing ? 'animate-fade-out pointer-events-none' : 'animate-fade-in'
      }`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`relative w-full ${SIZE_CLASSES[size]} h-full flex flex-col liquid-glass-drawer text-slate-900 dark:text-slate-100 ${
          closing ? 'animate-drawer-out' : 'animate-drawer-in'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {!hideHeader && (
          <div className="px-6 py-4 border-b border-slate-200/70 dark:border-white/[0.1] flex items-start justify-between gap-4 shrink-0">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                {title && <h2 className="text-lg font-semibold tracking-tight truncate">{tx(title)}</h2>}
                {badge}
              </div>
              {subtitle && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                  {tx(subtitle)}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {headerExtra}
              <button
                type="button"
                data-guide-ignore="true"
                onClick={() => startScreenButtonGuide()}
                className="px-2.5 py-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 text-xs font-semibold flex items-center gap-1 transition cursor-pointer"
                title={
                  isEn
                    ? 'Quick guide for each field in this form'
                    : 'Guía rápida de cada campo de este formulario'
                }
              >
                <HelpCircle size={14} />
                <span>{isEn ? 'Guide' : 'Guía'}</span>
              </button>
              <button
                type="button"
                data-guide-ignore="true"
                onClick={onClose}
                className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 hover:rotate-90 transition-all duration-200 shrink-0 cursor-pointer"
                title={t('Cerrar (Esc)')}
              >
                <X size={17} />
              </button>
            </div>
          </div>
        )}

        <div className={`flex-1 overflow-y-auto ${bodyClassName}`}>{children}</div>

        {footer && (
          <div className="px-6 py-4 border-t border-slate-200/70 dark:border-white/[0.1] bg-white/30 dark:bg-black/20 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export default SideDrawer;
