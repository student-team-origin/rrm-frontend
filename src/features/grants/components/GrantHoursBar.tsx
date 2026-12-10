import { Box, LinearProgress, Stack, Typography } from '@mui/material';
import { formatHours } from '../../reservations/utils/formatHours';
import type { Grant } from '../types';

/** Pragurile de culoare ale barei: avertizare de la 75%, eroare de la 90% din orele alocate. */
const WARNING_PERCENT = 75;
const ERROR_PERCENT = 90;

export type GrantHoursBarProps = { grant: Grant };

/** Soldul de ore al unui grant: consumate din alocate, rămase și bara de progres. */
export function GrantHoursBar({ grant }: GrantHoursBarProps) {
  const allocated = grant.oreAlocate ?? 0;
  const consumed = grant.oreConsumate ?? 0;
  const remaining = grant.oreRamase ?? Math.max(allocated - consumed, 0);
  const percent = allocated > 0 ? Math.min((consumed / allocated) * 100, 100) : 0;
  const color =
    percent >= ERROR_PERCENT ? 'error' : percent >= WARNING_PERCENT ? 'warning' : 'primary';

  return (
    <Box>
      <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="body2" color="text.secondary">
          Consumate {formatHours(consumed)} din {formatHours(allocated)}
        </Typography>
        <Typography variant="body2" fontWeight="fontWeightBold">
          Rămase {formatHours(remaining)}
        </Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={percent}
        color={color}
        aria-label={`Ore consumate din grantul ${grant.cod ?? ''}`}
        sx={{ height: 8, borderRadius: 1 }}
      />
    </Box>
  );
}
