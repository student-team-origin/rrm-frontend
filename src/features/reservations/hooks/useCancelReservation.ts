import { useMutation, useQueryClient } from '@tanstack/react-query';
import { resourceKeys } from '../../resources/hooks/resourceKeys';
import { cancelReservation } from '../api';
import type { CancelReservationInput } from '../types';
import { reservationKeys } from './reservationKeys';

/**
 * Anulează o rezervare (`POST /reservations/{id}/cancel`). După succes reîncarcă rezervările și
 * calendarul resursei și invalidează rezultatele filtrate după disponibilitate în catalog.
 */
export function useCancelReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: CancelReservationInput }) =>
      cancelReservation(id, input),
    onSuccess: async (reservation) => {
      const catalogLists = resourceKeys.lists();
      const invalidations = [
        queryClient.invalidateQueries({ queryKey: reservationKeys.all }),
        queryClient.invalidateQueries({
          queryKey: catalogLists,
          predicate: ({ queryKey }) => {
            const filters = queryKey[catalogLists.length];
            return (
              typeof filters === 'object' &&
              filters !== null &&
              'disponibilLa' in filters &&
              Boolean(filters.disponibilLa)
            );
          },
        }),
      ];
      if (reservation.resursaId !== undefined) {
        invalidations.push(
          queryClient.invalidateQueries({
            queryKey: resourceKeys.availability(reservation.resursaId),
          }),
        );
      }
      await Promise.all(invalidations);
    },
  });
}
