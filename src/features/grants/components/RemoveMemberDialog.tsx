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
import { useRemoveGrantMember } from '../hooks/useGrantMutations';
import type { GrantMember } from '../types';
import { memberErrorMessage } from '../utils/grantErrors';

export type RemoveMemberDialogProps = {
  grantId: number;
  grantCode: string;
  member: GrantMember;
  onClose: () => void;
  onRemoved: () => void;
};

/** Confirmarea eliminării unui membru din grant. Rezervările lui existente rămân neschimbate. */
export function RemoveMemberDialog({
  grantId,
  grantCode,
  member,
  onClose,
  onRemoved,
}: RemoveMemberDialogProps) {
  const removeMutation = useRemoveGrantMember(grantId);
  const isRemoving = removeMutation.isPending;

  const handleConfirm = () => {
    if (member.utilizatorId === undefined) {
      return;
    }
    removeMutation.mutate(member.utilizatorId, { onSuccess: onRemoved });
  };

  return (
    <Dialog
      open
      onClose={isRemoving ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="remove-member-title"
    >
      <DialogTitle id="remove-member-title">Elimină membrul</DialogTitle>
      <DialogContent>
        {removeMutation.isError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {memberErrorMessage(removeMutation.error)}
          </Alert>
        )}
        <DialogContentText>
          Sigur îl elimini pe {member.nume} din grantul {grantCode}? Nu va mai putea rezerva pe
          orele grantului; rezervările existente rămân.
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isRemoving}>
          Renunță
        </Button>
        <Button
          color="error"
          variant="contained"
          onClick={handleConfirm}
          disabled={isRemoving}
          startIcon={isRemoving ? <CircularProgress size="1em" color="inherit" /> : undefined}
        >
          Elimină
        </Button>
      </DialogActions>
    </Dialog>
  );
}
