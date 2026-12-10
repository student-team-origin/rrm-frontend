import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import { useUpdateUser } from '../hooks/useUserMutations';
import type { User } from '../types';
import { userErrorMessage } from '../utils/userErrors';

export type DeactivateUserDialogProps = {
  user: User;
  onClose: () => void;
  onDeactivated: () => void;
};

/**
 * Confirmarea dezactivării unui cont (`PATCH /users/{id}` cu `activ: false`). La 409 (ex. propriul
 * cont) afișează motivul primit de la backend.
 */
export function DeactivateUserDialog({ user, onClose, onDeactivated }: DeactivateUserDialogProps) {
  const updateMutation = useUpdateUser();
  const isSaving = updateMutation.isPending;

  const handleConfirm = () => {
    if (user.id === undefined) {
      return;
    }
    updateMutation.mutate({ id: user.id, input: { activ: false } }, { onSuccess: onDeactivated });
  };

  return (
    <Dialog
      open
      onClose={isSaving ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="deactivate-user-title"
    >
      <DialogTitle id="deactivate-user-title">Dezactivează contul</DialogTitle>
      <DialogContent>
        {updateMutation.isError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {userErrorMessage(updateMutation.error)}
          </Alert>
        )}
        <DialogContentText>
          Sigur dezactivezi contul lui „{user.nume}”? Nu se va mai putea autentifica, iar sesiunile
          deschise se închid. Contul poate fi reactivat oricând.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isSaving}>
          Renunță
        </Button>
        <Button
          color="error"
          variant="contained"
          onClick={handleConfirm}
          disabled={isSaving}
          startIcon={isSaving ? <CircularProgress size="1em" color="inherit" /> : undefined}
        >
          Dezactivează
        </Button>
      </DialogActions>
    </Dialog>
  );
}
