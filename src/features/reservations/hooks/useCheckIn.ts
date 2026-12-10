import { useMutation, useQueryClient } from '@tanstack/react-query';
import { checkInReservation } from '../api';
import { reservationKeys } from './reservationKeys';

/**
 * Check-in la o rezervare (`POST /reservations/{id}/check-in`). După succes reîncarcă rezervările,
 * ca starea „Activă” și momentul check-in-ului să apară imediat. Intervalul resursei rămâne ocupat,
 * deci calendarul nu se reîncarcă.
 */
export function useCheckIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => checkInReservation(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: reservationKeys.all }),
  });
}
