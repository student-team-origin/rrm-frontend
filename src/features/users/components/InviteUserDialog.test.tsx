import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { httpError } from '../../../api/testUtils';
import { routes } from '../../../routes/routes';
import { ADMIN_USER } from '../../../test/authenticatedUser';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { USERS, mockScopeOptions } from '../../../test/userFixtures';
import { getCurrentUser } from '../../auth/api';
import { getUsers, inviteUser } from '../api';

vi.mock('../api');
vi.mock('../../reservations/api');
vi.mock('../../resources/api');

type User = ReturnType<typeof userEvent.setup>;

async function openInviteDialog() {
  const user = userEvent.setup();
  renderWithProviders(routes, '/admin/users');
  await screen.findByText('Ana Rusu');
  await user.click(screen.getByRole('button', { name: 'Invită utilizator' }));
  return { user, dialog: screen.getByRole('dialog') };
}

async function choose(user: User, field: HTMLElement, option: string) {
  await user.click(field);
  await user.click(await screen.findByRole('option', { name: option }));
}

async function fillLabManager(user: User, dialog: HTMLElement) {
  await user.type(within(dialog).getByRole('textbox', { name: 'Nume' }), 'Ioana Vasile');
  await user.type(within(dialog).getByRole('textbox', { name: 'E-mail' }), 'ioana.vasile@usv.ro');
  await choose(
    user,
    within(dialog).getByRole('combobox', { name: /^Rol/ }),
    'Responsabil laborator',
  );
  await choose(
    user,
    within(dialog).getByRole('combobox', { name: /^Laborator/ }),
    'Laborator Robotică',
  );
}

describe('InviteUserDialog', () => {
  beforeEach(() => {
    vi.mocked(getCurrentUser).mockResolvedValue(ADMIN_USER);
    vi.mocked(getUsers).mockResolvedValue({ page: 0, size: 20, total: 3, items: USERS });
    mockScopeOptions();
  });

  it('nu trimite invitația fără nume, e-mail și rol', async () => {
    const { user, dialog } = await openInviteDialog();

    await user.click(within(dialog).getByRole('button', { name: 'Trimite invitația' }));

    expect(await within(dialog).findByText('Numele este obligatoriu.')).toBeInTheDocument();
    expect(within(dialog).getByText('E-mailul este obligatoriu.')).toBeInTheDocument();
    expect(within(dialog).getByText('Alege un rol.')).toBeInTheDocument();
    expect(inviteUser).not.toHaveBeenCalled();
  });

  it('cere laboratorul pentru rolul Responsabil laborator', async () => {
    const { user, dialog } = await openInviteDialog();
    await user.type(within(dialog).getByRole('textbox', { name: 'Nume' }), 'Ioana Vasile');
    await user.type(within(dialog).getByRole('textbox', { name: 'E-mail' }), 'ioana@usv.ro');
    await choose(
      user,
      within(dialog).getByRole('combobox', { name: /^Rol/ }),
      'Responsabil laborator',
    );

    await user.click(within(dialog).getByRole('button', { name: 'Trimite invitația' }));

    expect(await within(dialog).findByText('Alege laboratorul.')).toBeInTheDocument();
    expect(inviteUser).not.toHaveBeenCalled();
  });

  it('invită un Responsabil pentru laboratorul 2 și reîncarcă lista', async () => {
    vi.mocked(inviteUser).mockResolvedValue({
      id: 30,
      nume: 'Ioana Vasile',
      email: 'ioana.vasile@usv.ro',
      activ: true,
      roluri: [{ rol: 'ResponsabilLaborator', tipScop: 'Laborator', scopId: 2 }],
    });
    const { user, dialog } = await openInviteDialog();
    await fillLabManager(user, dialog);
    const listCallsBeforeInvite = vi.mocked(getUsers).mock.calls.length;

    await user.click(within(dialog).getByRole('button', { name: 'Trimite invitația' }));

    await waitFor(() =>
      expect(inviteUser).toHaveBeenCalledWith({
        nume: 'Ioana Vasile',
        email: 'ioana.vasile@usv.ro',
        roluri: [{ rol: 'ResponsabilLaborator', tipScop: 'Laborator', scopId: 2 }],
      }),
    );
    expect(
      await screen.findByText('Invitația a fost trimisă la ioana.vasile@usv.ro.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() =>
      expect(vi.mocked(getUsers).mock.calls.length).toBeGreaterThan(listCallsBeforeInvite),
    );
  });

  it('afișează lângă câmpul E-mail eroarea 409 pentru o adresă existentă', async () => {
    vi.mocked(inviteUser).mockRejectedValue(
      httpError(409, {
        code: 'EMAIL_EXISTENT',
        message: 'Există deja un utilizator cu această adresă.',
      }),
    );
    const { user, dialog } = await openInviteDialog();
    await fillLabManager(user, dialog);

    await user.click(within(dialog).getByRole('button', { name: 'Trimite invitația' }));

    const email = within(dialog).getByRole('textbox', { name: 'E-mail' });
    await waitFor(() =>
      expect(email).toHaveAccessibleDescription('Există deja un utilizator cu această adresă.'),
    );
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('afișează sub roluri eroarea 400 pentru un rol sau scop invalid', async () => {
    vi.mocked(inviteUser).mockRejectedValue(
      httpError(400, {
        code: 'ROL_SAU_SCOP_INVALID',
        message: 'Rolurile și scopurile trebuie să fie valide și unice.',
      }),
    );
    const { user, dialog } = await openInviteDialog();
    await fillLabManager(user, dialog);

    await user.click(within(dialog).getByRole('button', { name: 'Trimite invitația' }));

    expect(
      await within(dialog).findByText('Rolurile și scopurile trebuie să fie valide și unice.'),
    ).toBeInTheDocument();
    expect(within(dialog).queryByRole('alert')).not.toBeInTheDocument();
  });

  it('afișează mesajul backend-ului când invitațiile pe e-mail nu sunt configurate (503)', async () => {
    vi.mocked(inviteUser).mockRejectedValue(
      httpError(503, {
        code: 'EMAIL_NECONFIGURAT',
        message: 'Trimiterea invitațiilor pe e-mail nu este configurată.',
      }),
    );
    const { user, dialog } = await openInviteDialog();
    await fillLabManager(user, dialog);

    await user.click(within(dialog).getByRole('button', { name: 'Trimite invitația' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'Trimiterea invitațiilor pe e-mail nu este configurată.',
    );
  });
});
