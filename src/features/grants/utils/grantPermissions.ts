import type { CurrentUser } from '../../auth/types';

/** `true` pentru Administratorul de sistem: creează și editează granturi. */
export function canAdministerGrants(user: CurrentUser | undefined): boolean {
  return (user?.roluri ?? []).some((role) => role.rol === 'AdministratorSistem');
}

/**
 * `true` dacă utilizatorul gestionează membrii grantului: Administratorul sau Coordonatorul acelui
 * grant (rolul CoordonatorGrant cu scopul grantului). Aceleași reguli ca în backend (TO-80).
 */
export function canManageGrantMembers(
  user: CurrentUser | undefined,
  grantId: number | undefined,
): boolean {
  if (canAdministerGrants(user)) {
    return true;
  }
  return (
    grantId !== undefined &&
    (user?.roluri ?? []).some(
      (role) =>
        role.rol === 'CoordonatorGrant' && role.tipScop === 'Grant' && role.scopId === grantId,
    )
  );
}
