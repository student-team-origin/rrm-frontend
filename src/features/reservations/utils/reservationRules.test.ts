import { httpError } from '../../../api/testUtils';
import type { Reservation, ReservationStatus } from '../types';
import { cancelErrorMessage, canCancel, canCheckIn, checkInErrorMessage } from './reservationRules';

const NOW = new Date('2026-11-15T10:00:00Z');

function reservation(stare: ReservationStatus, start: string): Reservation {
  return { id: 1, stare, start, sfarsit: '2026-11-20T12:00:00Z' };
}

describe('canCancel', () => {
  it.each<ReservationStatus>(['InAsteptareCoordonator', 'InAsteptareLaborator', 'Aprobata'])(
    'permite anularea în starea %s, înainte de start',
    (stare) => {
      expect(canCancel(reservation(stare, '2026-11-15T10:01:00Z'), NOW)).toBe(true);
    },
  );

  it.each<ReservationStatus>(['Activa', 'Finalizata', 'Respinsa', 'Anulata', 'AnulataAutomat'])(
    'nu permite anularea în starea %s',
    (stare) => {
      expect(canCancel(reservation(stare, '2026-11-20T10:00:00Z'), NOW)).toBe(false);
    },
  );

  it('nu permite anularea la start sau după', () => {
    expect(canCancel(reservation('Aprobata', '2026-11-15T10:00:00Z'), NOW)).toBe(false);
    expect(canCancel(reservation('Aprobata', '2026-11-15T09:00:00Z'), NOW)).toBe(false);
  });
});

describe('cancelErrorMessage', () => {
  it('folosește mesajul backend-ului la 409', () => {
    const error = httpError(409, {
      code: 'ANULARE_NEPERMISA',
      message: 'Nu mai poate fi anulată.',
    });
    expect(cancelErrorMessage(error)).toBe('Nu mai poate fi anulată.');
  });

  it('are mesaje fixe pentru 403 și 404', () => {
    expect(cancelErrorMessage(httpError(403, { code: 'X', message: 'x' }))).toBe(
      'Poți anula doar rezervările tale.',
    );
    expect(cancelErrorMessage(httpError(404, { code: 'X', message: 'x' }))).toBe(
      'Rezervarea nu mai există.',
    );
  });
});

describe('canCheckIn', () => {
  it.each([
    ['cu 15 minute înainte de start', '2026-11-15T10:15:00Z'],
    ['la start', '2026-11-15T10:00:00Z'],
    ['cu 29 de minute după start', '2026-11-15T09:31:00Z'],
  ])('permite check-in-ul unei rezervări aprobate %s', (_, start) => {
    expect(canCheckIn(reservation('Aprobata', start), NOW)).toBe(true);
  });

  it('nu permite check-in-ul mai devreme de 15 minute sau la 30 de minute după start', () => {
    expect(canCheckIn(reservation('Aprobata', '2026-11-15T10:16:00Z'), NOW)).toBe(false);
    expect(canCheckIn(reservation('Aprobata', '2026-11-15T09:30:00Z'), NOW)).toBe(false);
  });

  it.each<ReservationStatus>(['InAsteptareLaborator', 'Activa', 'AnulataAutomat'])(
    'nu permite check-in-ul în starea %s',
    (stare) => {
      expect(canCheckIn(reservation(stare, '2026-11-15T10:05:00Z'), NOW)).toBe(false);
    },
  );
});

describe('checkInErrorMessage', () => {
  it('folosește mesajul backend-ului la 409 și un mesaj clar la 403', () => {
    expect(
      checkInErrorMessage(
        httpError(409, { code: 'CHECK_IN_PREA_DEVREME', message: 'Prea devreme.' }),
      ),
    ).toBe('Prea devreme.');
    expect(checkInErrorMessage(httpError(403, { code: 'X', message: 'Forbidden' }))).toBe(
      'Poți face check-in doar la rezervările tale.',
    );
  });
});
