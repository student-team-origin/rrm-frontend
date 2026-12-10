import {
  Box,
  Button,
  CircularProgress,
  Stack,
  TableCell,
  TableRow,
  Typography,
} from '@mui/material';
import { formatDateTimeRange } from '../../../shared/utils/formatDate';
import type { Reservation } from '../types';
import { canCancel, canCheckIn } from '../utils/reservationRules';
import { ReservationStatusChip } from './ReservationStatusChip';

export type ReservationRowProps = {
  reservation: Reservation;
  /** Numele resursei rezervate (sau un înlocuitor, cât timp nu e încărcat). */
  resourceName: string;
  /** Ora curentă: butonul Check-in apare doar în fereastra de check-in. */
  now: Date;
  /** `true` cât timp check-in-ul acestei rezervări e în curs. */
  checkingIn: boolean;
  onOpenDetail: (reservation: Reservation) => void;
  onCheckIn: (reservation: Reservation) => void;
  onCancel: (reservation: Reservation) => void;
};

/**
 * Un rând din „Rezervările mele”. Starea vine imediat după resursă, ca pe telefon să fie vizibilă
 * fără derulare orizontală.
 */
export function ReservationRow({
  reservation,
  resourceName,
  now,
  checkingIn,
  onOpenDetail,
  onCheckIn,
  onCancel,
}: ReservationRowProps) {
  const interval =
    reservation.start && reservation.sfarsit
      ? formatDateTimeRange(reservation.start, reservation.sfarsit)
      : undefined;
  // Numele accesibil al butoanelor: pe aceeași pagină pot fi mai multe rezervări ale aceleiași
  // resurse, deci intervalul le deosebește pentru cititoarele de ecran.
  const label = interval ? `${resourceName}, ${interval}` : resourceName;

  return (
    <TableRow hover>
      <TableCell sx={{ fontWeight: 'fontWeightMedium', whiteSpace: 'nowrap' }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              display: 'grid',
              placeItems: 'center',
              p: 1,
              bgcolor: 'action.selected',
              borderRadius: 1,
            }}
          >
            <img src="/figma/box.svg" alt="" />
          </Box>
          <Box>
            <Typography variant="subtitle2">{resourceName}</Typography>
            {reservation.id !== undefined && (
              <Typography variant="caption" color="text.secondary">
                Rezervare #{reservation.id}
              </Typography>
            )}
          </Box>
        </Stack>
      </TableCell>
      <TableCell>
        {reservation.stare ? <ReservationStatusChip status={reservation.stare} /> : '—'}
      </TableCell>
      <TableCell sx={{ whiteSpace: 'nowrap' }}>{interval ?? '—'}</TableCell>
      <TableCell align="right">{reservation.oreSolicitate ?? '—'}</TableCell>
      <TableCell align="right">
        <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
          {canCheckIn(reservation, now) && (
            <Button
              size="small"
              variant="contained"
              aria-label={`Check-in la rezervarea ${label}`}
              disabled={checkingIn}
              startIcon={checkingIn ? <CircularProgress size="1em" color="inherit" /> : undefined}
              onClick={() => onCheckIn(reservation)}
            >
              Check-in
            </Button>
          )}
          <Button
            size="small"
            aria-label={`Detalii rezervare ${label}`}
            onClick={() => onOpenDetail(reservation)}
          >
            Detalii
          </Button>
          {canCancel(reservation) && (
            <Button
              size="small"
              color="error"
              aria-label={`Anulează rezervarea ${label}`}
              onClick={() => onCancel(reservation)}
            >
              Anulează
            </Button>
          )}
        </Stack>
      </TableCell>
    </TableRow>
  );
}
