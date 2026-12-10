import { getGrantMembers } from '../features/grants/api';
import type { Grant, GrantMember } from '../features/grants/types';
import { getGrants } from '../features/reservations/api';
import { getUsers } from '../features/users/api';
import type { User } from '../features/users/types';

/** Granturi de test pentru pagina Granturi (TO-81). */
export const GRANT_PN: Grant = {
  id: 1,
  cod: 'PN-III-P4-2026',
  coordonatorId: 2,
  coordonatorNume: 'Conf. dr. Mihai Cernei',
  oreAlocate: 120,
  oreConsumate: 78,
  oreRamase: 42,
  dataStart: '2026-01-01',
  dataSfarsit: '2027-12-31',
};

/** Grantul 2, coordonat de `GRANT_COORDINATOR_USER` din `authenticatedUser.ts`. */
export const GRANT_TE: Grant = {
  id: 2,
  cod: 'TE-2026-14',
  coordonatorId: 3,
  coordonatorNume: 'Elena Marin',
  oreAlocate: 40,
  oreConsumate: 38,
  oreRamase: 2,
  dataStart: '2026-03-01',
  dataSfarsit: '2026-12-31',
};

export const COORDINATORS: User[] = [
  { id: 2, nume: 'Conf. dr. Mihai Cernei', email: 'mihai.cernei@usv.ro' },
  { id: 3, nume: 'Elena Marin', email: 'elena.marin@usv.ro' },
];

export const MEMBERS: GrantMember[] = [
  { utilizatorId: 6, nume: 'Andrei Popescu', dataAderare: '2026-03-02' },
  { utilizatorId: 8, nume: 'Ștefan Rusu', dataAderare: '2026-04-10' },
];

/**
 * Mock-urile implicite: lista granturilor, coordonatorii (`GET /users?rol=CoordonatorGrant`) sau
 * rezultatele căutării (`GET /users?q=`) și membrii. Modulele `grants/api`, `reservations/api` și
 * `users/api` trebuie înlocuite cu `vi.mock` în testul care o apelează.
 */
export function mockGrantApis(grants: Grant[] = [GRANT_PN, GRANT_TE]) {
  vi.mocked(getGrants).mockResolvedValue(grants);
  vi.mocked(getUsers).mockImplementation((params) => {
    const items =
      params.rol === 'CoordonatorGrant'
        ? COORDINATORS
        : [
            { id: 7, nume: 'Maria Ionescu', email: 'maria.ionescu@student.usv.ro' },
            { id: 6, nume: 'Andrei Popescu', email: 'andrei.popescu@student.usv.ro' },
          ];
    return Promise.resolve({ page: 0, size: 10, total: items.length, items });
  });
  vi.mocked(getGrantMembers).mockResolvedValue(MEMBERS);
}
