import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reservationKeys } from '../../reservations/hooks/reservationKeys';
import { addGrantMember, createGrant, removeGrantMember, updateGrant } from '../api';
import type { GrantCreateInput, GrantUpdateInput } from '../types';
import { grantKeys } from './grantKeys';

/** Reîncarcă lista granturilor (și soldul din formularul de rezervare). */
function useInvalidateGrants() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: reservationKeys.grants() });
}

/** Creează un grant (`POST /grants`) și reîncarcă lista. */
export function useCreateGrant() {
  const invalidate = useInvalidateGrants();
  return useMutation({
    mutationFn: (input: GrantCreateInput) => createGrant(input),
    onSuccess: invalidate,
  });
}

/** Actualizează un grant (`PATCH /grants/{id}`) și reîncarcă lista. */
export function useUpdateGrant() {
  const invalidate = useInvalidateGrants();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: GrantUpdateInput }) => updateGrant(id, input),
    onSuccess: invalidate,
  });
}

/** Reîncarcă membrii grantului dat după o modificare. */
function useInvalidateMembers(grantId: number) {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: grantKeys.members(grantId) });
}

/** Adaugă un membru în grant (`POST /grants/{id}/members`). */
export function useAddGrantMember(grantId: number) {
  const invalidate = useInvalidateMembers(grantId);
  return useMutation({
    mutationFn: (userId: number) => addGrantMember(grantId, { utilizatorId: userId }),
    onSuccess: invalidate,
  });
}

/** Elimină un membru din grant (`DELETE /grants/{id}/members/{userId}`). */
export function useRemoveGrantMember(grantId: number) {
  const invalidate = useInvalidateMembers(grantId);
  return useMutation({
    mutationFn: (userId: number) => removeGrantMember(grantId, userId),
    onSuccess: invalidate,
  });
}
