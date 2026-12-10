import { Box, Paper, Typography } from '@mui/material';
import { design } from '../../../theme';
import { formatHours } from '../../reservations/utils/formatHours';
import type { UsageReport } from '../types';
import { formatRate } from '../utils/formatReport';

type Kpi = { label: string; value: string; hint: string };

function kpis(report: UsageReport): Kpi[] {
  return [
    {
      label: 'Ore rezervate',
      value: formatHours(report.oreRezervate ?? 0),
      hint: 'Rezervări aprobate, active, finalizate sau anulate automat',
    },
    {
      label: 'Rata de utilizare',
      value: formatRate(report.rataUtilizare ?? 0),
      hint: 'Orele cu check-in din orele rezervate',
    },
    {
      label: 'Rezervări',
      value: String(report.numarRezervari ?? 0),
      hint: 'Numărul rezervărilor din perioadă',
    },
    {
      label: 'Neprezentări',
      value: String(report.neprezentari ?? 0),
      hint: 'Anulate automat, fără check-in',
    },
  ];
}

export type ReportKpisProps = { report: UsageReport };

/** Indicatorii principali ai perioadei, ca plăci cu valoarea mare și o explicație scurtă. */
export function ReportKpis({ report }: ReportKpisProps) {
  return (
    <Box
      component="dl"
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
        gap: 2,
        m: 0,
      }}
    >
      {kpis(report).map((kpi) => (
        <Paper
          key={kpi.label}
          variant="outlined"
          sx={{ p: 2, borderRadius: `${design.surfaceRadius}px` }}
        >
          <Typography component="dt" variant="body2" color="text.secondary">
            {kpi.label}
          </Typography>
          <Typography component="dd" variant="h4" fontWeight="fontWeightBold" sx={{ m: 0 }}>
            {kpi.value}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {kpi.hint}
          </Typography>
        </Paper>
      ))}
    </Box>
  );
}
