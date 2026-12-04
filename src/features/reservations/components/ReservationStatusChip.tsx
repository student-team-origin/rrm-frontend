import { Chip } from '@mui/material';
import { alpha, darken } from '@mui/material/styles';
import { reservationStatusColors, reservationStatusLabels } from '../../../theme';
import type { ReservationStatus } from '../types';

export type ReservationStatusChipProps = {
  status: ReservationStatus;
};

/** Starea unei rezervări ca Chip colorat, cu culorile și etichetele din `theme.ts`. */
export function ReservationStatusChip({ status }: ReservationStatusChipProps) {
  const color = reservationStatusColors[status];
  return (
    <Chip
      label={reservationStatusLabels[status]}
      size="small"
      sx={{
        bgcolor: alpha(color, 0.12),
        color: darken(color, 0.3),
        fontWeight: 'fontWeightBold',
      }}
    />
  );
}
