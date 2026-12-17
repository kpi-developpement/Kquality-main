'use client';

import LuxeIcon from '@/components/ui/LuxeIcon/LuxeIcon';
import styles from './PaginationBar.module.css';

interface PaginationBarProps {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  pageSizeOptions?: number[];
  onPageSizeChange?: (size: number) => void;
}

/** Fenêtre de pages : première, dernière, et voisines de la page courante. */
function visiblePages(page: number, totalPages: number): (number | 'gap')[] {
  const pages: (number | 'gap')[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) pages.push(p);
    else if (pages[pages.length - 1] !== 'gap') pages.push('gap');
  }
  return pages;
}

/** Barre de pagination : compteur, taille de page optionnelle, pastilles de pages. */
export default function PaginationBar({ page, pageSize, totalItems, onPageChange, pageSizeOptions, onPageSizeChange }: PaginationBarProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const from = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);

  if (totalItems === 0) return null;

  return (
    <nav className={styles.paginationBar} aria-label="Pagination">
      <div className={styles.rangeInfo}>
        <span>
          <strong>{from}</strong>–<strong>{to}</strong> sur <strong>{totalItems}</strong>
        </span>
        {pageSizeOptions && onPageSizeChange && (
          <label className={styles.sizePicker}>
            <span className={styles.srOnly}>Lignes par page</span>
            <select value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))}>
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>{size} / page</option>
              ))}
            </select>
          </label>
        )}
      </div>

      {totalPages > 1 && (
        <div className={styles.pageTrack}>
          <button
            type="button"
            data-no-morph
            className={styles.stepButton}
            disabled={page === 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Page précédente"
          >
            <LuxeIcon name="chevronLeft" size={16} />
          </button>
          {visiblePages(page, totalPages).map((p, index) =>
            p === 'gap' ? (
              <span key={`gap-${index}`} className={styles.pageGap} aria-hidden="true">···</span>
            ) : (
              <button
                key={p}
                type="button"
                data-no-morph
                className={`${styles.pageButton} ${p === page ? styles.isCurrent : ''}`}
                aria-current={p === page ? 'page' : undefined}
                onClick={() => onPageChange(p)}
              >
                {p}
              </button>
            )
          )}
          <button
            type="button"
            data-no-morph
            className={styles.stepButton}
            disabled={page === totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Page suivante"
          >
            <LuxeIcon name="chevronRight" size={16} />
          </button>
        </div>
      )}
    </nav>
  );
}
