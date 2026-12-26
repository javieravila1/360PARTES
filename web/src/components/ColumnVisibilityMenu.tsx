import { useEffect, useRef, useState } from 'react';
import { Columns3, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface TableColumnDef {
  key: string;
  label: string;
  defaultVisible?: boolean;
}

export function useColumnVisibility(tableKey: string, columns: TableColumnDef[]) {
  const storageKey = `erp_cols_${tableKey}`;
  const [hiddenKeys, setHiddenKeys] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.map(String);
      }
    } catch {
      // ignore storage errors
    }
    return columns.filter((c) => c.defaultVisible === false).map((c) => c.key);
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(hiddenKeys));
    } catch {
      // ignore storage errors
    }
  }, [storageKey, hiddenKeys]);

  const isVisible = (key: string) => !hiddenKeys.includes(key);

  const toggleColumn = (key: string) => {
    setHiddenKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const resetColumns = () => {
    setHiddenKeys(columns.filter((c) => c.defaultVisible === false).map((c) => c.key));
  };

  return { isVisible, toggleColumn, resetColumns, hiddenKeys };
}

interface ColumnVisibilityMenuProps {
  columns: TableColumnDef[];
  isVisible: (key: string) => boolean;
  onToggle: (key: string) => void;
  onReset: () => void;
}

export default function ColumnVisibilityMenu({
  columns,
  isVisible,
  onToggle,
  onReset,
}: ColumnVisibilityMenuProps) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const visibleCount = columns.filter((c) => isVisible(c.key)).length;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="btn-secondary text-xs py-1.5 px-2.5 inline-flex items-center gap-1.5"
        title={t('Personalizar columnas visibles')}
      >
        <Columns3 size={14} />
        <span>{t('Columnas ({{v0}}/{{v1}})', { v0: visibleCount, v1: columns.length })}</span>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-60 z-40 liquid-glass-popover p-3 space-y-2">
          <div className="flex items-center justify-between border-b border-slate-200/70 dark:border-slate-700/70 pb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
               {t('Columnas visibles')} </span>
            <button
              type="button"
              onClick={onReset}
              className="text-[11px] text-sky-600 dark:text-sky-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw size={11} />  {t('Restablecer')} </button>
          </div>
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {columns.map((col) => (
              <label
                key={col.key}
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/70 text-xs cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={isVisible(col.key)}
                  onChange={() => onToggle(col.key)}
                />
                <span className="truncate text-slate-800 dark:text-slate-200">{col.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
