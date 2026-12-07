import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../api';
import { NotificationsPanel } from './NotificationsPanel';

describe('NotificationsPanel', () => {
  it('afișează numărul mesajelor necitite și îl actualizează după citire', async () => {
    let firstRead = false;
    let allRead = false;
    vi.mocked(getNotifications).mockImplementation(async () => [
      { id: 21, mesaj: 'Rezervarea a fost aprobată.', citita: firstRead || allRead },
      { id: 22, mesaj: 'Rezervarea începe în curând.', citita: allRead },
    ]);
    vi.mocked(markNotificationRead).mockImplementation(async () => {
      firstRead = true;
    });
    vi.mocked(markAllNotificationsRead).mockImplementation(async () => {
      allRead = true;
    });

    renderWithProviders([{ path: '/', element: <NotificationsPanel userId={8} /> }]);
    await userEvent.click(await screen.findByRole('button', { name: 'Notificări (2 necitite)' }));
    const panel = within(await screen.findByRole('dialog', { name: 'Notificări' }));
    expect(panel.getByText('Rezervarea a fost aprobată.')).toBeVisible();

    const approval = within(panel.getByText('Rezervarea a fost aprobată.').closest('li')!);
    await userEvent.click(approval.getByRole('button', { name: 'Marchează ca citită' }));
    expect(markNotificationRead).toHaveBeenCalledWith(21);
    await waitFor(() => expect(approval.queryByRole('button')).not.toBeInTheDocument());

    await userEvent.click(panel.getByRole('button', { name: 'Marchează toate ca citite' }));
    expect(markAllNotificationsRead).toHaveBeenCalledTimes(1);
    await userEvent.click(panel.getByRole('button', { name: 'Închide notificările' }));
    expect(await screen.findByRole('button', { name: 'Notificări' })).toBeVisible();
  });
});
