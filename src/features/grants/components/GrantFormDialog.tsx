import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useCreateGrant, useUpdateGrant } from '../hooks/useGrantMutations';
import { useCoordinators } from '../hooks/useGrantQueries';
import {
  grantFormSchema,
  isGrantFormField,
  toGrantCreateInput,
  toGrantFormValues,
  toGrantUpdateInput,
  type GrantFormValues,
} from '../schemas';
import type { Grant } from '../types';
import { grantErrorMessage, grantFieldErrors } from '../utils/grantErrors';
import { GrantFormFields } from './GrantFormFields';

export type GrantFormDialogProps = {
  /** Grantul editat; lipsește pentru „Grant nou”. */
  grant?: Grant;
  onClose: () => void;
  onSaved: (message: string) => void;
};

/**
 * Dialogul „Grant nou” / editare (Administrator). Coordonatorul se alege dintre utilizatorii cu
 * rolul Coordonator grant. Erorile backend-ului apar lângă câmpuri (422 ore sub consum, 409 cod
 * existent); restul, deasupra formularului.
 */
export function GrantFormDialog({ grant, onClose, onSaved }: GrantFormDialogProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const coordinatorsQuery = useCoordinators();
  const createMutation = useCreateGrant();
  const updateMutation = useUpdateGrant();
  const [submitError, setSubmitError] = useState<string>();
  const isEdit = grant?.id !== undefined;

  const form = useForm<GrantFormValues>({
    resolver: zodResolver(grantFormSchema),
    defaultValues: toGrantFormValues(grant),
  });
  const { isSubmitting } = form.formState;

  const handleSave = form.handleSubmit(async (values) => {
    setSubmitError(undefined);
    try {
      if (grant?.id !== undefined) {
        await updateMutation.mutateAsync({ id: grant.id, input: toGrantUpdateInput(values) });
        onSaved(`Grantul ${values.cod} a fost actualizat.`);
      } else {
        await createMutation.mutateAsync(toGrantCreateInput(values));
        onSaved(`Grantul ${values.cod} a fost creat.`);
      }
    } catch (error) {
      let shownOnFields = 0;
      for (const [field, message] of Object.entries(grantFieldErrors(error, !isEdit))) {
        if (isGrantFormField(field)) {
          form.setError(field, { type: 'server', message });
          shownOnFields += 1;
        }
      }
      if (shownOnFields === 0) {
        setSubmitError(grantErrorMessage(error));
      }
    }
  });

  return (
    <Dialog
      open
      onClose={isSubmitting ? undefined : onClose}
      fullScreen={fullScreen}
      fullWidth
      maxWidth="sm"
      aria-labelledby="grant-form-title"
    >
      <DialogTitle id="grant-form-title">{isEdit ? 'Editează grantul' : 'Grant nou'}</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id="grant-form"
          noValidate
          onSubmit={handleSave}
          spacing={2}
          sx={{ pt: 1 }}
        >
          {submitError && <Alert severity="error">{submitError}</Alert>}
          {coordinatorsQuery.isError && (
            <Alert severity="warning">
              Lista coordonatorilor nu a putut fi încărcată.{' '}
              {grantErrorMessage(coordinatorsQuery.error)}
            </Alert>
          )}
          <GrantFormFields
            form={form}
            coordinators={coordinatorsQuery.data ?? []}
            isEdit={isEdit}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isSubmitting}>
          Renunță
        </Button>
        <Button
          type="submit"
          form="grant-form"
          variant="contained"
          disabled={isSubmitting}
          startIcon={isSubmitting ? <CircularProgress size="1em" color="inherit" /> : undefined}
        >
          Salvează
        </Button>
      </DialogActions>
    </Dialog>
  );
}
