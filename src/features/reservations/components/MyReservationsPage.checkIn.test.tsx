import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import dayjs from 'dayjs';
import { httpError } from '../../../api/testUtils';
import { routes } from '../../../routes/routes';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { getResource } from '../../resources/api';
import { checkInReservation, getMyReservations } from '../api';
import type { Reservation, ReservationStatus } from '../types';

vi.mock('../api');
vi.mock('../../resources/api');

const RESOURCE_NAMES: Record<number, string> = {
  1: 'Braț robotic UR5',
  2: 'Osciloscop Rigol',
  4: 'Placă DigiLab',
  5: 'Imprimantă 3D Prusa MK4',
};

/** O rezervare a utilizatorului de test, cu startul la `minutesFromNow` minute de acum. */
function reservation(
  id: number,
  resursaId: number,
  stare: ReservationStatus,
  minutesFromNow: number,
): Reservation {
  const start = dayjs().add(minutesFromNow, 'minute').second(0).millisecond(0);
  return {
    id,
    resursaId,
    grantId: 1,
    solicitantId: 6,
    stare,
    start: start.toISOString(),
    sfarsit: start.add(1, 'hour').toISOString(),
    oreSolicitate: 1,
  };
}

/** Aprobată, începe peste 10 minute: fereastra de check-in este deschisă. */
const STARTING_SOON = reservation(11, 1, 'Aprobata', 10);
/** Aprobată, a început acum 20 de minute: check-in-ul este încă permis. */
const STARTED = reservation(12, 2, 'Aprobata', -20);
/** Aprobată, dar începe peste două ore: prea devreme. */
const LATER = reservation(13, 4, 'Aprobata', 120);
/** Începe peste 5 minute, dar nu este aprobată. */
const PENDING = reservation(14, 5, 'InAsteptareLaborator', 5);

function checkInButton(resourceName: string) {
  const row = screen.getByText(resourceName).closest('tr') as HTMLElement;
  return within(row).queryByRole('button', { name: /^Check-in la rezervarea/ });
}

async function openPage() {
  const user = userEvent.setup();
  renderWithProviders(routes, '/reservations');
  await screen.findByText('Imprimantă 3D Prusa MK4');
  return user;
}

describe('MyReservationsPage – check-in (TO-46)', () => {
  beforeEach(() => {
    vi.mocked(getMyReservations).mockResolvedValue({
      page: 0,
      size: 20,
      total: 4,
      items: [STARTING_SOON, STARTED, LATER, PENDING],
    });
    vi.mocked(getResource).mockImplementation((id) =>
      Promise.resolve({ id, denumire: RESOURCE_NAMES[id] }),
    );
  });

  it('arată Check-in doar la rezervările aprobate aflate în fereastra de check-in', async () => {
    await openPage();

    expect(checkInButton('Braț robotic UR5')).toBeInTheDocument();
    expect(checkInButton('Osciloscop Rigol')).toBeInTheDocument();
    expect(checkInButton('Placă DigiLab')).not.toBeInTheDocument();
    expect(checkInButton('Imprimantă 3D Prusa MK4')).not.toBeInTheDocument();
  });

  it('afișează anularea automată fără reload după următoarea rulare a schedulerului', async () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-12-12T10:29:00Z'));
      const approved = reservation(21, 1, 'Aprobata', -29);
      const schedulerRun = dayjs().add(75, 'second');
      vi.mocked(getMyReservations).mockImplementation(async () => ({
        page: 0,
        size: 20,
        total: 1,
        items: [
          { ...approved, stare: dayjs().isBefore(schedulerRun) ? 'Aprobata' : 'AnulataAutomat' },
        ],
      }));

      renderWithProviders(routes, '/reservations');
      await act(() => vi.advanceTimersByTimeAsync(20));
      await act(() => vi.advanceTimersByTimeAsync(20));
      await act(() => vi.advanceTimersByTimeAsync(20));
      expect(screen.getByText('Aprobată')).toBeInTheDocument();
      expect(checkInButton('Braț robotic UR5')).toBeInTheDocument();

      await act(() => vi.advanceTimersByTimeAsync(60_000));
      expect(checkInButton('Braț robotic UR5')).not.toBeInTheDocument();
      expect(screen.getByText('Aprobată')).toBeInTheDocument();

      await act(() => vi.advanceTimersByTimeAsync(31_000));
      expect(screen.getByText('Anulată automat')).toBeInTheDocument();
      const callsAfterCancellation = vi.mocked(getMyReservations).mock.calls.length;

      await act(() => vi.advanceTimersByTimeAsync(90_000));
      expect(getMyReservations).toHaveBeenCalledTimes(callsAfterCancellation);
    } finally {
      vi.useRealTimers();
    }
  });

  it('face check-in și reîncarcă lista', async () => {
    vi.mocked(checkInReservation).mockResolvedValue({ ...STARTING_SOON, stare: 'Activa' });
    const user = await openPage();
    const listCallsBefore = vi.mocked(getMyReservations).mock.calls.length;

    await user.click(checkInButton('Braț robotic UR5') as HTMLElement);

    await waitFor(() => expect(checkInReservation).toHaveBeenCalledWith(11));
    expect(
      await screen.findByText('Check-in efectuat. Rezervarea este acum activă.'),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(vi.mocked(getMyReservations).mock.calls.length).toBeGreaterThan(listCallsBefore),
    );
  });

  it('dezactivează butonul cât timp check-in-ul este în curs', async () => {
    vi.mocked(checkInReservation).mockReturnValue(new Promise(() => {}));
    const user = await openPage();

    await user.click(checkInButton('Osciloscop Rigol') as HTMLElement);

    await waitFor(() => expect(checkInButton('Osciloscop Rigol')).toBeDisabled());
    expect(checkInButton('Braț robotic UR5')).toBeEnabled();
    expect(checkInReservation).toHaveBeenCalledTimes(1);
  });

  it('afișează motivul trimis de backend când check-in-ul e refuzat (409)', async () => {
    vi.mocked(checkInReservation).mockRejectedValue(
      httpError(409, {
        code: 'CHECK_IN_EXPIRAT',
        message: 'Fereastra de check-in s-a închis la 30 de minute după începutul rezervării.',
      }),
    );
    const user = await openPage();

    await user.click(checkInButton('Osciloscop Rigol') as HTMLElement);

    expect(
      await screen.findByText(
        'Fereastra de check-in s-a închis la 30 de minute după începutul rezervării.',
      ),
    ).toBeInTheDocument();
  });
});
