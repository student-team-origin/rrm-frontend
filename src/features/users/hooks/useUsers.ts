import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getUsers } from '../api';
import type { UserListParams } from '../types';
import { userKeys } from './userKeys';

/**
 * Pagina curentă din lista de utilizatori, pentru filtrele și paginarea date. La schimbarea
 * filtrelor păstrează datele anterioare cât timp se încarcă noile date.
 */
export function useUsers(params: UserListParams) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => getUsers(params),
    placeholderData: keepPreviousData,
  });
}
