import { apiClient } from '../../api/client';
import type { ReportExportFormat, UsageReport, UsageReportParams } from './types';

/**
 * `GET /reports/usage`: statisticile rezervărilor care încep în perioada dată, filtrate după
 * laborator, grant sau utilizator. Răspunde 403 dacă filtrele nu sunt în scopul utilizatorului.
 */
export async function getUsageReport(params: UsageReportParams): Promise<UsageReport> {
  const { data } = await apiClient.get<UsageReport>('/reports/usage', { params });
  return data;
}

/** Descarcă documentul pentru aceiași parametri folosiți la încărcarea dashboardului. */
export async function downloadUsageReport(params: UsageReportParams, format: ReportExportFormat) {
  const { data } = await apiClient.get<Blob>('/reports/export', {
    params: { ...params, format },
    responseType: 'blob',
  });

  const url = URL.createObjectURL(data);
  const link = document.createElement('a');
  link.href = url;
  link.download = `raport-utilizare-${params.from}_${params.to}.${format}`;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
