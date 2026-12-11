import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Alert, Box, Button, LinearProgress, Snackbar, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { getHttpStatus, toApiError } from '../../../api/client';
import { design } from '../../../theme';
import { NewReservationPanel } from '../../reservations/components/NewReservationPanel';
import type { ReservationDraft } from '../../reservations/components/NewReservationForm';
import { useLabs } from '../hooks/useLabs';
import { useResource } from '../hooks/useResource';
import { parseResourceId } from '../utils/resourcePaths';
import { AvailabilityLegend } from './AvailabilityLegend';
import { ResourceAvailabilityPanel } from './ResourceAvailabilityPanel';
import { ResourceDetails } from './ResourceDetails';
import { ResourceIllustration } from './ResourceIllustration';
import { ResourceStatusChip } from './ResourceStatusChip';

/** Mesajul pentru o resursă inexistentă (id greșit în URL sau resursă ștearsă). */
const NOT_FOUND_TEXT = 'Resursa nu există sau a fost ștearsă.';

/** Confirmarea după trimiterea unei cereri de rezervare. */
const CREATED_TEXT = 'Cererea a fost trimisă și așteaptă aprobarea.';

/**
 * Pagina „Detaliu resursă” (`/resources/:resourceId`): datele resursei și calendarul ei de
 * disponibilitate. Pentru o resursă activă, formularul este integrat în pagină și poate prelua
 * intervalul selectat în calendar.
 */
export function ResourceDetailPage() {
  const resourceId = parseResourceId(useParams().resourceId);
  const resourceQuery = useResource(resourceId);
  const labs = useLabs();
  const [draft, setDraft] = useState<ReservationDraft & { resourceId: number }>();
  const [createdOpen, setCreatedOpen] = useState(false);

  const resource = resourceQuery.data;
  const laboratory = labs.data?.find((lab) => lab.id === resource?.laboratorId);
  const isNotFound = resourceId === undefined || getHttpStatus(resourceQuery.error) === 404;

  const backLink = (
    <Button
      component={RouterLink}
      to="/resources"
      size="small"
      startIcon={<ArrowBackIcon />}
      sx={{ mb: 2 }}
    >
      Catalog resurse
    </Button>
  );

  if (isNotFound) {
    return (
      <>
        {backLink}
        <Alert severity="warning">{NOT_FOUND_TEXT}</Alert>
      </>
    );
  }
  if (resourceQuery.isError) {
    return (
      <>
        {backLink}
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => resourceQuery.refetch()}>
              Reîncearcă
            </Button>
          }
        >
          Resursa nu a putut fi încărcată. {toApiError(resourceQuery.error).message}
        </Alert>
      </>
    );
  }
  if (!resource) {
    return (
      <>
        {backLink}
        <LinearProgress aria-label="Se încarcă resursa" />
      </>
    );
  }

  const isBookable = resource.stare === 'Activa';
  const handleSelectInterval = (interval: ReservationDraft) => {
    setDraft({ ...interval, resourceId });
    const panel = document.getElementById('rezervare-resursa');
    panel?.focus({ preventScroll: true });
    panel?.scrollIntoView?.({ block: 'nearest' });
  };

  return (
    <>
      {backLink}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ mb: 2, justifyContent: 'space-between', alignItems: { sm: 'center' } }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
          <Typography variant="h4" component="h1">
            {resource.denumire}
          </Typography>
          {resource.stare && <ResourceStatusChip status={resource.stare} />}
        </Stack>
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            lg: isBookable ? 'minmax(0, 7fr) minmax(0, 4fr)' : 'minmax(0, 1fr)',
          },
          gap: 2.5,
          alignItems: 'start',
        }}
      >
        <Stack spacing={2} sx={{ minWidth: 0 }}>
          {resource.denumire === 'Braț robotic UR5' && <ResourceIllustration />}
          <Stack
            component="nav"
            direction="row"
            spacing={1}
            aria-label="Secțiunile resursei"
            sx={{ borderBottom: 1, borderColor: 'divider' }}
          >
            <Button href="#resursa-date">Detalii</Button>
            <Button href="#resursa-disponibilitate">Disponibilitate</Button>
          </Stack>
          <Box id="resursa-date" sx={{ scrollMarginTop: design.topbarHeight + 16 }}>
            <ResourceDetails resource={resource} laboratory={laboratory} />
          </Box>
        </Stack>
        {isBookable && (
          <NewReservationPanel
            key={resourceId}
            resourceId={resourceId}
            resourceName={resource.denumire ?? `Resursa #${resourceId}`}
            draft={draft?.resourceId === resourceId ? draft : undefined}
            onCreated={() => {
              setDraft(undefined);
              setCreatedOpen(true);
            }}
          />
        )}
      </Box>

      <Box
        component="section"
        id="resursa-disponibilitate"
        sx={{ mt: 2, scrollMarginTop: design.topbarHeight + 16 }}
      >
        <Typography variant="h5" component="h2" sx={{ mb: 1 }}>
          Disponibilitate
        </Typography>
        {isBookable && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Selectează în calendar un interval liber pentru a-l completa în formular.
          </Typography>
        )}
        <ResourceAvailabilityPanel
          resourceId={resourceId}
          resource={resource}
          onSelectInterval={isBookable ? handleSelectInterval : undefined}
        />
        <AvailabilityLegend />
      </Box>

      <Snackbar
        open={createdOpen}
        autoHideDuration={8000}
        onClose={() => setCreatedOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity="success"
          variant="filled"
          action={
            <Button color="inherit" size="small" component={RouterLink} to="/reservations">
              Rezervările mele
            </Button>
          }
        >
          {CREATED_TEXT}
        </Alert>
      </Snackbar>
    </>
  );
}
