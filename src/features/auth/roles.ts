import type { Role, ScopeType } from './types';

/** Rolurile care aprobă cereri de rezervare: pagina Aprobări și intrarea din meniu sunt pentru ele. */
export const APPROVER_ROLES: Role[] = ['CoordonatorGrant', 'ResponsabilLaborator'];

/** Rolurile care administrează utilizatorii: pagina Utilizatori și intrarea din meniu sunt pentru ele. */
export const ADMIN_ROLES: Role[] = ['AdministratorSistem'];

/** Toate rolurile, în ordinea din formulare și filtre. */
export const ALL_ROLES: Role[] = [
  'Student',
  'CoordonatorGrant',
  'ResponsabilLaborator',
  'AdministratorSistem',
];

/** Denumirea afișată a fiecărui rol. */
export const ROLE_LABELS: Record<Role, string> = {
  Student: 'Student',
  CoordonatorGrant: 'Coordonator grant',
  ResponsabilLaborator: 'Responsabil laborator',
  AdministratorSistem: 'Administrator sistem',
};

/**
 * Scopul cerut de fiecare rol: coordonatorul are un grant, responsabilul un laborator, iar
 * studentul și administratorul sunt globali. Aceleași reguli ca în backend (TO-33).
 */
export const ROLE_SCOPE: Record<Role, ScopeType> = {
  Student: 'Global',
  CoordonatorGrant: 'Grant',
  ResponsabilLaborator: 'Laborator',
  AdministratorSistem: 'Global',
};

/** `true` dacă textul dat (ex. valoarea unui select) este un rol cunoscut. */
export function isRole(value: string): value is Role {
  return (ALL_ROLES as string[]).includes(value);
}
