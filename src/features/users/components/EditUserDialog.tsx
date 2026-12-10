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
} from '@mui/material';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useUpdateUser } from '../hooks/useUserMutations';
import { editUserSchema, isFormField, toEditUserValues, type EditUserFormValues } from '../schemas';
import type { User } from '../types';
import { userErrorMessage, userFieldErrors } from '../utils/userErrors';

export type EditUserDialogProps = {
  user: User;
  onClose: () => void;
  onSaved: () => void;
};

/** Editarea numelui unui utilizator (`PATCH /users/{id}`). E-mailul nu se poate schimba. */
export function EditUserDialog({ user, onClose, onSaved }: EditUserDialogProps) {
  const updateMutation = useUpdateUser();
  const [submitError, setSubmitError] = useState<string>();
  const form = useForm<EditUserFormValues>({
    resolver: zodResolver(editUserSchema),
    defaultValues: toEditUserValues(user),
  });
  const { isSubmitting } = form.formState;

  const handleSave = form.handleSubmit(async (values) => {
    if (user.id === undefined) {
      return;
    }
    setSubmitError(undefined);
    try {
      await updateMutation.mutateAsync({ id: user.id, input: { nume: values.nume } });
      onSaved();
    } catch (error) {
      let shownOnFields = 0;
      for (const [field, message] of Object.entries(userFieldErrors(error))) {
        if (isFormField(editUserSchema, field)) {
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
      fullWidth
      maxWidth="xs"
      aria-labelledby="edit-user-title"
    >
      <DialogTitle id="edit-user-title">Editează utilizatorul</DialogTitle>
      <DialogContent>
        <Stack
          component="form"
          id="edit-user-form"
          noValidate
          onSubmit={handleSave}
          spacing={2}
          sx={{ pt: 1 }}
        >
          {submitError && <Alert severity="error">{submitError}</Alert>}
          <Controller
            name="nume"
            control={form.control}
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
          <TextField label="E-mail" value={user.email ?? ''} disabled />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isSubmitting}>
          Renunță
        </Button>
        <Button
          type="submit"
          form="edit-user-form"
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
