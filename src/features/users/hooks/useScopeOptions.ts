import { useMemo } from 'react';
import { useGrants } from '../../reservations/hooks/useGrants';
import { useLabs } from '../../resources/hooks/useLabs';
import type { ScopeNames } from '../utils/roleLabel';

/** O opțiune din selectorul de scop (grant sau laborator). */
export type ScopeOption = { id: number; label: string };

function toOptions(items: { id?: number; label?: string }[]): ScopeOption[] {
  return items.flatMap(({ id, label }) => (id !== undefined && label ? [{ id, label }] : []));
}

/**
 * Granturile (`GET /grants`, toate pentru administrator) și laboratoarele (`GET /labs`) care pot fi
 * scopul unui rol, ca opțiuni pentru editor și ca denumiri pentru lista de utilizatori.
 */
export function useScopeOptions() {
  const grantsQuery = useGrants();
  const labsQuery = useLabs();

  return useMemo(() => {
    const grants = toOptions(
      (grantsQuery.data ?? []).map((grant) => ({ id: grant.id, label: grant.cod })),
    );
    const labs = toOptions(
      (labsQuery.data ?? []).map((lab) => ({ id: lab.id, label: lab.denumire })),
    );
    const names: ScopeNames = {
      grants: new Map(grants.map((option) => [option.id, option.label])),
      labs: new Map(labs.map((option) => [option.id, option.label])),
    };
    return { grants, labs, names };
  }, [grantsQuery.data, labsQuery.data]);
}
