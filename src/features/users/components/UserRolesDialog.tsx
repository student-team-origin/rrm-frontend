import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { ScopeOption } from '../hooks/useScopeOptions';
import { useReplaceUserRoles } from '../hooks/useUserMutations';
import {
  isFormField,
  toRoleRows,
  toScopedRoles,
  userRolesSchema,
  type UserRolesFormValues,
} from '../schemas';
import type { User } from '../types';
import { userErrorMessage, userFieldErrors } from '../utils/userErrors';
import { RoleScopeEditor } from './RoleScopeEditor';

export type UserRolesDialogProps = {
  user: User;
  grants: ScopeOption[];
  labs: ScopeOption[];
  onClose: () => void;
  onSaved: () => void;
};

/**
 * Editarea rolurilor cu scop ale unui utilizator (`PUT /users/{id}/roles`). Lista trimisă
 * înlocuiește complet rolurile existente.
 */
export function UserRolesDialog({ user, grants, labs, onClose, onSaved }: UserRolesDialogProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const rolesMutation = useReplaceUserRoles();
  const [submitError, setSubmitError] = useState<string>();
  const form = useForm<UserRolesFormValues>({
    resolver: zodResolver(userRolesSchema),
    defaultValues: { roluri: toRoleRows(user.roluri) },
  });
  const { isSubmitting } = form.formState;

  const handleSave = form.handleSubmit(async (values) => {
    if (user.id === undefined) {
      return;
    }
    setSubmitError(undefined);
    try {
      await rolesMutation.mutateAsync({ id: user.id, roles: toScopedRoles(values.roluri) });
      onSaved();
    } catch (error) {
      let shownOnFields = 0;
      for (const [field, message] of Object.entries(userFieldErrors(error))) {
        if (isFormField(userRolesSchema, field)) {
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
      aria-labelledby="user-roles-title"
    >
      <DialogTitle id="user-roles-title">Roluri</DialogTitle>
      <DialogContent>
        <Stack component="form" id="user-roles-form" noValidate onSubmit={handleSave} spacing={2}>
          <DialogContentText>
            {user.nume} · {user.email}
          </DialogContentText>
          {submitError && <Alert severity="error">{submitError}</Alert>}
          <RoleScopeEditor control={form.control} grants={grants} labs={labs} />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isSubmitting}>
          Renunță
        </Button>
        <Button
          type="submit"
          form="user-roles-form"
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
