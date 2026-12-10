import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { cloneElement, type ReactElement } from 'react';
import { routes } from '../../../routes/routes';
import { ADMIN_USER, GRANT_COORDINATOR_USER, TEST_USER } from '../../../test/authenticatedUser';
import { GRANT_PN, GRANT_TE } from '../../../test/grantFixtures';
import { renderWithProviders } from '../../../test/renderWithProviders';
import { getCurrentUser } from '../../auth/api';
import type { CurrentUser } from '../../auth/types';
import { getGrants } from '../../reservations/api';
import { getLabs } from '../../resources/api';
import { downloadUsageReport, getUsageReport } from '../api';
import { defaultReportFilters } from '../hooks/useReportFilters';
import type { UsageReport } from '../types';

vi.mock('../api');
vi.mock('../../reservations/api');
vi.mock('../../resources/api');

// În jsdom elementele nu au dimensiuni, deci ResponsiveContainer nu ar desena nimic.
vi.mock('recharts', async (importOriginal) => {
  const actual = await importOriginal<object>();
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: ReactElement }) =>
      cloneElement(children, { width: 640, height: 300 }),
  };
});

const REPORT: UsageReport = {
  oreRezervate: 312,
  rataUtilizare: 0.68,
  numarRezervari: 147,
  neprezentari: 9,
  orePeSaptamana: [
    { saptamana: '2026-W44', ore: 26 },
    { saptamana: '2026-W45', ore: 30 },
  ],
  distributieLaboratoare: [
    { laborator: 'Robotică', procent: 62.5 },
    { laborator: 'Electronică', procent: 37.5 },
  ],
  topResurse: [
    { resursa: 'Braț robotic UR5', ore: 64 },
    { resursa: 'Osciloscop Rigol', ore: 20 },
  ],
};

const ROBOTICS_REPORT: UsageReport = {
  oreRezervate: 200,
  rataUtilizare: 0.5,
  numarRezervari: 40,
  neprezentari: 3,
  orePeSaptamana: [{ saptamana: '2026-W46', ore: 12 }],
  distributieLaboratoare: [{ laborator: 'Robotică', procent: 100 }],
  topResurse: [{ resursa: 'Braț robotic UR5', ore: 64 }],
};

const DEFAULTS = defaultReportFilters();

/** Săptămâna apare de două ori: pe axa graficului și în tabelul accesibil. */
function weekLabels(label: string) {
  const weekly = screen.getByRole('region', { name: 'Ore rezervate pe săptămână' });
  return within(weekly).queryAllByText(label);
}

function lastParams() {
  return vi.mocked(getUsageReport).mock.lastCall?.[0];
}

async function openReportsAs(user: CurrentUser) {
  const events = userEvent.setup();
  vi.mocked(getCurrentUser).mockResolvedValue(user);
  renderWithProviders(routes, '/reports');
  await screen.findByRole('heading', { name: 'Ore rezervate pe săptămână' });
  return events;
}

async function choose(events: ReturnType<typeof userEvent.setup>, field: string, option: string) {
  await events.click(screen.getByRole('combobox', { name: new RegExp(`^${field}`) }));
  await events.click(await screen.findByRole('option', { name: option }));
}

describe('ReportsPage', () => {
  beforeEach(() => {
    vi.mocked(getUsageReport).mockResolvedValue(REPORT);
    vi.mocked(getLabs).mockResolvedValue([
      { id: 2, denumire: 'Laborator Robotică' },
      { id: 4, denumire: 'Laborator Electronică' },
    ]);
    vi.mocked(getGrants).mockResolvedValue([GRANT_PN, GRANT_TE]);
  });

  it('Administratorul vede indicatorii și graficele pentru ultimele 12 săptămâni', async () => {
    await openReportsAs(ADMIN_USER);

    expect(getUsageReport).toHaveBeenCalledWith({ from: DEFAULTS.from, to: DEFAULTS.to });
    expect(screen.getByText('312 h')).toBeInTheDocument();
    expect(screen.getByText(/^68\s%$/)).toBeInTheDocument();
    expect(screen.getByText('147')).toBeInTheDocument();
    expect(screen.getByText('9')).toBeInTheDocument();
    expect(weekLabels('S44')).toHaveLength(2);
    const labs = screen.getByRole('region', { name: 'Distribuția pe laboratoare' });
    expect(within(labs).getByRole('rowheader', { name: 'Robotică' })).toBeInTheDocument();
    expect(within(labs).getByRole('cell', { name: '62,5 %' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Top resurse' })).toHaveTextContent(
      'Braț robotic UR5',
    );
    expect(
      screen.getByText('Toate rezervările platformei care corespund filtrelor.'),
    ).toBeVisible();
  });

  it('actualizează graficele la schimbarea filtrelor', async () => {
    const events = await openReportsAs(ADMIN_USER);
    vi.mocked(getUsageReport).mockResolvedValue(ROBOTICS_REPORT);

    await choose(events, 'Laborator', 'Laborator Robotică');

    await waitFor(() =>
      expect(lastParams()).toEqual({ from: DEFAULTS.from, to: DEFAULTS.to, laboratorId: 2 }),
    );
    expect(await screen.findByText('200 h')).toBeInTheDocument();
    expect(weekLabels('S46')).toHaveLength(2);
    expect(weekLabels('S44')).toHaveLength(0);

    fireEvent.change(screen.getByLabelText('De la'), { target: { value: '2026-01-01' } });
    await waitFor(() =>
      expect(lastParams()).toEqual({ from: '2026-01-01', to: DEFAULTS.to, laboratorId: 2 }),
    );

    await events.click(screen.getByRole('button', { name: 'Resetează' }));
    await waitFor(() => expect(lastParams()).toEqual({ from: DEFAULTS.from, to: DEFAULTS.to }));
  });

  it('exportă PDF și Excel cu filtrele curente și datele utilizatorului', async () => {
    const events = await openReportsAs(TEST_USER);
    await choose(events, 'Laborator', 'Laborator Robotică');
    const pdf = screen.getByRole('button', { name: 'Export PDF' });
    const excel = screen.getByRole('button', { name: 'Export Excel' });
    await waitFor(() => expect(pdf).toBeEnabled());

    await events.click(pdf);
    await waitFor(() => expect(downloadUsageReport).toHaveBeenCalledWith(lastParams(), 'pdf'));
    await waitFor(() => expect(excel).toBeEnabled());
    await events.click(excel);
    expect(downloadUsageReport).toHaveBeenCalledWith(
      { from: DEFAULTS.from, to: DEFAULTS.to, laboratorId: 2, utilizatorId: 6 },
      'xlsx',
    );

    fireEvent.change(screen.getByLabelText('De la'), { target: { value: '' } });
    expect(pdf).toBeDisabled();
    expect(excel).toBeDisabled();
  });

  it('Studentul vede doar statisticile rezervărilor lui', async () => {
    await openReportsAs(TEST_USER);

    expect(lastParams()).toEqual({ from: DEFAULTS.from, to: DEFAULTS.to, utilizatorId: 6 });
    expect(screen.getByText(/^Doar rezervările tale\./)).toBeVisible();
  });

  it('Coordonatorul vede tot grantul lui când îl alege în filtru', async () => {
    const events = await openReportsAs(GRANT_COORDINATOR_USER);
    expect(lastParams()).toEqual({ from: DEFAULTS.from, to: DEFAULTS.to, utilizatorId: 3 });

    await choose(events, 'Grant', 'TE-2026-14');

    await waitFor(() =>
      expect(lastParams()).toEqual({ from: DEFAULTS.from, to: DEFAULTS.to, grantId: 2 }),
    );
    expect(screen.getByText('Toate rezervările din grantul ales.')).toBeVisible();
  });

  it('nu cere statistici pentru o perioadă invalidă', async () => {
    await openReportsAs(ADMIN_USER);
    const callsBefore = vi.mocked(getUsageReport).mock.calls.length;

    fireEvent.change(screen.getByLabelText('Până la'), { target: { value: '2020-01-01' } });

    expect(
      await screen.findByText('Sfârșitul perioadei nu poate fi înainte de început.'),
    ).toBeInTheDocument();
    expect(getUsageReport).toHaveBeenCalledTimes(callsBefore);
  });

  it('arată un mesaj când nu există rezervări în perioadă', async () => {
    vi.mocked(getUsageReport).mockResolvedValue({
      oreRezervate: 0,
      rataUtilizare: 0,
      numarRezervari: 0,
      neprezentari: 0,
      orePeSaptamana: [],
      distributieLaboratoare: [],
      topResurse: [],
    });
    vi.mocked(getCurrentUser).mockResolvedValue(ADMIN_USER);
    renderWithProviders(routes, '/reports');

    expect(
      await screen.findByText('Nu există rezervări în perioada și cu filtrele alese.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Ore rezervate pe săptămână' }),
    ).not.toBeInTheDocument();
  });

  it('are intrarea Rapoarte în meniu', async () => {
    const events = await openReportsAs(TEST_USER);

    await events.click(screen.getByRole('button', { name: 'Deschide meniul' }));

    expect(await screen.findByRole('link', { name: 'Rapoarte' })).toHaveAttribute(
      'href',
      '/reports',
    );
  });
});
