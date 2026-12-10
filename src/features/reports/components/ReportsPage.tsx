import { Alert, Box, Button, LinearProgress, Paper, Skeleton, Typography } from '@mui/material';
import { toApiError } from '../../../api/client';
import { design } from '../../../theme';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useGrants } from '../../reservations/hooks/useGrants';
import { useLabs } from '../../resources/hooks/useLabs';
import { useReportFilters } from '../hooks/useReportFilters';
import { useUsageReport } from '../hooks/useUsageReport';
import { SCOPE_DESCRIPTIONS, buildReportRequest } from '../utils/reportScope';
import { LaboratoryShareChart } from './LaboratoryShareChart';
import { ReportFilterBar } from './ReportFilterBar';
import { ReportKpis } from './ReportKpis';
import { TopResourcesChart } from './TopResourcesChart';
import { WeeklyHoursChart } from './WeeklyHoursChart';

/**
 * Pagina Rapoarte (TO-49): indicatorii perioadei și graficele Recharts (ore pe săptămână,
 * distribuția pe laboratoare, top resurse), cu filtre de perioadă, laborator și grant. Graficele
 * se actualizează la fiecare schimbare de filtru. Scopul datelor urmează drepturile utilizatorului.
 */
export function ReportsPage() {
  const { data: currentUser } = useCurrentUser();
  const filterState = useReportFilters();
  const { params, scope } = buildReportRequest(filterState.filters, currentUser);
  const reportQuery = useUsageReport(params, filterState.error === undefined);
  const labsQuery = useLabs();
  const grantsQuery = useGrants();
  const report = reportQuery.data;
  const isRefreshing = reportQuery.isFetching && !reportQuery.isPending;

  return (
    <>
      <Box sx={{ mb: 2 }}>
        <Typography
          variant="h4"
          component="h1"
          sx={{ typography: { xs: 'h5', sm: 'h4' }, fontWeight: 700 }}
        >
          Rapoarte
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {SCOPE_DESCRIPTIONS[scope]}
        </Typography>
      </Box>

      <ReportFilterBar
        filters={filterState.filters}
        labs={labsQuery.data ?? []}
        grants={grantsQuery.data ?? []}
        canReset={!filterState.isDefault}
        onChange={filterState.setFilter}
        onReset={filterState.reset}
      />

      {filterState.error ? (
        <Alert severity="warning">{filterState.error}</Alert>
      ) : reportQuery.isError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => reportQuery.refetch()}>
              Reîncearcă
            </Button>
          }
        >
          Statisticile nu au putut fi încărcate. {toApiError(reportQuery.error).message}
        </Alert>
      ) : !report ? (
        <Box sx={{ display: 'grid', gap: 2 }} aria-label="Se încarcă statisticile">
          <Skeleton variant="rounded" height={110} />
          <Skeleton variant="rounded" height={300} />
        </Box>
      ) : (
        <Box sx={{ position: 'relative', display: 'grid', gap: 2 }}>
          {isRefreshing && (
            <LinearProgress
              aria-label="Se actualizează statisticile"
              sx={{ position: 'absolute', top: -8, left: 0, right: 0 }}
            />
          )}
          <ReportKpis report={report} />
          {(report.numarRezervari ?? 0) === 0 ? (
            <Paper
              variant="outlined"
              sx={{ p: 4, textAlign: 'center', borderRadius: `${design.surfaceRadius}px` }}
            >
              <Typography color="text.secondary">
                Nu există rezervări în perioada și cu filtrele alese.
              </Typography>
            </Paper>
          ) : (
            <>
              <WeeklyHoursChart report={report} />
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' },
                  gap: 2,
                }}
              >
                <LaboratoryShareChart report={report} />
                <TopResourcesChart report={report} />
              </Box>
            </>
          )}
        </Box>
      )}
    </>
  );
}
