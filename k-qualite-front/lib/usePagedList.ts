'use client';

import { useEffect, useMemo, useState } from 'react';

/**
 * Pagination locale : revient à la page 1 quand `resetKey` change (filtres),
 * et reste dans les bornes quand la liste rétrécit (après un traitement).
 */
export function usePagedList<T>(items: T[], initialPageSize: number, resetKey: string) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  useEffect(() => {
    setPage(1);
  }, [resetKey, pageSize]);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const pageItems = useMemo(() => items.slice((safePage - 1) * pageSize, safePage * pageSize), [items, safePage, pageSize]);

  return { page: safePage, setPage, pageSize, setPageSize, pageItems, totalItems: items.length };
}
