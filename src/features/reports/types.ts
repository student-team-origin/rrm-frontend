import type { components, operations } from '../../api/schema';

/** Indicatorii și seriile dashboard-ului de rapoarte (schema `RaportUtilizare`). */
export type UsageReport = components['schemas']['RaportUtilizare'];

/** Parametrii `GET /reports/usage`: perioada (obligatorie) și filtrele opționale. */
export type UsageReportParams = operations['getReportsUsage']['parameters']['query'];

/** Filtrele alese în pagină: perioada (zile `YYYY-MM-DD`), laboratorul și grantul. */
export type ReportFilters = {
  from: string;
  to: string;
  laboratorId?: number;
  grantId?: number;
};

/**
 * Ce rezervări intră în statistici: toate (Administrator), cele din grantul coordonat, cele din
 * laboratorul gestionat sau doar ale utilizatorului curent.
 */
export type ReportScope = 'all' | 'grant' | 'laboratory' | 'own';

/** Formatele binare oferite de contractul pentru export. */
export type ReportExportFormat = operations['getReportsExport']['parameters']['query']['format'];
