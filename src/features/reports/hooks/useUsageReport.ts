import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getUsageReport } from '../api';
import type { UsageReportParams } from '../types';

/** Cheile TanStack Query pentru rapoarte. */
export const reportKeys = {
  all: ['reports'] as const,
  usage: (params: UsageReportParams) => [...reportKeys.all, 'usage', params] as const,
};

/**
 * Statisticile pentru parametrii dați (`GET /reports/usage`). Cât timp se încarcă filtrele noi,
 * rămân afișate datele anterioare. Cu `enabled: false` (perioadă invalidă) nu se trimite cererea.
 */
export function useUsageReport(params: UsageReportParams, enabled: boolean) {
  return useQuery({
    queryKey: reportKeys.usage(params),
    queryFn: () => getUsageReport(params),
    enabled,
    placeholderData: keepPreviousData,
  });
}
