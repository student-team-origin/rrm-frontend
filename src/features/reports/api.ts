import { apiClient } from '../../api/client';
import type { UsageReport, UsageReportParams } from './types';

/**
 * `GET /reports/usage`: statisticile rezervărilor care încep în perioada dată, filtrate după
 * laborator, grant sau utilizator. Răspunde 403 dacă filtrele nu sunt în scopul utilizatorului.
 */
export async function getUsageReport(params: UsageReportParams): Promise<UsageReport> {
  const { data } = await apiClient.get<UsageReport>('/reports/usage', { params });
  return data;
}
