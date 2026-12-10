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
  TextField,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import type { ScopeOption } from '../hooks/useScopeOptions';
import { useInviteUser } from '../hooks/useUserMutations';
import {
  emptyInviteValues,
  inviteUserSchema,
  isFormField,
  toUserCreateInput,
  type InviteUserFormValues,
} from '../schemas';
import type { User } from '../types';
import { userErrorMessage, userFieldErrors } from '../utils/userErrors';
import { RoleScopeEditor } from './RoleScopeEditor';

export type InviteUserDialogProps = {
  grants: ScopeOption[];
  labs: ScopeOption[];
  onClose: () => void;
  onInvited: (user: User) => void;
};

/**
 * Dialogul „Invită utilizator” (`POST /users`): nume, e-mail și roluri cu scop. Erorile
 * backend-ului ajung lângă câmpuri (409 e-mail existent, 400 rol invalid); restul, deasupra.
 */
export function InviteUserDialog({ grants, labs, onClose, onInvited }: InviteUserDialogProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const inviteMutation = useInviteUser();
  const [submitError, setSubmitError] = useState<string>();

  const form = useForm<InviteUserFormValues>({
    resolver: zodResolver(inviteUserSchema),
    defaultValues: emptyInviteValues(),
  });
  const { control } = form;
  const { isSubmitting } = form.formState;

  const handleInvite = form.handleSubmit(async (values) => {
    setSubmitError(undefined);
    try {
      onInvited(await inviteMutation.mutateAsync(toUserCreateInput(values)));
    } catch (error) {
      let shownOnFields = 0;
      for (const [field, message] of Object.entries(userFieldErrors(error))) {
        if (isFormField(inviteUserSchema, field)) {
          form.setError(field, { type: 'server', message });
          shownOnFields += 1;
        }
      }
      if (shownOnFields === 0) {
        setSubmitError(userErrorMessage(error));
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
      aria-labelledby="invite-user-title"
    >
      <DialogTitle id="invite-user-title">Invită utilizator</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id="invite-user-form"
          noValidate
          onSubmit={handleInvite}
          spacing={2}
          sx={{ pt: 1 }}
        >
          {submitError && <Alert severity="error">{submitError}</Alert>}
          <Controller
            name="nume"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="Nume"
                required
                autoFocus
                error={!!fieldState.error}
                helperText={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="email"
            control={control}
            render={({ field, fieldState }) => (
              <TextField
                {...field}
                label="E-mail"
                type="email"
                required
                error={!!fieldState.error}
                helperText={fieldState.error?.message ?? 'Primește pe e-mail o parolă temporară.'}
              />
            )}
          />
          <RoleScopeEditor control={control} grants={grants} labs={labs} />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isSubmitting}>
          Renunță
        </Button>
        <Button
          type="submit"
          form="invite-user-form"
          variant="contained"
          disabled={isSubmitting}
          startIcon={isSubmitting ? <CircularProgress size="1em" color="inherit" /> : undefined}
        >
          Trimite invitația
        </Button>
      </DialogActions>
    </Dialog>
  );
}
