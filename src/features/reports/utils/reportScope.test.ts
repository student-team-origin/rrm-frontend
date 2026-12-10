import {
  ADMIN_USER,
  GRANT_COORDINATOR_USER,
  LAB_2_MANAGER_USER,
  TEST_USER,
} from '../../../test/authenticatedUser';
import { periodError } from '../hooks/useReportFilters';
import { buildReportRequest } from './reportScope';
import { formatWeek } from './formatReport';

const PERIOD = { from: '2026-10-01', to: '2026-12-31' };

describe('buildReportRequest', () => {
  it('Administratorul primește toate rezervările, cu filtrele alese', () => {
    expect(buildReportRequest({ ...PERIOD, laboratorId: 4 }, ADMIN_USER)).toEqual({
      params: { ...PERIOD, laboratorId: 4 },
      scope: 'all',
    });
  });

  it('Coordonatorul vede tot grantul lui, dar doar rezervările proprii în altul', () => {
    expect(buildReportRequest({ ...PERIOD, grantId: 2 }, GRANT_COORDINATOR_USER).scope).toBe(
      'grant',
    );
    expect(buildReportRequest({ ...PERIOD, grantId: 1 }, GRANT_COORDINATOR_USER)).toEqual({
      params: { ...PERIOD, grantId: 1, utilizatorId: 3 },
      scope: 'own',
    });
  });

  it('Responsabilul vede tot laboratorul lui', () => {
    expect(buildReportRequest({ ...PERIOD, laboratorId: 2 }, LAB_2_MANAGER_USER)).toEqual({
      params: { ...PERIOD, laboratorId: 2 },
      scope: 'laboratory',
    });
  });

  it('Studentul vede doar rezervările proprii', () => {
    expect(buildReportRequest(PERIOD, TEST_USER)).toEqual({
      params: { ...PERIOD, utilizatorId: 6 },
      scope: 'own',
    });
  });
});

describe('periodError', () => {
  it('acceptă cel mult un an și cere sfârșitul după început', () => {
    expect(periodError({ from: '2026-01-01', to: '2026-12-31' })).toBeUndefined();
    expect(periodError({ from: '2026-01-01', to: '2027-01-02' })).toBe(
      'Perioada poate avea cel mult un an.',
    );
    expect(periodError({ from: '2026-05-02', to: '2026-05-01' })).toBe(
      'Sfârșitul perioadei nu poate fi înainte de început.',
    );
  });
});

describe('formatWeek', () => {
  it('scurtează săptămâna ISO', () => {
    expect(formatWeek('2026-W05')).toBe('S5');
    expect(formatWeek('altceva')).toBe('altceva');
  });
});
