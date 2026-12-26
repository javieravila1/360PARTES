import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface SelectOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface SearchableSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyOptionLabel?: string;
  emptyLabel?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  clearable?: boolean;
  allowClear?: boolean;
  className?: string;
  noResultsText?: string;
}

const normalizeText = (s: string) =>
  (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

/**
 * Dropdown profesional con búsqueda instantánea (insensible a acentos) y navegación por teclado.
 * Reemplaza los <select> nativos del navegador en todo el ERP.
 */
export function SearchableSelect({
  value,
  onChange,
  options,
  placeholder = 'Seleccionar...',
  searchPlaceholder = 'Buscar opción...',
  emptyOptionLabel,
  emptyLabel,
  icon,
  disabled = false,
  clearable,
  allowClear,
  className = '',
  noResultsText = 'Sin coincidencias',
}: SearchableSelectProps) {
  const { t, i18n } = useTranslation();
  const tx = (s: string) => (s && i18n.exists(s) ? t(s) : s);
  const effectiveEmptyLabel = emptyOptionLabel ?? emptyLabel;
  const effectiveClearable = clearable ?? allowClear ?? true;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightIdx, setHighlightIdx] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const allOptions = useMemo<SelectOption[]>(() => {
    if (effectiveEmptyLabel !== undefined) {
      return [{ value: '', label: effectiveEmptyLabel }, ...options];
    }
    return options;
  }, [options, effectiveEmptyLabel]);

  const filtered = useMemo(() => {
    const q = normalizeText(query.trim());
    if (!q) return allOptions;
    return allOptions.filter(
      (opt) =>
        normalizeText(tx(opt.label)).includes(q) ||
        normalizeText(opt.label).includes(q) ||
        (opt.sublabel && normalizeText(tx(opt.sublabel)).includes(q))
    );
  }, [allOptions, query, i18n.language]);

  const selectedOption = useMemo(
    () => allOptions.find((o) => o.value === value),
    [allOptions, value]
  );

  useEffect(() => {
    if (open) {
      setHighlightIdx(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const handleSelect = (val: string) => {
    onChange(val);
    setOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        if (!disabled) setOpen(true);
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((prev) => Math.min(prev + 1, Math.max(0, filtered.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[highlightIdx]) {
        handleSelect(filtered[highlightIdx].value);
      }
    }
  };

  return (
    <div ref={rootRef} className={`relative ${className}`} onKeyDown={handleKeyDown}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((v) => !v)}
        className={`input-field flex items-center justify-between gap-2 text-left cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
          open ? 'ring-2 ring-[var(--brand-primary)]/25 border-[var(--brand-primary)]' : ''
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {icon && <span className="text-slate-400 shrink-0">{icon}</span>}
          <span
            className={`truncate text-sm ${
              selectedOption && selectedOption.value !== ''
                ? 'text-slate-900 dark:text-slate-100 font-medium'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {selectedOption ? tx(selectedOption.label) : tx(placeholder)}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {effectiveClearable && value && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              title={t('Limpiar selección')}
            >
              <X size={13} />
            </span>
          )}
          <ChevronDown
            size={15}
            className={`text-slate-400 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 z-[60] liquid-glass-popover overflow-hidden">
          <div className="p-2 border-b border-slate-200/80 dark:border-slate-800">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setHighlightIdx(0);
                }}
                placeholder={tx(searchPlaceholder)}
                className="w-full pl-8 pr-7 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-slate-900 dark:text-slate-100 outline-none focus:border-[var(--brand-primary)]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-60 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-slate-400">{tx(noResultsText)}</div>
            ) : (
              filtered.map((opt, idx) => {
                const isSelected = opt.value === value;
                const isHi = idx === highlightIdx;
                return (
                  <button
                    key={`${opt.value}-${idx}`}
                    type="button"
                    onMouseEnter={() => setHighlightIdx(idx)}
                    onClick={() => handleSelect(opt.value)}
                    className={`w-full px-3 py-2 text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? 'font-semibold text-white'
                        : isHi
                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                          : 'text-slate-700 dark:text-slate-200'
                    }`}
                    style={isSelected ? { backgroundColor: 'var(--brand-primary)' } : undefined}
                  >
                    <div className="min-w-0">
                      <div className="truncate">{tx(opt.label)}</div>
                      {opt.sublabel && (
                        <div className={`text-[11px] truncate ${isSelected ? 'text-white/80' : 'text-slate-400'}`}>
                          {tx(opt.sublabel)}
                        </div>
                      )}
                    </div>
                    {isSelected && <Check size={14} className="shrink-0" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default SearchableSelect;
