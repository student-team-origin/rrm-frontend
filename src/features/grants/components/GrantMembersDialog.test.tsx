import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { httpError } from '../../../api/testUtils';
import { routes } from '../../../routes/routes';
import { GRANT_COORDINATOR_USER } from '../../../test/authenticatedUser';
import { GRANT_TE, mockGrantApis } from '../../../test/grantFixtures';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { getCurrentUser } from '../../auth/api';
import { getUsers } from '../../users/api';
import { addGrantMember, getGrantMembers, removeGrantMember } from '../api';

vi.mock('../api');
vi.mock('../../reservations/api');
vi.mock('../../users/api');

async function openMembers() {
  const user = userEvent.setup();
  renderWithProviders(routes, '/grants');
  await user.click(
    await screen.findByRole('button', { name: `Membrii grantului ${GRANT_TE.cod}` }),
  );
  const dialog = screen.getByRole('dialog', { name: `Membrii grantului ${GRANT_TE.cod}` });
  await within(dialog).findByText('Andrei Popescu');
  return { user, dialog };
}

async function selectUser(user: ReturnType<typeof userEvent.setup>, dialog: HTMLElement) {
  await user.type(within(dialog).getByRole('combobox', { name: 'Caută utilizator' }), 'mar');
  await user.click(
    await screen.findByRole('option', { name: 'Maria Ionescu (maria.ionescu@student.usv.ro)' }),
  );
}

describe('GrantMembersDialog', () => {
  beforeEach(() => {
    vi.mocked(getCurrentUser).mockResolvedValue(GRANT_COORDINATOR_USER);
    mockGrantApis();
  });

  it('afișează membrii grantului coordonatorului', async () => {
    const { dialog } = await openMembers();

    expect(getGrantMembers).toHaveBeenCalledWith(2);
    expect(within(dialog).getByText('Ștefan Rusu')).toBeInTheDocument();
    expect(within(dialog).getByText('Membru din 2 Mart. 2026')).toBeInTheDocument();
  });

  it('caută un utilizator, îl adaugă și reîncarcă membrii', async () => {
    vi.mocked(addGrantMember).mockResolvedValue({
      utilizatorId: 7,
      nume: 'Maria Ionescu',
      dataAderare: '2026-12-10',
    });
    const { user, dialog } = await openMembers();
    const membersCallsBefore = vi.mocked(getGrantMembers).mock.calls.length;

    await selectUser(user, dialog);
    // Membrii existenți nu apar printre rezultate.
    expect(getUsers).toHaveBeenCalledWith({ q: 'mar', size: 10 });
    await user.click(within(dialog).getByRole('button', { name: 'Adaugă' }));

    await waitFor(() => expect(addGrantMember).toHaveBeenCalledWith(2, { utilizatorId: 7 }));
    expect(
      await within(dialog).findByText('Maria Ionescu a fost adăugat în grant.'),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(vi.mocked(getGrantMembers).mock.calls.length).toBeGreaterThan(membersCallsBefore),
    );
  });

  it('nu propune utilizatorii care sunt deja membri', async () => {
    const { user, dialog } = await openMembers();

    await user.type(within(dialog).getByRole('combobox', { name: 'Caută utilizator' }), 'and');

    expect(await screen.findByRole('option', { name: /^Maria Ionescu/ })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /^Andrei Popescu/ })).not.toBeInTheDocument();
  });

  it('afișează eroarea 409 când utilizatorul e deja membru', async () => {
    vi.mocked(addGrantMember).mockRejectedValue(
      httpError(409, {
        code: 'MEMBRU_EXISTENT',
        message: 'Utilizatorul este deja membru al grantului.',
      }),
    );
    const { user, dialog } = await openMembers();
    await selectUser(user, dialog);

    await user.click(within(dialog).getByRole('button', { name: 'Adaugă' }));

    expect(
      await within(dialog).findByText('Utilizatorul este deja membru al grantului.'),
    ).toBeInTheDocument();
  });

  it('elimină un membru doar după confirmare', async () => {
    vi.mocked(removeGrantMember).mockResolvedValue();
    const { user, dialog } = await openMembers();

    await user.click(within(dialog).getByRole('button', { name: 'Elimină Andrei Popescu' }));
    const confirm = screen.getByRole('dialog', { name: 'Elimină membrul' });
    expect(confirm).toHaveTextContent('Sigur îl elimini pe Andrei Popescu din grantul TE-2026-14?');
    await user.click(within(confirm).getByRole('button', { name: 'Renunță' }));
    expect(removeGrantMember).not.toHaveBeenCalled();

    await user.click(within(dialog).getByRole('button', { name: 'Elimină Andrei Popescu' }));
    await user.click(
      within(screen.getByRole('dialog', { name: 'Elimină membrul' })).getByRole('button', {
        name: 'Elimină',
      }),
    );

    await waitFor(() => expect(removeGrantMember).toHaveBeenCalledWith(2, 6));
    expect(
      await within(dialog).findByText('Andrei Popescu a fost eliminat din grant.'),
    ).toBeInTheDocument();
  });
});
