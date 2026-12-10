import { useMutation, useQueryClient } from '@tanstack/react-query';
import { authKeys } from '../../auth/hooks/authKeys';
import type { ScopedRole } from '../../auth/types';
import { inviteUser, replaceUserRoles, updateUser } from '../api';
import type { UserCreateInput, UserUpdateInput } from '../types';
import { userKeys } from './userKeys';

/**
 * Reîncarcă lista după o modificare reușită. Reîncarcă și utilizatorul curent: administratorul
 * își poate schimba propriul nume sau propriile roluri, iar meniul depinde de ele.
 */
function useInvalidateUsers() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: userKeys.all }),
      queryClient.invalidateQueries({ queryKey: authKeys.currentUser() }),
    ]);
}

/** Invită un utilizator (`POST /users`) și reîncarcă lista. */
export function useInviteUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (input: UserCreateInput) => inviteUser(input),
    onSuccess: invalidate,
  });
}

/** Actualizează numele sau starea unui cont (`PATCH /users/{id}`) și reîncarcă lista. */
export function useUpdateUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UserUpdateInput }) => updateUser(id, input),
    onSuccess: invalidate,
  });
}

/** Înlocuiește rolurile unui utilizator (`PUT /users/{id}/roles`) și reîncarcă lista. */
export function useReplaceUserRoles() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: ({ id, roles }: { id: number; roles: ScopedRole[] }) => replaceUserRoles(id, roles),
    onSuccess: invalidate,
  });
}
