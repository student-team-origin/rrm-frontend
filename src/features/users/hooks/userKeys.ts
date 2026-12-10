import type { UserListParams } from '../types';

/** Cheile TanStack Query pentru administrarea utilizatorilor. */
export const userKeys = {
  all: ['users'] as const,
  lists: () => [...userKeys.all, 'list'] as const,
  list: (params: UserListParams) => [...userKeys.lists(), params] as const,
};
