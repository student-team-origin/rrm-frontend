import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Button, CircularProgress, Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { getHttpStatus, toApiError } from '../../../api/client';
import { useCreateReservation } from '../hooks/useCreateReservation';
import {
  isNewReservationField,
  newReservationSchema,
  toDateTimeInput,
  toReservationInput,
  type NewReservationValues,
} from '../schemas';
import type { Grant, Reservation } from '../types';
import {
  fitToFreeInterval,
  toCreateReservationError,
  type CreateReservationError,
  type FreeSlot,
} from '../utils/reservationErrors';
import { durationHours, formatHours } from '../utils/formatHours';
import { isGrantUsable } from '../utils/grantRules';
import { CreateReservationErrorAlert } from './CreateReservationErrorAlert';
import { ReservationSummary } from './ReservationSummary';
import { NewReservationFields } from './NewReservationFields';

/** Intervalul selectat în calendar. */
export type ReservationDraft = { start: Date; end: Date };

export type NewReservationFormProps = {
  resourceId: number;
  resourceName: string;
  grants: Grant[];
  draft?: ReservationDraft;
  onCreated: (reservation: Reservation) => void;
};

const schema = newReservationSchema();

/** Mesajul când intervalul liber ales s-a terminat între timp. */
const FREE_INTERVAL_GONE_TEXT = 'Intervalul liber ales s-a terminat între timp. Alege altul.';

/** Formularul de rezervare cu validare și erori afișate lângă câmpuri. */
export function NewReservationForm({
  resourceId,
  resourceName,
  grants,
  draft,
  onCreated,
}: NewReservationFormProps) {
  const createReservation = useCreateReservation();
  const [submitError, setSubmitError] = useState<CreateReservationError>();
  const [notice, setNotice] = useState<string>();
  const usableGrants = grants.filter((grant) => isGrantUsable(grant));
  const defaultGrantId = usableGrants.length === 1 ? String(usableGrants[0]?.id) : '';
  const form = useForm<NewReservationValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      start: '',
      sfarsit: '',
      grantId: defaultGrantId,
      scop: '',
    },
  });
  const { setValue, clearErrors } = form;
  const isSubmitting = createReservation.isPending;

  useEffect(() => {
    if (!draft) return;
    setValue('start', toDateTimeInput(draft.start), { shouldDirty: true });
    setValue('sfarsit', toDateTimeInput(draft.end), { shouldDirty: true });
    clearErrors(['start', 'sfarsit']);
    setSubmitError(undefined);
    setNotice(undefined);
  }, [draft, setValue, clearErrors]);

  const handleSubmit = form.handleSubmit(async (values) => {
    setSubmitError(undefined);
    setNotice(undefined);
    try {
      const reservation = await createReservation.mutateAsync(
        toReservationInput(resourceId, values),
      );
      form.reset({ start: '', sfarsit: '', grantId: defaultGrantId, scop: '' });
      onCreated(reservation);
    } catch (error) {
      showError(error);
    }
  });

  /** Erorile 400 pe câmpuri merg sub câmpuri; restul (409, 422 etc.), deasupra formularului. */
  const showError = (error: unknown) => {
    const fields = getHttpStatus(error) === 400 ? (toApiError(error).fields ?? {}) : {};
    let shownOnFields = 0;
    Object.entries(fields).forEach(([field, message]) => {
      if (isNewReservationField(field)) {
        form.setError(field, { type: 'server', message });
        shownOnFields += 1;
      }
    });
    if (shownOnFields === 0) {
      setSubmitError(toCreateReservationError(error));
    }
  };

  const handlePickFreeInterval = (free: FreeSlot) => {
    const { start, sfarsit } = form.getValues();
    const durationMs = new Date(sfarsit).getTime() - new Date(start).getTime();
    const interval = fitToFreeInterval(free, Number.isNaN(durationMs) ? 0 : durationMs);
    if (!interval) {
      setSubmitError({ kind: 'other', message: FREE_INTERVAL_GONE_TEXT });
      return;
    }
    form.setValue('start', toDateTimeInput(interval.start), { shouldValidate: true });
    form.setValue('sfarsit', toDateTimeInput(interval.end), { shouldValidate: true });
    setSubmitError(undefined);
    const hours = durationHours(toDateTimeInput(interval.start), toDateTimeInput(interval.end));
    setNotice(
      interval.shortened && hours !== undefined
        ? `Intervalul a fost scurtat la ${formatHours(hours)}, cât mai era liber.`
        : undefined,
    );
  };

  return (
    <Stack
      component="form"
      aria-labelledby="new-reservation-title"
      noValidate
      onSubmit={handleSubmit}
      spacing={2}
      sx={{ minWidth: 0 }}
    >
      {submitError && (
        <CreateReservationErrorAlert
          error={submitError}
          onPickFreeInterval={handlePickFreeInterval}
        />
      )}
      {notice && <Alert severity="info">{notice}</Alert>}
      <NewReservationFields form={form} grants={grants} />
      <ReservationSummary form={form} grants={grants} resourceName={resourceName} />
      <Button
        type="submit"
        variant="contained"
        disabled={isSubmitting}
        startIcon={isSubmitting ? <CircularProgress size="1em" color="inherit" /> : undefined}
      >
        Trimite cererea
      </Button>
    </Stack>
  );
}
