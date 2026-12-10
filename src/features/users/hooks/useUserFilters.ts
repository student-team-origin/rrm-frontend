import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Role } from '../../auth/types';
import type { UserFilters, UserListParams } from '../types';

/** Întârzierea căutării text, în milisecunde. */
export const USER_SEARCH_DEBOUNCE_MS = 300;

/** Numărul implicit de utilizatori pe pagină. */
export const DEFAULT_USER_PAGE_SIZE = 20;

const EMPTY_FILTERS: UserFilters = {};

/**
 * Starea locală a filtrelor și a paginării din lista de utilizatori. Textul de căutare ajunge în
 * `params` după {@link USER_SEARCH_DEBOUNCE_MS} ms; orice schimbare de filtru revine la prima pagină.
 */
export function useUserFilters() {
  const [searchText, setSearchTextState] = useState('');
  const [filters, setFilters] = useState<UserFilters>(EMPTY_FILTERS);
  const [page, setPage] = useState(0);
  const [size, setSizeState] = useState(DEFAULT_USER_PAGE_SIZE);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(debounceRef.current), []);

  const setSearchText = useCallback((text: string) => {
    setSearchTextState(text);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const q = text.trim() || undefined;
      setFilters((current) => (current.q === q ? current : { ...current, q }));
      setPage(0);
    }, USER_SEARCH_DEBOUNCE_MS);
  }, []);

  const setRole = useCallback((rol: Role | undefined) => {
    setFilters((current) => ({ ...current, rol }));
    setPage(0);
  }, []);

  const setSize = useCallback((value: number) => {
    setSizeState(value);
    setPage(0);
  }, []);

  const reset = useCallback(() => {
    clearTimeout(debounceRef.current);
    setSearchTextState('');
    setFilters(EMPTY_FILTERS);
    setPage(0);
  }, []);

  const params = useMemo<UserListParams>(() => ({ ...filters, page, size }), [filters, page, size]);

  const hasActiveFilters = searchText !== '' || filters.rol !== undefined;

  return {
    searchText,
    filters,
    params,
    page,
    size,
    hasActiveFilters,
    setSearchText,
    setRole,
    setPage,
    setSize,
    reset,
  };
}
