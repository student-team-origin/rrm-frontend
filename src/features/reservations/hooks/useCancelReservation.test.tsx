import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { resourceKeys } from '../../resources/hooks/resourceKeys';
import { cancelReservation } from '../api';
import { useCancelReservation } from './useCancelReservation';

vi.mock('../api');

it('reîncarcă rezultatele proaspete din cache pentru aceeași dată și aceleași filtre după anulare', async () => {
  const client = new QueryClient();
  const filters = { q: 'Prusa', disponibilLa: '2026-12-20', page: 0 };
  const filteredKey = resourceKeys.list(filters);
  const unfilteredKey = resourceKeys.list({ q: filters.q, page: filters.page });
  const resource = { id: 5, denumire: 'Imprimantă 3D Prusa MK4' };
  const loadCatalog = vi.fn().mockResolvedValue([resource]);
  const catalogQuery = { queryKey: filteredKey, queryFn: loadCatalog, staleTime: 30_000 };

  client.setQueryData(filteredKey, []);
  client.setQueryData(unfilteredKey, [resource]);
  vi.mocked(cancelReservation).mockResolvedValue({ id: 3, resursaId: 5, stare: 'Anulata' });

  const { result } = renderHook(useCancelReservation, {
    wrapper: ({ children }: PropsWithChildren) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });

  expect(await client.fetchQuery(catalogQuery)).toEqual([]);
  expect(loadCatalog).not.toHaveBeenCalled();

  await act(async () => {
    await result.current.mutateAsync({ id: 3, input: {} });
  });

  expect(await client.fetchQuery(catalogQuery)).toEqual([resource]);
  expect(loadCatalog).toHaveBeenCalledTimes(1);
  expect(client.getQueryState(unfilteredKey)?.isInvalidated).toBe(false);
  client.clear();
});
