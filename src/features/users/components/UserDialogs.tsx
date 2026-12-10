import type { ScopeOption } from '../hooks/useScopeOptions';
import type { UserDialog } from '../hooks/useUserActions';
import { DeactivateUserDialog } from './DeactivateUserDialog';
import { EditUserDialog } from './EditUserDialog';
import { InviteUserDialog } from './InviteUserDialog';
import { UserRolesDialog } from './UserRolesDialog';

export type UserDialogsProps = {
  dialog: UserDialog;
  grants: ScopeOption[];
  labs: ScopeOption[];
  onClose: () => void;
  onSuccess: (message: string) => void;
};

/** Dialogul deschis în pagina Utilizatori (invitare, editare, roluri sau dezactivare). */
export function UserDialogs({ dialog, grants, labs, onClose, onSuccess }: UserDialogsProps) {
  switch (dialog?.type) {
    case 'invite':
      return (
        <InviteUserDialog
          grants={grants}
          labs={labs}
          onClose={onClose}
          onInvited={(user) => onSuccess(`Invitația a fost trimisă la ${user.email}.`)}
        />
      );
    case 'edit':
      return (
        <EditUserDialog
          user={dialog.user}
          onClose={onClose}
          onSaved={() => onSuccess('Utilizatorul a fost actualizat.')}
        />
      );
    case 'roles':
      return (
        <UserRolesDialog
          user={dialog.user}
          grants={grants}
          labs={labs}
          onClose={onClose}
          onSaved={() => onSuccess(`Rolurile lui „${dialog.user.nume}” au fost salvate.`)}
        />
      );
    case 'deactivate':
      return (
        <DeactivateUserDialog
          user={dialog.user}
          onClose={onClose}
          onDeactivated={() => onSuccess(`Contul lui „${dialog.user.nume}” a fost dezactivat.`)}
        />
      );
    default:
      return null;
  }
}
