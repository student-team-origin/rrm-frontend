import { useTheme } from '@mui/material';

/** Dimensiunea textului de pe axe și din etichete, în pixeli. */
const AXIS_FONT_SIZE = 12;

/**
 * Culorile comune ale graficelor, din tema MUI. Fiecare grafic are o singură serie, deci o singură
 * culoare (`primary`), fără legendă; textul folosește culorile de text ale temei.
 */
export function useChartStyle() {
  const theme = useTheme();
  const tick = { fill: theme.palette.text.secondary, fontSize: AXIS_FONT_SIZE };
  return {
    bar: theme.palette.primary.main,
    grid: theme.palette.divider,
    cursor: { fill: theme.palette.action.hover },
    tick,
    label: { ...tick, fill: theme.palette.text.primary },
  };
}
