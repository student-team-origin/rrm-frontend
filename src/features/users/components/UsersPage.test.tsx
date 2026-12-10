import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { routes } from '../../../routes/routes';
import { ADMIN_USER, TEST_USER } from '../../../test/authenticatedUser';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { USERS, mockScopeOptions } from '../../../test/userFixtures';
import { getCurrentUser } from '../../auth/api';
import { getUsers } from '../api';

vi.mock('../api');
vi.mock('../../reservations/api');
vi.mock('../../resources/api');

function lastListParams() {
  return vi.mocked(getUsers).mock.lastCall?.[0];
}

async function openUsersPage() {
  const user = userEvent.setup();
  renderWithProviders(routes, '/admin/users');
  await screen.findByText('Ana Rusu');
  return user;
}

describe('UsersPage', () => {
  beforeEach(() => {
    vi.mocked(getCurrentUser).mockResolvedValue(ADMIN_USER);
    vi.mocked(getUsers).mockResolvedValue({ page: 0, size: 20, total: 3, items: USERS });
    mockScopeOptions();
  });

  it('afișează utilizatorii cu rolurile (inclusiv scopul) și starea contului', async () => {
    await openUsersPage();

    expect(screen.getByRole('heading', { name: 'Utilizatori', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('3 utilizatori')).toBeInTheDocument();
    expect(screen.getByText('ana.rusu@student.usv.ro')).toBeInTheDocument();
    expect(
      await screen.findByText('Responsabil laborator · Laborator Robotică'),
    ).toBeInTheDocument();
    expect(await screen.findByText('Coordonator grant · PN-III-P4-2026')).toBeInTheDocument();

    const elenaRow = screen.getByText('Elena Marin').closest('tr') as HTMLElement;
    expect(within(elenaRow).getByText('Inactiv')).toBeInTheDocument();
    expect(within(elenaRow).getByRole('button', { name: 'Activează Elena Marin' })).toBeVisible();
    expect(lastListParams()).toEqual({ page: 0, size: 20 });
  });

  it('caută după nume / e-mail, filtrează după rol și resetează filtrele', async () => {
    const user = await openUsersPage();

    await user.type(screen.getByRole('textbox', { name: 'Caută' }), 'mihai');
    await waitFor(() => expect(lastListParams()).toEqual({ q: 'mihai', page: 0, size: 20 }));

    await user.click(screen.getByRole('combobox', { name: /^Rol/ }));
    await user.click(await screen.findByRole('option', { name: 'Responsabil laborator' }));
    await waitFor(() =>
      expect(lastListParams()).toEqual({
        q: 'mihai',
        rol: 'ResponsabilLaborator',
        page: 0,
        size: 20,
      }),
    );

    await user.click(screen.getByRole('button', { name: 'Resetează' }));
    await waitFor(() => expect(lastListParams()).toEqual({ page: 0, size: 20 }));
    expect(screen.getByRole('textbox', { name: 'Caută' })).toHaveValue('');
  });

  it('trece la pagina următoare', async () => {
    vi.mocked(getUsers).mockResolvedValue({ page: 0, size: 20, total: 45, items: USERS });
    const user = await openUsersPage();

    await user.click(screen.getByRole('button', { name: 'Pagina următoare' }));

    await waitFor(() => expect(lastListParams()).toEqual({ page: 1, size: 20 }));
  });

  it('arată un mesaj clar dacă lista nu se poate încărca', async () => {
    vi.mocked(getUsers).mockRejectedValue(new Error('rețea'));
    renderWithProviders(routes, '/admin/users');

    expect(await screen.findByText(/Utilizatorii nu au putut fi încărcați/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reîncearcă' })).toBeInTheDocument();
  });

  it('Administratorul are intrarea Utilizatori în meniu', async () => {
    const user = await openUsersPage();

    await user.click(screen.getByRole('button', { name: 'Deschide meniul' }));

    expect(await screen.findByRole('link', { name: 'Utilizatori' })).toHaveAttribute(
      'href',
      '/admin/users',
    );
  });

  it('Studentul nu vede intrarea din meniu, iar /admin/users afișează „Nu ai acces”', async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(TEST_USER);
    const user = userEvent.setup();
    renderWithProviders(routes, '/admin/users');

    expect(await screen.findByText(/Nu ai acces/)).toBeInTheDocument();
    expect(getUsers).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Deschide meniul' }));
    expect(await screen.findByRole('link', { name: 'Catalog resurse' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Utilizatori' })).not.toBeInTheDocument();
  });
});
