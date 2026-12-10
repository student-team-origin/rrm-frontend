import type { CurrentUser } from '../../auth/types';
import type { ReportFilters, ReportScope, UsageReportParams } from '../types';

function hasScopedRole(
  user: CurrentUser | undefined,
  role: 'CoordonatorGrant' | 'ResponsabilLaborator',
  scopeId: number | undefined,
): boolean {
  return (
    scopeId !== undefined &&
    (user?.roluri ?? []).some((item) => item.rol === role && item.scopId === scopeId)
  );
}

/**
 * Parametrii cererii și scopul statisticilor, după drepturile utilizatorului (aceleași reguli ca
 * `ReportAccess` din backend, TO-48): Administratorul vede tot; Coordonatorul vede tot grantul lui
 * când îl alege în filtru; Responsabilul vede tot laboratorul lui când îl alege. Altfel, cererea se
 * restrânge la rezervările proprii (`utilizatorId`), ca să nu primească 403.
 */
export function buildReportRequest(
  filters: ReportFilters,
  user: CurrentUser | undefined,
): { params: UsageReportParams; scope: ReportScope } {
  const params: UsageReportParams = {
    from: filters.from,
    to: filters.to,
    ...(filters.laboratorId !== undefined ? { laboratorId: filters.laboratorId } : {}),
    ...(filters.grantId !== undefined ? { grantId: filters.grantId } : {}),
  };
  if ((user?.roluri ?? []).some((role) => role.rol === 'AdministratorSistem')) {
    return { params, scope: 'all' };
  }
  if (hasScopedRole(user, 'CoordonatorGrant', filters.grantId)) {
    return { params, scope: 'grant' };
  }
  if (hasScopedRole(user, 'ResponsabilLaborator', filters.laboratorId)) {
    return { params, scope: 'laboratory' };
  }
  return { params: { ...params, utilizatorId: user?.id }, scope: 'own' };
}

/** Textul de sub titlu care explică ce rezervări intră în statistici. */
export const SCOPE_DESCRIPTIONS: Record<ReportScope, string> = {
  all: 'Toate rezervările platformei care corespund filtrelor.',
  grant: 'Toate rezervările din grantul ales.',
  laboratory: 'Toate rezervările din laboratorul ales.',
  own: 'Doar rezervările tale. Alege grantul pe care îl coordonezi sau laboratorul de care răspunzi ca să vezi toate rezervările lor.',
};
