import { Paper, Stack, Typography } from '@mui/material';
import { useWatch, type UseFormReturn } from 'react-hook-form';
import { formatDateTimeRange } from '../../../shared/utils/formatDate';
import { design } from '../../../theme';
import type { NewReservationValues } from '../schemas';
import type { Grant } from '../types';
import { durationHours, formatHours } from '../utils/formatHours';

type ReservationSummaryProps = {
  form: UseFormReturn<NewReservationValues>;
  grants: Grant[];
  resourceName: string;
};

/** Rezumatul actualizat din câmpurile formularului înainte de trimitere. */
export function ReservationSummary({ form, grants, resourceName }: ReservationSummaryProps) {
  const [start, end, grantId] = useWatch({
    control: form.control,
    name: ['start', 'sfarsit', 'grantId'],
  });
  const duration = durationHours(start, end);
  const grant = grants.find(({ id }) => String(id) === grantId);

  return (
    <Paper
      component="aside"
      aria-label="Rezumat rezervare"
      variant="outlined"
      sx={{ p: 2, bgcolor: design.tableHeader }}
    >
      <Stack spacing={1}>
        <Typography variant="subtitle2">Rezumat rezervare</Typography>
        <Typography variant="body2" fontWeight={600}>
          {resourceName}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {duration === undefined
            ? 'Alege un interval pentru a vedea rezumatul.'
            : formatDateTimeRange(start, end)}
        </Typography>
        {grant && (
          <Typography variant="body2" color="text.secondary">
            {grant.cod} · {formatHours(grant.oreRamase ?? 0)} rămase
          </Typography>
        )}
      </Stack>
    </Paper>
  );
}
