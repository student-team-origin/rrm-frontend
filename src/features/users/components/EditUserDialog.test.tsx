import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { httpError } from '../../../api/testUtils';
import { routes } from '../../../routes/routes';
import { ADMIN_USER } from '../../../test/authenticatedUser';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { ANA, USERS, mockScopeOptions } from '../../../test/userFixtures';
import { getCurrentUser } from '../../auth/api';
import { getUsers, updateUser } from '../api';

vi.mock('../api');
vi.mock('../../reservations/api');
vi.mock('../../resources/api');

async function openUsersPage() {
  const user = userEvent.setup();
  renderWithProviders(routes, '/admin/users');
  await screen.findByText('Ana Rusu');
  return user;
}

describe('Editarea și activarea / dezactivarea unui cont', () => {
  beforeEach(() => {
    vi.mocked(getCurrentUser).mockResolvedValue(ADMIN_USER);
    vi.mocked(getUsers).mockResolvedValue({ page: 0, size: 20, total: 3, items: USERS });
    mockScopeOptions();
  });

  it('schimbă numele utilizatorului (PATCH)', async () => {
    vi.mocked(updateUser).mockResolvedValue({ ...ANA, nume: 'Ana Maria Rusu' });
    const user = await openUsersPage();
    await user.click(screen.getByRole('button', { name: 'Editează Ana Rusu' }));
    const dialog = screen.getByRole('dialog');
    const name = within(dialog).getByRole('textbox', { name: 'Nume' });
    expect(name).toHaveValue('Ana Rusu');

    await user.clear(name);
    await user.type(name, 'Ana Maria Rusu');
    await user.click(within(dialog).getByRole('button', { name: 'Salvează' }));

    await waitFor(() => expect(updateUser).toHaveBeenCalledWith(21, { nume: 'Ana Maria Rusu' }));
    expect(await screen.findByText('Utilizatorul a fost actualizat.')).toBeInTheDocument();
  });

  it('nu salvează un nume gol', async () => {
    const user = await openUsersPage();
    await user.click(screen.getByRole('button', { name: 'Editează Ana Rusu' }));
    const dialog = screen.getByRole('dialog');

    await user.clear(within(dialog).getByRole('textbox', { name: 'Nume' }));
    await user.click(within(dialog).getByRole('button', { name: 'Salvează' }));

    expect(await within(dialog).findByText('Numele este obligatoriu.')).toBeInTheDocument();
    expect(updateUser).not.toHaveBeenCalled();
  });

  it('dezactivarea cere confirmare', async () => {
    vi.mocked(updateUser).mockResolvedValue({ ...ANA, activ: false });
    const user = await openUsersPage();

    await user.click(screen.getByRole('button', { name: 'Dezactivează Ana Rusu' }));
    expect(screen.getByRole('dialog')).toHaveTextContent(
      'Sigur dezactivezi contul lui „Ana Rusu”?',
    );
    await user.click(screen.getByRole('button', { name: 'Renunță' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(updateUser).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Dezactivează Ana Rusu' }));
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Dezactivează' }),
    );

    await waitFor(() => expect(updateUser).toHaveBeenCalledWith(21, { activ: false }));
    expect(await screen.findByText('Contul lui „Ana Rusu” a fost dezactivat.')).toBeInTheDocument();
  });

  it('afișează motivul 409 când dezactivarea e refuzată', async () => {
    vi.mocked(updateUser).mockRejectedValue(
      httpError(409, {
        code: 'AUTO_DEZACTIVARE_INTERZISA',
        message: 'Nu poți dezactiva propriul cont.',
      }),
    );
    const user = await openUsersPage();
    await user.click(screen.getByRole('button', { name: 'Dezactivează Ana Rusu' }));
    const dialog = screen.getByRole('dialog');

    await user.click(within(dialog).getByRole('button', { name: 'Dezactivează' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Nu poți dezactiva propriul cont.',
    );
  });

  it('reactivează direct un cont inactiv', async () => {
    vi.mocked(updateUser).mockResolvedValue({ ...USERS[2], activ: true });
    const user = await openUsersPage();

    await user.click(screen.getByRole('button', { name: 'Activează Elena Marin' }));

    await waitFor(() => expect(updateUser).toHaveBeenCalledWith(3, { activ: true }));
    expect(
      await screen.findByText('Contul lui „Elena Marin” este din nou activ.'),
    ).toBeInTheDocument();
  });
});
