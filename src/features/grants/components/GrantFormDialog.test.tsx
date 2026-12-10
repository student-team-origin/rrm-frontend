import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { httpError } from '../../../api/testUtils';
import { routes } from '../../../routes/routes';
import { ADMIN_USER } from '../../../test/authenticatedUser';
import { GRANT_PN, mockGrantApis } from '../../../test/grantFixtures';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { getCurrentUser } from '../../auth/api';
import { getGrants } from '../../reservations/api';
import { getUsers } from '../../users/api';
import { createGrant, updateGrant } from '../api';

vi.mock('../api');
vi.mock('../../reservations/api');
vi.mock('../../users/api');

type User = ReturnType<typeof userEvent.setup>;

async function openPage() {
  const user = userEvent.setup();
  renderWithProviders(routes, '/grants');
  await screen.findByRole('article', { name: `Grant ${GRANT_PN.cod}` });
  return user;
}

async function chooseCoordinator(user: User, dialog: HTMLElement, name: string) {
  await user.click(within(dialog).getByRole('combobox', { name: /^Coordonator/ }));
  await user.click(await screen.findByRole('option', { name }));
}

function setDate(dialog: HTMLElement, label: string, value: string) {
  fireEvent.change(within(dialog).getByLabelText(label, { exact: false }), { target: { value } });
}

describe('GrantFormDialog', () => {
  beforeEach(() => {
    vi.mocked(getCurrentUser).mockResolvedValue(ADMIN_USER);
    mockGrantApis();
  });

  it('nu creează grantul fără câmpurile obligatorii', async () => {
    const user = await openPage();
    await user.click(screen.getByRole('button', { name: 'Grant nou' }));
    const dialog = screen.getByRole('dialog');

    await user.click(within(dialog).getByRole('button', { name: 'Salvează' }));

    expect(await within(dialog).findByText('Codul este obligatoriu.')).toBeInTheDocument();
    expect(within(dialog).getByText('Alege coordonatorul.')).toBeInTheDocument();
    expect(within(dialog).getByText('Orele alocate sunt obligatorii.')).toBeInTheDocument();
    expect(within(dialog).getByText('Alege data de început.')).toBeInTheDocument();
    expect(createGrant).not.toHaveBeenCalled();
  });

  it('nu acceptă o dată de sfârșit înainte de cea de început', async () => {
    const user = await openPage();
    await user.click(screen.getByRole('button', { name: 'Grant nou' }));
    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByRole('textbox', { name: 'Cod' }), 'PN-TEST');
    await chooseCoordinator(user, dialog, 'Elena Marin');
    await user.type(within(dialog).getByRole('textbox', { name: 'Ore alocate' }), '10');
    setDate(dialog, 'Data de început', '2027-06-01');
    setDate(dialog, 'Data de sfârșit', '2027-01-01');

    await user.click(within(dialog).getByRole('button', { name: 'Salvează' }));

    expect(
      await within(dialog).findByText('Data de sfârșit nu poate fi înainte de data de început.'),
    ).toBeInTheDocument();
    expect(createGrant).not.toHaveBeenCalled();
  });

  it('creează grantul cu coordonatorul ales și reîncarcă lista', async () => {
    vi.mocked(createGrant).mockResolvedValue({ ...GRANT_PN, id: 9, cod: 'PN-TEST-2027' });
    const user = await openPage();
    await user.click(screen.getByRole('button', { name: 'Grant nou' }));
    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByRole('textbox', { name: 'Cod' }), ' PN-TEST-2027 ');
    await chooseCoordinator(user, dialog, 'Elena Marin');
    await user.type(within(dialog).getByRole('textbox', { name: 'Ore alocate' }), '50,5');
    setDate(dialog, 'Data de început', '2027-01-01');
    setDate(dialog, 'Data de sfârșit', '2027-12-31');
    const listCallsBefore = vi.mocked(getGrants).mock.calls.length;

    await user.click(within(dialog).getByRole('button', { name: 'Salvează' }));

    await waitFor(() =>
      expect(createGrant).toHaveBeenCalledWith({
        cod: 'PN-TEST-2027',
        coordonatorId: 3,
        oreAlocate: 50.5,
        dataStart: '2027-01-01',
        dataSfarsit: '2027-12-31',
      }),
    );
    expect(getUsers).toHaveBeenCalledWith({ rol: 'CoordonatorGrant', size: 100 });
    expect(await screen.findByText('Grantul PN-TEST-2027 a fost creat.')).toBeInTheDocument();
    await waitFor(() =>
      expect(vi.mocked(getGrants).mock.calls.length).toBeGreaterThan(listCallsBefore),
    );
  });

  it('afișează lângă câmpul Cod conflictul 409 (cod existent)', async () => {
    vi.mocked(createGrant).mockRejectedValue(
      httpError(409, { code: 'CONFLICT_DATE', message: 'Conflict' }),
    );
    const user = await openPage();
    await user.click(screen.getByRole('button', { name: 'Grant nou' }));
    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByRole('textbox', { name: 'Cod' }), 'PN-III-P4-2026');
    await chooseCoordinator(user, dialog, 'Elena Marin');
    await user.type(within(dialog).getByRole('textbox', { name: 'Ore alocate' }), '10');
    setDate(dialog, 'Data de început', '2027-01-01');
    setDate(dialog, 'Data de sfârșit', '2027-12-31');

    await user.click(within(dialog).getByRole('button', { name: 'Salvează' }));

    await waitFor(() =>
      expect(within(dialog).getByRole('textbox', { name: 'Cod' })).toHaveAccessibleDescription(
        'Există deja un grant cu acest cod.',
      ),
    );
  });

  it('editează grantul și afișează lângă ore eroarea 422 (sub orele consumate)', async () => {
    vi.mocked(updateGrant).mockRejectedValue(
      httpError(422, {
        code: 'ORE_SUB_CONSUM',
        message: 'Orele alocate nu pot fi mai puține decât orele consumate.',
      }),
    );
    const user = await openPage();
    await user.click(screen.getByRole('button', { name: `Editează grantul ${GRANT_PN.cod}` }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByRole('textbox', { name: 'Cod' })).toBeDisabled();
    expect(within(dialog).getByRole('combobox', { name: /^Coordonator/ })).toHaveTextContent(
      'Conf. dr. Mihai Cernei',
    );
    const hours = within(dialog).getByRole('textbox', { name: 'Ore alocate' });
    expect(hours).toHaveValue('120');

    await user.clear(hours);
    await user.type(hours, '10');
    await user.click(within(dialog).getByRole('button', { name: 'Salvează' }));

    await waitFor(() =>
      expect(hours).toHaveAccessibleDescription(
        'Orele alocate nu pot fi mai puține decât orele consumate.',
      ),
    );
    expect(updateGrant).toHaveBeenCalledWith(1, {
      coordonatorId: 2,
      oreAlocate: 10,
      dataSfarsit: '2027-12-31',
    });
  });
});
