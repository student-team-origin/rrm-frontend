import AddIcon from '@mui/icons-material/Add';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import {
  Alert,
  Box,
  Button,
  LinearProgress,
  Paper,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import dayjs from 'dayjs';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDateTimeRange } from '../../shared/utils/formatDate';
import { design } from '../../theme';
import { useCurrentUser } from '../auth/hooks/useCurrentUser';
import { CancelReservationDialog } from '../reservations/components/CancelReservationDialog';
import { ReservationDetailDialog } from '../reservations/components/ReservationDetailDialog';
import { ReservationStatusChip } from '../reservations/components/ReservationStatusChip';
import { useCheckIn } from '../reservations/hooks/useCheckIn';
import { useGrants } from '../reservations/hooks/useGrants';
import { useMyReservationsState } from '../reservations/hooks/useMyReservationsState';
import { useResourceNames } from '../reservations/hooks/useResourceNames';
import type { Reservation } from '../reservations/types';
import { formatHours } from '../reservations/utils/formatHours';
import {
  canCancel,
  canCheckIn,
  checkInErrorMessage,
  CHECK_IN_CLOSES_AFTER_MINUTES,
} from '../reservations/utils/reservationRules';
import { useNow } from '../resources/hooks/useNow';
import { useResources } from '../resources/hooks/useResources';
import { DashboardGrant, DashboardNotifications } from './DashboardSidebar';
import { DASHBOARD_RESERVATION_LIMIT, useDashboardReservations } from './useDashboardReservations';

const catalogDay = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Bucharest',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function Metric({
  label,
  value,
  note,
  highlighted = false,
}: {
  label: string;
  value?: string | number;
  note?: string;
  highlighted?: boolean;
}) {
  return (
    <Paper
      variant="outlined"
      sx={{ p: 2.5, ...(highlighted ? { bgcolor: design.highlight } : {}) }}
    >
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography
        variant="h4"
        fontWeight={700}
        color={highlighted ? 'primary.main' : 'text.primary'}
      >
        {value ?? '—'}
      </Typography>
      {note && (
        <Typography variant="caption" color="text.secondary">
          {note}
        </Typography>
      )}
    </Paper>
  );
}

function intervalLabel(reservation: Reservation) {
  return reservation.start && reservation.sfarsit
    ? formatDateTimeRange(reservation.start, reservation.sfarsit)
    : 'Interval indisponibil';
}

export function DashboardPage() {
  const { data: user } = useCurrentUser();
  const now = useNow();
  const grants = useGrants();
  const [selectedId, setSelectedId] = useState<number>();
  const selectable = (grants.data ?? []).filter((item) => item.id !== undefined);
  const grant = selectable.find((item) => item.id === selectedId) ?? selectable[0];
  const available = useResources({ disponibilLa: catalogDay.format(now), page: 0, size: 1 });
  const catalog = useResources({ page: 0, size: 1 });
  const reservations = useDashboardReservations(now);
  const state = useMyReservationsState();
  const checkIn = useCheckIn();
  const ready = reservations.items.find((item) => item.id !== undefined && canCheckIn(item, now));
  const upcoming = reservations.items.slice(0, DASHBOARD_RESERVATION_LIMIT);
  const ids = [...upcoming, ...(ready ? [ready] : [])].flatMap((item) =>
    item.resursaId === undefined ? [] : [item.resursaId],
  );
  const names = useResourceNames(ids);

  function nameOf(reservation: Reservation) {
    return reservation.resursaId === undefined
      ? 'Resursă'
      : (names.get(reservation.resursaId) ?? `Resursa #${reservation.resursaId}`);
  }

  function handleCheckIn(id: number | undefined) {
    if (id === undefined) return;
    checkIn.mutate(id, {
      onSuccess: () => state.notify('Check-in efectuat. Rezervarea este acum activă.', 'success'),
      onError: (error) => state.notify(checkInErrorMessage(error), 'error'),
    });
  }

  return (
    <Stack spacing={2.5}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        justifyContent="space-between"
        alignItems={{ sm: 'center' }}
      >
        <Box>
          <Typography variant="h4" component="h1">
            {user?.nume ? `Bună, ${user.nume}` : 'Dashboard'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {dayjs(now).format('dddd, D MMMM YYYY')}
          </Typography>
        </Box>
        <Button
          component={Link}
          to="/resources"
          variant="contained"
          startIcon={<AddIcon />}
          sx={{ alignSelf: { xs: 'flex-start', sm: 'center' } }}
        >
          Rezervare nouă
        </Button>
      </Stack>

      {ready && ready.id !== undefined && (
        <Paper variant="outlined" sx={{ p: 2.5, bgcolor: design.navy, color: 'common.white' }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
            <CalendarTodayOutlinedIcon aria-hidden sx={{ color: design.sidebarMuted }} />
            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle1" fontWeight={700}>
                Check-in disponibil · {nameOf(ready)}
              </Typography>
              <Typography variant="body2" sx={{ color: design.sidebarMuted }}>
                {intervalLabel(ready)} · Confirmă prezența în{' '}
                {Math.max(
                  1,
                  Math.ceil(
                    dayjs(ready.start).add(CHECK_IN_CLOSES_AFTER_MINUTES, 'minute').diff(now) /
                      60_000,
                  ),
                )}{' '}
                min.
              </Typography>
            </Box>
            <Button
              variant="contained"
              disabled={checkIn.isPending}
              onClick={() => handleCheckIn(ready.id)}
            >
              Check-in
            </Button>
          </Stack>
        </Paper>
      )}

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, minmax(0, 1fr))',
            lg: 'repeat(4, minmax(0, 1fr))',
          },
        }}
      >
        <Metric
          label="Rezervări active"
          value={reservations.active}
          note={
            reservations.approved === undefined ? undefined : `${reservations.approved} aprobate`
          }
        />
        <Metric label="În așteptarea aprobării" value={reservations.pending} />
        <Metric
          label="Ore rămase pe grant"
          value={grant?.oreRamase === undefined ? undefined : formatHours(grant.oreRamase)}
          note={grant?.cod}
          highlighted
        />
        <Metric
          label="Resurse disponibile azi"
          value={available.data?.total}
          note={
            catalog.data?.total === undefined ? undefined : `din ${catalog.data.total} în catalog`
          }
        />
      </Box>
      {available.isError && (
        <Alert severity="error">Disponibilitatea resurselor nu a putut fi încărcată.</Alert>
      )}

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          alignItems: 'start',
          gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 2fr) minmax(0, 1fr)' },
        }}
      >
        <Paper component="section" variant="outlined" sx={{ p: 2.5 }}>
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            justifyContent="space-between"
            sx={{ mb: 1.5, flexWrap: 'wrap' }}
          >
            <Typography variant="h6" component="h2">
              Rezervările mele următoare
            </Typography>
            <Button component={Link} to="/reservations" size="small">
              Vezi toate
            </Button>
          </Stack>
          {reservations.isPending && <LinearProgress aria-label="Se încarcă rezervările" />}
          {reservations.isError && (
            <Alert severity="error">Unele rezervări nu au putut fi încărcate.</Alert>
          )}
          {!reservations.isPending && !reservations.isError && upcoming.length === 0 && (
            <Typography color="text.secondary">Nu ai rezervări în curs sau viitoare.</Typography>
          )}
          <Stack
            component="ul"
            sx={{ listStyle: 'none', p: 0, m: 0 }}
            divider={
              <Box component="li" aria-hidden sx={{ borderBottom: 1, borderColor: 'divider' }} />
            }
          >
            {upcoming.map((reservation) => (
              <Stack
                component="li"
                key={reservation.id}
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1}
                alignItems={{ sm: 'center' }}
                sx={{ py: 1.5 }}
              >
                <Box sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                  <Typography variant="subtitle2">{nameOf(reservation)}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {intervalLabel(reservation)}
                  </Typography>
                </Box>
                {reservation.stare && (
                  <Box>
                    <ReservationStatusChip status={reservation.stare} />
                  </Box>
                )}
                {reservation.id !== undefined && (
                  <Stack direction="row" flexWrap="wrap">
                    <Button
                      size="small"
                      aria-label={`Detalii pentru ${nameOf(reservation)}, ${intervalLabel(reservation)}`}
                      onClick={() => state.openDetail(reservation)}
                    >
                      Detalii
                    </Button>
                    {canCheckIn(reservation, now) && reservation.id !== ready?.id && (
                      <Button
                        size="small"
                        disabled={checkIn.isPending}
                        onClick={() => handleCheckIn(reservation.id)}
                      >
                        Check-in
                      </Button>
                    )}
                    {canCancel(reservation, now) && (
                      <Button
                        size="small"
                        color="error"
                        onClick={() => state.openCancel(reservation, nameOf(reservation))}
                      >
                        Anulează
                      </Button>
                    )}
                  </Stack>
                )}
              </Stack>
            ))}
          </Stack>
        </Paper>
        <Stack spacing={2}>
          {user?.id !== undefined && <DashboardNotifications userId={user.id} />}
          <DashboardGrant
            grants={selectable}
            grant={grant}
            loading={grants.isPending}
            error={grants.isError}
            onChange={setSelectedId}
          />
        </Stack>
      </Box>

      {state.detailId !== undefined && (
        <ReservationDetailDialog
          reservationId={state.detailId}
          onClose={state.closeDetail}
          onCancel={state.openCancel}
        />
      )}
      {state.cancelTarget && (
        <CancelReservationDialog
          reservation={state.cancelTarget.reservation}
          resourceName={state.cancelTarget.resourceName}
          onClose={state.closeCancel}
          onCancelled={state.notifyCancelled}
        />
      )}
      <Snackbar
        open={state.feedback !== undefined}
        autoHideDuration={5000}
        onClose={state.clearFeedback}
      >
        {state.feedback && (
          <Alert severity={state.feedback.severity} onClose={state.clearFeedback}>
            {state.feedback.message}
          </Alert>
        )}
      </Snackbar>
    </Stack>
  );
}
