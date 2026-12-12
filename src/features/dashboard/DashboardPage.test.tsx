import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import dayjs from 'dayjs';
import { routes } from '../../routes/routes';
import { renderWithProviders } from '../../test/renderWithProviders';
import { getNotifications } from '../notifications/api';
import { checkInReservation, getGrants, getMyReservations } from '../reservations/api';
import type { Reservation } from '../reservations/types';
import { getResource, getResources } from '../resources/api';

vi.mock('../reservations/api');
vi.mock('../resources/api');

it('afișează datele personale și permite check-in din dashboard', async () => {
  const reservation: Reservation = {
    id: 21,
    resursaId: 7,
    start: dayjs().subtract(2, 'minute').toISOString(),
    sfarsit: dayjs().add(1, 'hour').toISOString(),
    stare: 'Aprobata',
  };
  vi.mocked(getMyReservations).mockImplementation(async ({ stare }) => ({
    page: 0,
    size: 20,
    total: stare === 'Aprobata' ? 1 : 0,
    items: stare === 'Aprobata' ? [reservation] : [],
  }));
  vi.mocked(getResources).mockImplementation(async ({ disponibilLa }) => ({
    total: disponibilLa ? 18 : 64,
    items: [],
  }));
  vi.mocked(getResource).mockResolvedValue({ id: 7, denumire: 'Braț robotic UR5' });
  vi.mocked(getGrants).mockResolvedValue([
    { id: 1, cod: 'PN-III', oreRamase: 42, oreAlocate: 120, oreConsumate: 78 },
  ]);
  vi.mocked(getNotifications).mockResolvedValue([
    { id: 3, mesaj: 'Cerere aprobată', tip: 'SchimbareStare' },
  ]);
  vi.mocked(checkInReservation).mockResolvedValue({ ...reservation, stare: 'Activa' });

  renderWithProviders(routes, '/');

  expect(await screen.findByRole('heading', { name: /Bună, Andrei/ })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Rezervare nouă' })).toHaveAttribute(
    'href',
    '/resources',
  );
  expect(await screen.findByText('Cerere aprobată')).toBeVisible();
  expect(await screen.findByText('42 h')).toBeVisible();
  expect(await screen.findByText('din 64 în catalog')).toBeVisible();
  const upcoming = screen
    .getByRole('heading', { name: 'Rezervările mele următoare' })
    .closest('section');
  expect(upcoming).not.toBeNull();
  expect(await within(upcoming!).findByText('Braț robotic UR5')).toBeVisible();

  await userEvent.click(screen.getByRole('button', { name: 'Check-in' }));

  expect(checkInReservation).toHaveBeenCalledWith(21);
  expect(await screen.findByText('Check-in efectuat. Rezervarea este acum activă.')).toBeVisible();
});
