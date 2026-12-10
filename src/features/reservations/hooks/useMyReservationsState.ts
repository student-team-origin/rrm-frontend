import { useMemo, useState } from 'react';
import type { Reservation, ReservationListParams, ReservationStatus } from '../types';

/** Numărul implicit de rezervări pe pagină. */
export const DEFAULT_PAGE_SIZE = 20;

/** Mesajul afișat în Snackbar după o acțiune (anulare, check-in). */
export type ReservationFeedback = { message: string; severity: 'success' | 'error' };

/** Rezervarea pentru care e deschisă confirmarea anulării. */
export type CancelTarget = { reservation: Reservation; resourceName?: string };

/**
 * Starea locală a paginii „Rezervările mele”: filtrul de stare, paginarea, dialogurile deschise
 * (detaliu, anulare) și mesajul de după o acțiune (anulare, check-in). Orice schimbare de filtru revine la prima pagină.
 */
export function useMyReservationsState() {
  const [status, setStatusState] = useState<ReservationStatus>();
  const [page, setPage] = useState(0);
  const [size, setSizeState] = useState(DEFAULT_PAGE_SIZE);
  const [detailId, setDetailId] = useState<number>();
  const [cancelTarget, setCancelTarget] = useState<CancelTarget>();
  const [feedback, setFeedback] = useState<ReservationFeedback>();

  const params = useMemo<ReservationListParams>(
    () => ({ ...(status ? { stare: status } : {}), page, size }),
    [status, page, size],
  );

  return {
    status,
    page,
    size,
    params,
    detailId,
    cancelTarget,
    feedback,
    setStatus: (value: ReservationStatus | undefined) => {
      setStatusState(value);
      setPage(0);
    },
    setPage,
    setSize: (value: number) => {
      setSizeState(value);
      setPage(0);
    },
    openDetail: (reservation: Reservation) => setDetailId(reservation.id),
    closeDetail: () => setDetailId(undefined),
    openCancel: (reservation: Reservation, resourceName?: string) =>
      setCancelTarget({ reservation, resourceName }),
    closeCancel: () => setCancelTarget(undefined),
    /** După anulare: închide dialogurile și afișează confirmarea. */
    notifyCancelled: () => {
      setCancelTarget(undefined);
      setDetailId(undefined);
      setFeedback({
        message: 'Rezervarea a fost anulată. Intervalul a fost eliberat.',
        severity: 'success',
      });
    },
    /** Afișează un mesaj după o acțiune din rând (ex. check-in). */
    notify: (message: string, severity: ReservationFeedback['severity']) =>
      setFeedback({ message, severity }),
    clearFeedback: () => setFeedback(undefined),
  };
}
