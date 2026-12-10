import dayjs from 'dayjs';
import { getHttpStatus, toApiError } from '../../../api/client';
import type { Reservation, ReservationStatus } from '../types';

/** Stările din care solicitantul își poate anula rezervarea (ca în backend). */
export const CANCELLABLE_STATUSES: ReadonlySet<ReservationStatus> = new Set<ReservationStatus>([
  'InAsteptareCoordonator',
  'InAsteptareLaborator',
  'Aprobata',
]);

/** Check-in-ul se deschide cu atâtea minute înainte de start (ca în backend, TO-7). */
export const CHECK_IN_OPENS_BEFORE_MINUTES = 15;

/**
 * Check-in-ul se închide la atâtea minute după start; după aceea, rezervarea aprobată se anulează
 * automat (ca în backend, TO-7).
 */
export const CHECK_IN_CLOSES_AFTER_MINUTES = 30;

/** Etichetele nivelurilor de aprobare. */
export const APPROVAL_LEVEL_LABELS: Record<1 | 2, string> = {
  1: 'Coordonator grant',
  2: 'Responsabil laborator',
};

/**
 * `true` dacă rezervarea poate fi anulată acum: e în așteptare sau aprobată și nu a început.
 * Backend-ul verifică din nou; aici doar se ascunde butonul când anularea sigur nu e permisă.
 */
export function canCancel(reservation: Reservation, now: Date = new Date()): boolean {
  return (
    reservation.stare !== undefined &&
    CANCELLABLE_STATUSES.has(reservation.stare) &&
    reservation.start !== undefined &&
    dayjs(reservation.start).isAfter(now)
  );
}

/**
 * `true` dacă solicitantul poate face check-in acum: rezervarea e aprobată, iar ora curentă e între
 * {@link CHECK_IN_OPENS_BEFORE_MINUTES} minute înainte de start și
 * {@link CHECK_IN_CLOSES_AFTER_MINUTES} minute după start (exclusiv). Backend-ul verifică din nou.
 */
export function canCheckIn(reservation: Reservation, now: Date = new Date()): boolean {
  if (reservation.stare !== 'Aprobata' || reservation.start === undefined) {
    return false;
  }
  const start = dayjs(reservation.start);
  return (
    !dayjs(now).isBefore(start.subtract(CHECK_IN_OPENS_BEFORE_MINUTES, 'minute')) &&
    dayjs(now).isBefore(start.add(CHECK_IN_CLOSES_AFTER_MINUTES, 'minute'))
  );
}

/** Mesajul afișat când check-in-ul nu reușește. */
export function checkInErrorMessage(error: unknown): string {
  switch (getHttpStatus(error)) {
    case 403:
      return 'Poți face check-in doar la rezervările tale.';
    case 404:
      return 'Rezervarea nu mai există.';
    default:
      // 409: backend-ul explică motivul (prea devreme, fereastra s-a închis, anulată automat).
      return toApiError(error).message;
  }
}

/** Mesajul afișat când anularea nu reușește. */
export function cancelErrorMessage(error: unknown): string {
  switch (getHttpStatus(error)) {
    case 403:
      return 'Poți anula doar rezervările tale.';
    case 404:
      return 'Rezervarea nu mai există.';
    default:
      // 409: backend-ul explică motivul (a început deja, starea nu mai permite anularea).
      return toApiError(error).message;
  }
}
