import { useState } from 'react';
import type { User } from '../types';
import { userErrorMessage } from '../utils/userErrors';
import { useUpdateUser } from './useUserMutations';

/** Dialogul deschis în pagina Utilizatori. */
export type UserDialog =
  | { type: 'invite' }
  | { type: 'edit'; user: User }
  | { type: 'roles'; user: User }
  | { type: 'deactivate'; user: User }
  | null;

/** Mesajul afișat în Snackbar după o acțiune. */
export type UserFeedback = { message: string; severity: 'success' | 'error' } | null;

/**
 * Starea acțiunilor din pagina Utilizatori: ce dialog e deschis, mesajul de feedback și
 * reactivarea unui cont direct din rând (dezactivarea cere confirmare, într-un dialog).
 */
export function useUserActions() {
  const [dialog, setDialog] = useState<UserDialog>(null);
  const [feedback, setFeedback] = useState<UserFeedback>(null);
  const updateMutation = useUpdateUser();

  const notifySuccess = (message: string) => {
    setDialog(null);
    setFeedback({ message, severity: 'success' });
  };

  const activate = (user: User) => {
    if (user.id === undefined) {
      return;
    }
    updateMutation.mutate(
      { id: user.id, input: { activ: true } },
      {
        onSuccess: () =>
          setFeedback({
            message: `Contul lui „${user.nume}” este din nou activ.`,
            severity: 'success',
          }),
        onError: (error) => setFeedback({ message: userErrorMessage(error), severity: 'error' }),
      },
    );
  };

  return {
    dialog,
    feedback,
    openInvite: () => setDialog({ type: 'invite' }),
    openEdit: (user: User) => setDialog({ type: 'edit', user }),
    openRoles: (user: User) => setDialog({ type: 'roles', user }),
    openDeactivate: (user: User) => setDialog({ type: 'deactivate', user }),
    closeDialog: () => setDialog(null),
    notifySuccess,
    clearFeedback: () => setFeedback(null),
    activate,
  };
}
