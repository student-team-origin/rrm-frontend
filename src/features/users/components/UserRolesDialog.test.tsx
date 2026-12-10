import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { httpError } from '../../../api/testUtils';
import { routes } from '../../../routes/routes';
import { ADMIN_USER } from '../../../test/authenticatedUser';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { USERS, mockScopeOptions } from '../../../test/userFixtures';
import { getCurrentUser } from '../../auth/api';
import { getUsers, replaceUserRoles } from '../api';

vi.mock('../api');
vi.mock('../../reservations/api');
vi.mock('../../resources/api');

async function openRolesOf(name: string) {
  const user = userEvent.setup();
  renderWithProviders(routes, '/admin/users');
  // Denumirile scopurilor sunt încărcate: opțiunile din editor sunt disponibile.
  await screen.findByText('Responsabil laborator · Laborator Robotică');
  await user.click(screen.getByRole('button', { name: `Roluri pentru ${name}` }));
  return { user, dialog: screen.getByRole('dialog') };
}

async function choose(
  user: ReturnType<typeof userEvent.setup>,
  field: HTMLElement,
  option: string,
) {
  await user.click(field);
  await user.click(await screen.findByRole('option', { name: option }));
}

describe('UserRolesDialog', () => {
  beforeEach(() => {
    vi.mocked(getCurrentUser).mockResolvedValue(ADMIN_USER);
    vi.mocked(getUsers).mockResolvedValue({ page: 0, size: 20, total: 3, items: USERS });
    mockScopeOptions();
  });

  it('pornește cu rolurile utilizatorului și salvează lista nouă (PUT)', async () => {
    vi.mocked(replaceUserRoles).mockResolvedValue([]);
    const { user, dialog } = await openRolesOf('Mihai Ionescu');

    expect(within(dialog).getByRole('combobox', { name: /^Rol/ })).toHaveTextContent(
      'Responsabil laborator',
    );
    expect(within(dialog).getByRole('combobox', { name: /^Laborator/ })).toHaveTextContent(
      'Laborator Robotică',
    );
    expect(within(dialog).getByRole('button', { name: 'Elimină rolul 1' })).toBeDisabled();

    await user.click(within(dialog).getByRole('button', { name: 'Adaugă rol' }));
    await choose(
      user,
      within(dialog).getAllByRole('combobox', { name: /^Rol/ })[1],
      'Coordonator grant',
    );
    await choose(user, within(dialog).getByRole('combobox', { name: /^Grant/ }), 'PN-III-P4-2026');
    await user.click(within(dialog).getByRole('button', { name: 'Salvează' }));

    await waitFor(() =>
      expect(replaceUserRoles).toHaveBeenCalledWith(4, [
        { rol: 'ResponsabilLaborator', tipScop: 'Laborator', scopId: 2 },
        { rol: 'CoordonatorGrant', tipScop: 'Grant', scopId: 2 },
      ]),
    );
    expect(
      await screen.findByText('Rolurile lui „Mihai Ionescu” au fost salvate.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('schimbă rolul: scopul vechi dispare, iar rolul global nu are scop', async () => {
    vi.mocked(replaceUserRoles).mockResolvedValue([]);
    const { user, dialog } = await openRolesOf('Mihai Ionescu');

    await choose(
      user,
      within(dialog).getByRole('combobox', { name: /^Rol/ }),
      'Administrator sistem',
    );
    expect(within(dialog).queryByRole('combobox', { name: /^Laborator/ })).not.toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Salvează' }));

    await waitFor(() =>
      expect(replaceUserRoles).toHaveBeenCalledWith(4, [
        { rol: 'AdministratorSistem', tipScop: 'Global', scopId: null },
      ]),
    );
  });

  it('elimină un rol din listă', async () => {
    vi.mocked(replaceUserRoles).mockResolvedValue([]);
    const { user, dialog } = await openRolesOf('Mihai Ionescu');
    await user.click(within(dialog).getByRole('button', { name: 'Adaugă rol' }));
    await choose(user, within(dialog).getAllByRole('combobox', { name: /^Rol/ })[1], 'Student');

    await user.click(within(dialog).getByRole('button', { name: 'Elimină rolul 1' }));
    await user.click(within(dialog).getByRole('button', { name: 'Salvează' }));

    await waitFor(() =>
      expect(replaceUserRoles).toHaveBeenCalledWith(4, [
        { rol: 'Student', tipScop: 'Global', scopId: null },
      ]),
    );
  });

  it('nu acceptă același rol cu același scop de două ori', async () => {
    const { user, dialog } = await openRolesOf('Mihai Ionescu');
    await user.click(within(dialog).getByRole('button', { name: 'Adaugă rol' }));
    await choose(
      user,
      within(dialog).getAllByRole('combobox', { name: /^Rol/ })[1],
      'Responsabil laborator',
    );
    await choose(
      user,
      within(dialog).getAllByRole('combobox', { name: /^Laborator/ })[1],
      'Laborator Robotică',
    );

    await user.click(within(dialog).getByRole('button', { name: 'Salvează' }));

    expect(await within(dialog).findByText('Rolul este deja în listă.')).toBeInTheDocument();
    expect(replaceUserRoles).not.toHaveBeenCalled();
  });

  it('afișează motivul 409 (ex. administratorul își revocă propriul rol)', async () => {
    vi.mocked(replaceUserRoles).mockRejectedValue(
      httpError(409, {
        code: 'AUTO_REVOCARE_ADMIN_INTERZISA',
        message: 'Nu îți poți revoca rolul de administrator.',
      }),
    );
    const { user, dialog } = await openRolesOf('Ana Rusu');

    await user.click(within(dialog).getByRole('button', { name: 'Salvează' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Nu îți poți revoca rolul de administrator.',
    );
    expect(replaceUserRoles).toHaveBeenCalledWith(21, [
      { rol: 'Student', tipScop: 'Global', scopId: null },
    ]);
  });

  it('afișează sub roluri eroarea 400 de la backend', async () => {
    vi.mocked(replaceUserRoles).mockRejectedValue(
      httpError(400, {
        code: 'ROL_SAU_SCOP_INVALID',
        message: 'Rolurile și scopurile trebuie să fie valide și unice.',
      }),
    );
    const { user, dialog } = await openRolesOf('Elena Marin');

    await user.click(within(dialog).getByRole('button', { name: 'Salvează' }));

    expect(
      await within(dialog).findByText('Rolurile și scopurile trebuie să fie valide și unice.'),
    ).toBeInTheDocument();
  });
});
