import { Box, Paper, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { design } from '../../../theme';

/** Ascunde vizual un element, dar îl lasă accesibil cititoarelor de ecran. */
const VISUALLY_HIDDEN = {
  position: 'absolute',
  width: 1,
  height: 1,
  p: 0,
  m: -0.125,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
} as const;

export type ChartCardProps = {
  title: string;
  /** Datele graficului ca tabel (ascuns vizual), ca valorile să nu fie transmise doar prin grafic. */
  table: { columns: [string, string]; rows: [string, string][] };
  children: ReactNode;
};

/** Cardul unui grafic: titlul, graficul și tabelul cu aceleași date pentru cititoarele de ecran. */
export function ChartCard({ title, table, children }: ChartCardProps) {
  return (
    <Paper
      component="section"
      variant="outlined"
      aria-label={title}
      sx={{ p: 2.5, borderRadius: `${design.surfaceRadius}px`, minWidth: 0 }}
    >
      <Typography variant="subtitle1" component="h2" fontWeight="fontWeightBold" sx={{ mb: 2 }}>
        {title}
      </Typography>
      {children}
      <Box component="table" sx={VISUALLY_HIDDEN}>
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">{table.columns[0]}</th>
            <th scope="col">{table.columns[1]}</th>
          </tr>
        </thead>
        <tbody>
          {table.rows.map(([label, value]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </Box>
    </Paper>
  );
}
