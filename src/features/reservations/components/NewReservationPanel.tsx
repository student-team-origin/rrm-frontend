import { Alert, Button, LinearProgress, Paper, Stack, Typography } from '@mui/material';
import { toApiError } from '../../../api/client';
import { design } from '../../../theme';
import { useGrants } from '../hooks/useGrants';
import type { Reservation } from '../types';
import { NewReservationForm, type ReservationDraft } from './NewReservationForm';

type NewReservationPanelProps = {
  resourceId: number;
  resourceName: string;
  draft?: ReservationDraft;
  onCreated: (reservation: Reservation) => void;
};

/** Afișează formularul în pagina resursei și gestionează încărcarea granturilor. */
export function NewReservationPanel({
  resourceId,
  resourceName,
  draft,
  onCreated,
}: NewReservationPanelProps) {
  const grants = useGrants();

  return (
    <Paper
      component="section"
      id="rezervare-resursa"
      aria-labelledby="new-reservation-title"
      tabIndex={-1}
      variant="outlined"
      sx={{
        minWidth: 0,
        p: 2.5,
        borderRadius: `${design.surfaceRadius}px`,
        scrollMarginTop: (theme) => `calc(${design.topbarHeight}px + ${theme.spacing(2)})`,
      }}
    >
      <Stack spacing={2}>
        <Stack spacing={0.5}>
          <Typography id="new-reservation-title" component="h2" variant="h6">
            Rezervă această resursă
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Cererea intră în aprobare la coordonatorul grantului.
          </Typography>
        </Stack>
        {grants.data && grants.data.length > 0 ? (
          <NewReservationForm
            resourceId={resourceId}
            resourceName={resourceName}
            grants={grants.data}
            draft={draft}
            onCreated={onCreated}
          />
        ) : (
          <>
            {grants.isPending && <LinearProgress aria-label="Se încarcă granturile" />}
            {grants.isError && (
              <Alert
                severity="error"
                action={
                  <Button color="inherit" size="small" onClick={() => grants.refetch()}>
                    Reîncearcă
                  </Button>
                }
              >
                Granturile nu au putut fi încărcate. {toApiError(grants.error).message}
              </Alert>
            )}
            {grants.data?.length === 0 && (
              <Alert severity="info">
                Nu faci parte din niciun grant, deci nu poți rezerva resurse. Cere coordonatorului
                grantului să te adauge ca membru.
              </Alert>
            )}
          </>
        )}
      </Stack>
    </Paper>
  );
}
