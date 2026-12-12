import { useQueries } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { getMyReservations } from '../reservations/api';
import { reservationKeys } from '../reservations/hooks/reservationKeys';
import type { ReservationStatus } from '../reservations/types';

export const DASHBOARD_RESERVATION_LIMIT = 4;
const PAGE_SIZE = 20;
const STATUSES = [
  'Activa',
  'Aprobata',
  'InAsteptareCoordonator',
  'InAsteptareLaborator',
] as const satisfies readonly ReservationStatus[];

async function loadStatus(stare: ReservationStatus, from: string) {
  const params = { stare, from, size: PAGE_SIZE };
  const first = await getMyReservations({ ...params, page: 0 });
  const total = first.total ?? first.items?.length ?? 0;
  const lastPage = Math.max(0, Math.ceil(total / PAGE_SIZE) - 1);
  // API-ul sortează descrescător. Ultima pagină conține rezervările care încep cel mai curând.
  const last = lastPage === 0 ? first : await getMyReservations({ ...params, page: lastPage });
  const items = last.items ?? [];
  if (items.length >= DASHBOARD_RESERVATION_LIMIT || lastPage === 0) {
    return { total, items };
  }
  const previous =
    lastPage === 1 ? first : await getMyReservations({ ...params, page: lastPage - 1 });
  return { total, items: [...items, ...(previous.items ?? [])] };
}

export function useDashboardReservations(now: Date) {
  const from = dayjs(now).startOf('minute').toISOString();
  const results = useQueries({
    queries: STATUSES.map((status) => ({
      queryKey: [...reservationKeys.lists(), 'dashboard', status, from],
      queryFn: () => loadStatus(status, from),
      gcTime: 60_000,
    })),
  });
  const [active, approved, pendingGrant, pendingLab] = results;
  const isPending = results.some((result) => result.isPending);
  const isError = results.some((result) => result.isError);
  const items = results
    .flatMap((result) => result.data?.items ?? [])
    .sort((a, b) => dayjs(a.start).valueOf() - dayjs(b.start).valueOf());
  const pending =
    pendingGrant.data && pendingLab.data
      ? pendingGrant.data.total + pendingLab.data.total
      : undefined;
  return {
    active: active.data?.total,
    approved: approved.data?.total,
    pending,
    items,
    isPending,
    isError,
  };
}
