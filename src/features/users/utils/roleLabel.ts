import { ROLE_LABELS } from '../../auth/roles';
import type { ScopedRole } from '../../auth/types';

/** Denumirile scopurilor, după id: codul grantului și numele laboratorului. */
export type ScopeNames = {
  grants: ReadonlyMap<number, string>;
  labs: ReadonlyMap<number, string>;
};

/**
 * Textul afișat pentru un rol cu scop, ex. „Responsabil laborator · Laborator Robotică”. Dacă
 * denumirea scopului nu e (încă) cunoscută, se afișează id-ul.
 */
export function roleLabel(role: ScopedRole, names: ScopeNames): string {
  const label = ROLE_LABELS[role.rol];
  if (role.tipScop === 'Global' || role.scopId == null) {
    return label;
  }
  const scopeNames = role.tipScop === 'Grant' ? names.grants : names.labs;
  const fallback = role.tipScop === 'Grant' ? `grant #${role.scopId}` : `laborator #${role.scopId}`;
  return `${label} · ${scopeNames.get(role.scopId) ?? fallback}`;
}
