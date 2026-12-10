import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { routes } from '../../../routes/routes';
import { ADMIN_USER, GRANT_COORDINATOR_USER, TEST_USER } from '../../../test/authenticatedUser';
import { GRANT_PN, GRANT_TE, mockGrantApis } from '../../../test/grantFixtures';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { getCurrentUser } from '../../auth/api';
import type { CurrentUser } from '../../auth/types';
import { getGrants } from '../../reservations/api';

vi.mock('../api');
vi.mock('../../reservations/api');
vi.mock('../../users/api');

function card(code: string) {
  return within(screen.getByRole('article', { name: `Grant ${code}` }));
}

async function openGrantsAs(user: CurrentUser) {
  vi.mocked(getCurrentUser).mockResolvedValue(user);
  renderWithProviders(routes, '/grants');
  await screen.findByRole('article', { name: `Grant ${GRANT_PN.cod}` });
}

describe('GrantsPage', () => {
  beforeEach(() => {
    mockGrantApis();
  });

  it('Studentul vede granturile lui cu soldul de ore, fără butoane de administrare', async () => {
    await openGrantsAs(TEST_USER);

    expect(screen.getByRole('heading', { name: 'Granturi', level: 1 })).toBeInTheDocument();
    const pn = card('PN-III-P4-2026');
    expect(pn.getByText('Coordonator: Conf. dr. Mihai Cernei')).toBeInTheDocument();
    expect(pn.getByText(/^Perioadă: 1 Ian\. 2026 – 31 Dec\. 2027$/)).toBeInTheDocument();
    expect(pn.getByText('Consumate 78 h din 120 h')).toBeInTheDocument();
    expect(pn.getByText('Rămase 42 h')).toBeInTheDocument();
    expect(pn.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '65');

    expect(screen.queryByRole('button', { name: 'Grant nou' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Editează grantul/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Membrii grantului/ })).not.toBeInTheDocument();
  });

  it('Coordonatorul gestionează membrii doar la grantul lui', async () => {
    await openGrantsAs(GRANT_COORDINATOR_USER);

    expect(
      card(GRANT_TE.cod ?? '').getByRole('button', { name: /^Membrii grantului/ }),
    ).toBeVisible();
    expect(
      card(GRANT_PN.cod ?? '').queryByRole('button', { name: /^Membrii grantului/ }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Editează grantul/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Grant nou' })).not.toBeInTheDocument();
  });

  it('Administratorul creează, editează și gestionează membrii oricărui grant', async () => {
    await openGrantsAs(ADMIN_USER);

    expect(screen.getByRole('button', { name: 'Grant nou' })).toBeInTheDocument();
    for (const code of [GRANT_PN.cod ?? '', GRANT_TE.cod ?? '']) {
      expect(card(code).getByRole('button', { name: `Editează grantul ${code}` })).toBeVisible();
      expect(card(code).getByRole('button', { name: `Membrii grantului ${code}` })).toBeVisible();
    }
  });

  it('arată un mesaj când utilizatorul nu face parte din niciun grant', async () => {
    vi.mocked(getGrants).mockResolvedValue([]);
    renderWithProviders(routes, '/grants');

    expect(await screen.findByText('Nu faci parte din niciun grant.')).toBeInTheDocument();
  });

  it('are intrarea Granturi în meniu pentru orice utilizator', async () => {
    const user = userEvent.setup();
    await openGrantsAs(TEST_USER);

    await user.click(screen.getByRole('button', { name: 'Deschide meniul' }));

    expect(await screen.findByRole('link', { name: 'Granturi' })).toHaveAttribute(
      'href',
      '/grants',
    );
  });
});
