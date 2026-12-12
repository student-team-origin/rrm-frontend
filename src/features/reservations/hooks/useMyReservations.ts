import { keepPreviousData, useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { getMyReservations } from '../api';
import type { ReservationListParams } from '../types';
import { CHECK_IN_CLOSES_AFTER_MINUTES } from '../utils/reservationRules';
import { reservationKeys } from './reservationKeys';

const CHECK_IN_REFRESH_MS = 30_000;
const MAX_TIMEOUT_MS = 2 ** 31 - 1;

/**
 * Pagina curentă din „Rezervările mele”, pentru filtrele și paginarea date. La schimbarea
 * filtrelor păstrează datele anterioare cât timp se încarcă noile date.
 */
export function useMyReservations(params: ReservationListParams) {
  return useQuery({
    queryKey: reservationKeys.list(params),
    queryFn: () => getMyReservations(params),
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
    refetchInterval: ({ state }) => {
      const now = Date.now();
      let nextRefresh = Infinity;
      for (const reservation of state.data?.items ?? []) {
        if (reservation.stare !== 'Aprobata' || !reservation.start) continue;
        const deadline = dayjs(reservation.start).add(CHECK_IN_CLOSES_AFTER_MINUTES, 'minute');
        if (deadline.isValid()) {
          nextRefresh = Math.min(nextRefresh, Math.max(CHECK_IN_REFRESH_MS, deadline.diff(now)));
        }
      }
      // După termen, backendul poate avea nevoie de încă o rulare a schedulerului.
      return Number.isFinite(nextRefresh) ? Math.min(nextRefresh, MAX_TIMEOUT_MS) : false;
    },
  });
}
