import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}

export default function TablePagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
}: TablePaginationProps) {
  const { t } = useTranslation();
  if (totalItems === 0) return null;

  const start = (currentPage - 1) * itemsPerPage + 1;
  const end = Math.min(currentPage * itemsPerPage, totalItems);

  const getPages = (): Array<number | 'ellipsis'> => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: Array<number | 'ellipsis'> = [1];
    if (currentPage > 3) pages.push('ellipsis');
    const from = Math.max(2, currentPage - 1);
    const to = Math.min(totalPages - 1, currentPage + 1);
    for (let p = from; p <= to; p++) pages.push(p);
    if (currentPage < totalPages - 2) pages.push('ellipsis');
    pages.push(totalPages);
    return pages;
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 border-t border-slate-200/70 dark:border-white/[0.07] bg-slate-50/60 dark:bg-white/[0.015]">
      <div className="text-xs text-slate-500 dark:text-slate-400">
         {t('Mostrando')}{' '}
        <span className="font-semibold font-mono-num text-slate-800 dark:text-slate-100">
          {start}–{end}
        </span>{' '}
         {t('de')}{' '}
        <span className="font-semibold font-mono-num text-slate-800 dark:text-slate-100">
          {totalItems}
        </span>
      </div>

      {totalPages > 1 && (
        <div className="inline-flex items-center rounded-xl border border-slate-200/80 dark:border-white/[0.10] bg-white/80 dark:bg-white/[0.03] overflow-hidden shadow-xs divide-x divide-slate-200/70 dark:divide-white/[0.08]">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="h-8 w-8 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.08] disabled:opacity-35 transition cursor-pointer"
            title={t('Página anterior')}
          >
            <ChevronLeft size={15} />
          </button>

          {getPages().map((item, idx) =>
            item === 'ellipsis' ? (
              <span
                key={`e-${idx}`}
                className="h-8 px-2.5 flex items-center justify-center text-xs text-slate-400 select-none"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                className={`h-8 min-w-[32px] px-2.5 flex items-center justify-center text-xs font-mono-num font-semibold transition cursor-pointer ${
                  item === currentPage
                    ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.07]'
                }`}
              >
                {item}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className="h-8 w-8 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.08] disabled:opacity-35 transition cursor-pointer"
            title={t('Página siguiente')}
          >
            <ChevronRight size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
