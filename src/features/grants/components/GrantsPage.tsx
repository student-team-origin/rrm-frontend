import AddIcon from '@mui/icons-material/Add';
import { Alert, Box, Button, Paper, Skeleton, Snackbar, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { toApiError } from '../../../api/client';
import { design } from '../../../theme';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { useGrants } from '../../reservations/hooks/useGrants';
import type { Grant } from '../types';
import { canAdministerGrants, canManageGrantMembers } from '../utils/grantPermissions';
import { GrantCard } from './GrantCard';
import { GrantFormDialog } from './GrantFormDialog';
import { GrantMembersDialog } from './GrantMembersDialog';

/** Dialogul deschis: formularul (grant nou / editare) sau membrii unui grant. */
type GrantDialog =
  { type: 'form'; grant?: Grant } | { type: 'members'; grant: Grant & { id: number } };

const SKELETON_CARDS = 3;
const GRID_COLUMNS = {
  xs: '1fr',
  md: 'repeat(2, minmax(0, 1fr))',
  xl: 'repeat(3, minmax(0, 1fr))',
};

/**
 * Pagina Granturi (TO-81): fiecare utilizator vede granturile lui, cu soldul de ore. Administratorul
 * creează și editează granturi; Administratorul și coordonatorul unui grant îi gestionează membrii.
 */
export function GrantsPage() {
  const grantsQuery = useGrants();
  const { data: currentUser } = useCurrentUser();
  const [dialog, setDialog] = useState<GrantDialog>();
  const [feedback, setFeedback] = useState<string>();
  const isAdmin = canAdministerGrants(currentUser);
  const grants = grantsQuery.data ?? [];

  const openMembers = (grant: Grant) => {
    if (grant.id !== undefined) {
      setDialog({ type: 'members', grant: { ...grant, id: grant.id } });
    }
  };

  return (
    <>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ mb: 3, justifyContent: 'space-between', alignItems: { sm: 'center' } }}
      >
        <Box>
          <Typography
            variant="h4"
            component="h1"
            sx={{ typography: { xs: 'h5', sm: 'h4' }, fontWeight: 700 }}
          >
            Granturi
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {isAdmin
              ? 'Toate granturile, cu soldul de ore.'
              : 'Granturile din care faci parte, cu soldul de ore.'}
          </Typography>
        </Box>
        {isAdmin && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setDialog({ type: 'form' })}
          >
            Grant nou
          </Button>
        )}
      </Stack>

      {grantsQuery.isError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => grantsQuery.refetch()}>
              Reîncearcă
            </Button>
          }
        >
          Granturile nu au putut fi încărcate. {toApiError(grantsQuery.error).message}
        </Alert>
      ) : !grantsQuery.isPending && grants.length === 0 ? (
        <Paper
          variant="outlined"
          sx={{ p: 4, textAlign: 'center', borderRadius: `${design.surfaceRadius}px` }}
        >
          <Typography color="text.secondary">
            {isAdmin ? 'Nu există încă granturi.' : 'Nu faci parte din niciun grant.'}
          </Typography>
        </Paper>
      ) : (
        <Box sx={{ display: 'grid', gridTemplateColumns: GRID_COLUMNS, gap: 2 }}>
          {grantsQuery.isPending
            ? Array.from({ length: SKELETON_CARDS }, (_, index) => (
                <Skeleton key={index} variant="rounded" height={180} />
              ))
            : grants.map((grant) => (
                <GrantCard
                  key={grant.id}
                  grant={grant}
                  onEdit={isAdmin ? (item) => setDialog({ type: 'form', grant: item }) : undefined}
                  onManageMembers={
                    canManageGrantMembers(currentUser, grant.id) ? openMembers : undefined
                  }
                />
              ))}
        </Box>
      )}

      {dialog?.type === 'form' && (
        <GrantFormDialog
          grant={dialog.grant}
          onClose={() => setDialog(undefined)}
          onSaved={(message) => {
            setDialog(undefined);
            setFeedback(message);
          }}
        />
      )}
      {dialog?.type === 'members' && (
        <GrantMembersDialog grant={dialog.grant} onClose={() => setDialog(undefined)} />
      )}

      <Snackbar
        open={feedback !== undefined}
        autoHideDuration={5000}
        onClose={() => setFeedback(undefined)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {feedback ? (
          <Alert severity="success" variant="filled" onClose={() => setFeedback(undefined)}>
            {feedback}
          </Alert>
        ) : undefined}
      </Snackbar>
    </>
  );
}
