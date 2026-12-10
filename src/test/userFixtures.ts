import { getGrants } from '../features/reservations/api';
import { getLabs } from '../features/resources/api';
import type { User } from '../features/users/types';

/** Utilizatori de test pentru pagina Administrare utilizatori (TO-79). */
export const ANA: User = {
  id: 21,
  nume: 'Ana Rusu',
  email: 'ana.rusu@student.usv.ro',
  activ: true,
  doiFactoriActiv: false,
  roluri: [{ rol: 'Student', tipScop: 'Global', scopId: null }],
};

export const MIHAI: User = {
  id: 4,
  nume: 'Mihai Ionescu',
  email: 'mihai.ionescu@usv.ro',
  activ: true,
  doiFactoriActiv: true,
  roluri: [{ rol: 'ResponsabilLaborator', tipScop: 'Laborator', scopId: 2 }],
};

export const ELENA: User = {
  id: 3,
  nume: 'Elena Marin',
  email: 'elena.marin@usv.ro',
  activ: false,
  doiFactoriActiv: false,
  roluri: [{ rol: 'CoordonatorGrant', tipScop: 'Grant', scopId: 2 }],
};

export const USERS = [ANA, MIHAI, ELENA];

/**
 * Configurează mock-urile pentru granturi și laboratoare (scopul rolurilor). Modulele
 * `reservations/api` și `resources/api` trebuie să fie înlocuite cu `vi.mock` în testul care o
 * apelează.
 */
export function mockScopeOptions() {
  vi.mocked(getGrants).mockResolvedValue([
    { id: 2, cod: 'PN-III-P4-2026', coordonatorId: 3, oreAlocate: 120 },
  ]);
  vi.mocked(getLabs).mockResolvedValue([
    { id: 2, denumire: 'Laborator Robotică' },
    { id: 4, denumire: 'Laborator Electronică' },
  ]);
}
