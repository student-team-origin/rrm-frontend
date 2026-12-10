import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { getUsers } from '../../users/api';
import { getGrantMembers } from '../api';
import { grantKeys } from './grantKeys';

/** Întârzierea căutării de utilizatori, în milisecunde. */
export const USER_SEARCH_DEBOUNCE_MS = 300;

/** Câte caractere trebuie scrise înainte de căutare. */
export const USER_SEARCH_MIN_LENGTH = 2;

/** Membrii grantului (`GET /grants/{id}/members`). */
export function useGrantMembers(grantId: number) {
  return useQuery({
    queryKey: grantKeys.members(grantId),
    queryFn: () => getGrantMembers(grantId),
  });
}

/**
 * Utilizatorii cu rolul Coordonator grant (`GET /users?rol=CoordonatorGrant`), din care
 * Administratorul alege coordonatorul unui grant.
 */
export function useCoordinators() {
  return useQuery({
    queryKey: grantKeys.coordinators(),
    queryFn: () => getUsers({ rol: 'CoordonatorGrant', size: 100 }),
    staleTime: 60_000,
    select: (page) => page.items ?? [],
  });
}

/**
 * Caută utilizatorii după nume sau e-mail (`GET /users?q=`), pentru adăugarea unui membru.
 * Textul ajunge la server după {@link USER_SEARCH_DEBOUNCE_MS} ms și doar de la
 * {@link USER_SEARCH_MIN_LENGTH} caractere. Coordonatorul primește doar conturile active.
 */
export function useUserSearch(text: string) {
  const [query, setQuery] = useState(text.trim());
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), USER_SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [text]);

  return useQuery({
    queryKey: grantKeys.userSearch(query),
    queryFn: () => getUsers({ q: query, size: 10 }),
    enabled: query.length >= USER_SEARCH_MIN_LENGTH,
    placeholderData: keepPreviousData,
    select: (page) => page.items ?? [],
  });
}
