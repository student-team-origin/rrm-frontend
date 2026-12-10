import PersonAddAlt1OutlinedIcon from '@mui/icons-material/PersonAddAlt1Outlined';
import { Alert, Box, Button, LinearProgress, Snackbar, Stack, Typography } from '@mui/material';
import { toApiError } from '../../../api/client';
import { useScopeOptions } from '../hooks/useScopeOptions';
import { useUserActions } from '../hooks/useUserActions';
import { useUserFilters } from '../hooks/useUserFilters';
import { useUsers } from '../hooks/useUsers';
import type { User } from '../types';
import { UserDialogs } from './UserDialogs';
import { UserFilterBar } from './UserFilterBar';
import { UserRowActions } from './UserRowActions';
import { UserTable } from './UserTable';

/**
 * Pagina Administrare utilizatori (doar Administrator sistem): lista conturilor, cu căutare, filtru
 * pe rol și paginare, plus invitarea, editarea numelui, rolurile cu scop și activarea /
 * dezactivarea unui cont.
 */
export function UsersPage() {
  const filterState = useUserFilters();
  const usersQuery = useUsers(filterState.params);
  const scope = useScopeOptions();
  const actions = useUserActions();
  const { feedback } = actions;

  const total = usersQuery.data?.total ?? 0;
  const isRefreshing = usersQuery.isFetching && !usersQuery.isPending;
  const renderActions = (user: User) => (
    <UserRowActions
      user={user}
      onEdit={actions.openEdit}
      onEditRoles={actions.openRoles}
      onDeactivate={actions.openDeactivate}
      onActivate={actions.activate}
    />
  );

  return (
    <>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ mb: 2, justifyContent: 'space-between', alignItems: { sm: 'center' } }}
      >
        <Box>
          <Typography
            variant="h4"
            component="h1"
            sx={{ typography: { xs: 'h5', sm: 'h4' }, fontWeight: 700 }}
          >
            Utilizatori
          </Typography>
          {usersQuery.data && (
            <Typography variant="body2" color="text.secondary">
              {total} {total === 1 ? 'utilizator' : 'utilizatori'}
            </Typography>
          )}
        </Box>
        <Button
          variant="contained"
          startIcon={<PersonAddAlt1OutlinedIcon />}
          onClick={actions.openInvite}
        >
          Invită utilizator
        </Button>
      </Stack>

      <UserFilterBar
        searchText={filterState.searchText}
        role={filterState.filters.rol}
        canReset={filterState.hasActiveFilters}
        onSearchChange={filterState.setSearchText}
        onRoleChange={filterState.setRole}
        onReset={filterState.reset}
      />

      {usersQuery.isError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => usersQuery.refetch()}>
              Reîncearcă
            </Button>
          }
        >
          Utilizatorii nu au putut fi încărcați. {toApiError(usersQuery.error).message}
        </Alert>
      ) : (
        <Box sx={{ position: 'relative' }}>
          {isRefreshing && (
            <LinearProgress
              aria-label="Se actualizează lista"
              sx={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1 }}
            />
          )}
          <UserTable
            users={usersQuery.data?.items ?? []}
            scopeNames={scope.names}
            isLoading={usersQuery.isPending}
            total={total}
            page={filterState.page}
            size={filterState.size}
            onPageChange={filterState.setPage}
            onSizeChange={filterState.setSize}
            renderActions={renderActions}
          />
        </Box>
      )}

      <UserDialogs
        dialog={actions.dialog}
        grants={scope.grants}
        labs={scope.labs}
        onClose={actions.closeDialog}
        onSuccess={actions.notifySuccess}
      />

      <Snackbar
        open={feedback !== null}
        autoHideDuration={5000}
        onClose={actions.clearFeedback}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {feedback ? (
          <Alert severity={feedback.severity} variant="filled" onClose={actions.clearFeedback}>
            {feedback.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </>
  );
}
