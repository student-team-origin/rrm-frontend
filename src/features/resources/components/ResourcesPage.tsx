import AddIcon from '@mui/icons-material/Add';
import {
  Alert,
  Box,
  Button,
  LinearProgress,
  Snackbar,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toApiError } from '../../../api/client';
import { useCurrentUser } from '../../auth/hooks/useCurrentUser';
import { canManageAnyLaboratory, canManageLaboratory } from '../../auth/permissions';
import { useLabs } from '../hooks/useLabs';
import { useResourceActions } from '../hooks/useResourceActions';
import { useResourceCategories } from '../hooks/useResourceCategories';
import { useResourceFilters } from '../hooks/useResourceFilters';
import { useResources } from '../hooks/useResources';
import type { Resource } from '../types';
import { DeleteResourceDialog } from './DeleteResourceDialog';
import { ResourceFilterBar } from './ResourceFilterBar';
import { ResourceFormDialog } from './ResourceFormDialog';
import { ResourceRowActions } from './ResourceRowActions';
import { ResourceTable } from './ResourceTable';

/**
 * Pagina Catalog resurse: lista resurselor, cu căutare, filtre și paginare, plus
 * adăugarea, editarea, schimbarea stării și ștergerea unei resurse. Acțiunile de modificare apar
 * doar pentru Administrator și pentru Responsabilul laboratorului resursei (TO-75).
 */
export function ResourcesPage() {
  const [params] = useSearchParams();
  const query = params.get('q')?.trim() ?? '';
  return <ResourcesCatalog key={query} initialQuery={query} />;
}

function ResourcesCatalog({ initialQuery }: { initialQuery: string }) {
  const filterState = useResourceFilters(initialQuery);
  const [view, setView] = useState<'list' | 'grid'>('list');
  const resourcesQuery = useResources(filterState.params);
  const labsQuery = useLabs();
  const categoriesQuery = useResourceCategories();
  const actions = useResourceActions();
  const { dialog, feedback } = actions;
  const { data: currentUser } = useCurrentUser();

  const labs = useMemo(() => labsQuery.data ?? [], [labsQuery.data]);
  const labNames = useMemo(
    () =>
      new Map(
        labs.flatMap((lab) =>
          lab.id !== undefined && lab.denumire ? [[lab.id, lab.denumire] as const] : [],
        ),
      ),
    [labs],
  );
  // În formular se poate alege doar un laborator pe care utilizatorul îl gestionează.
  const managedLabs = useMemo(
    () => labs.filter((lab) => canManageLaboratory(currentUser, lab.id)),
    [labs, currentUser],
  );

  const canManageResources = canManageAnyLaboratory(currentUser);
  const renderActions = (resource: Resource) =>
    canManageLaboratory(currentUser, resource.laboratorId) && (
      <ResourceRowActions
        resource={resource}
        onEdit={actions.openEdit}
        onDelete={actions.openDelete}
        onChangeStatus={actions.changeStatus}
      />
    );

  const total = resourcesQuery.data?.total ?? 0;
  const isRefreshing = resourcesQuery.isFetching && !resourcesQuery.isPending;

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
            Catalog resurse
          </Typography>
          {resourcesQuery.data && (
            <Typography variant="body2" color="text.secondary">
              {total} {total === 1 ? 'resursă' : 'resurse'}
            </Typography>
          )}
        </Box>
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
          <ToggleButtonGroup
            exclusive
            value={view}
            onChange={(_, next: typeof view | null) => {
              if (next) setView(next);
            }}
            size="small"
            aria-label="Vizualizare catalog"
            sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
          >
            <ToggleButton value="grid" aria-label="Grilă">
              <img src="/figma/catalog-grid.svg" alt="" />
            </ToggleButton>
            <ToggleButton value="list" aria-label="Listă">
              <img src="/figma/catalog-list.svg" alt="" />
            </ToggleButton>
          </ToggleButtonGroup>
          {canManageResources && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={actions.openCreate}>
              Adaugă resursă
            </Button>
          )}
        </Stack>
      </Stack>

      <ResourceFilterBar
        searchText={filterState.searchText}
        filters={filterState.filters}
        categories={categoriesQuery.data ?? []}
        labs={labs}
        canReset={filterState.hasActiveFilters}
        onSearchChange={filterState.setSearchText}
        onCategoryChange={(id) => filterState.setFilter('categorieId', id)}
        onLabChange={(id) => filterState.setFilter('laboratorId', id)}
        onStatusChange={(status) => filterState.setFilter('stare', status)}
        onAvailabilityChange={(date) => filterState.setFilter('disponibilLa', date)}
        onReset={filterState.reset}
      />

      {resourcesQuery.isError ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => resourcesQuery.refetch()}>
              Reîncearcă
            </Button>
          }
        >
          Resursele nu au putut fi încărcate. {toApiError(resourcesQuery.error).message}
        </Alert>
      ) : (
        <Box sx={{ position: 'relative' }}>
          {isRefreshing && (
            <LinearProgress
              aria-label="Se actualizează lista"
              sx={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1 }}
            />
          )}
          <ResourceTable
            view={view}
            resources={resourcesQuery.data?.items ?? []}
            labNames={labNames}
            isLoading={resourcesQuery.isPending}
            total={total}
            page={filterState.page}
            size={filterState.size}
            onPageChange={filterState.setPage}
            onSizeChange={filterState.setSize}
            renderActions={canManageResources ? renderActions : undefined}
          />
        </Box>
      )}

      {dialog?.type === 'form' && (
        <ResourceFormDialog
          resource={dialog.resource}
          categories={categoriesQuery.data ?? []}
          labs={managedLabs}
          onClose={actions.closeDialog}
          onSaved={() => actions.notifySuccess('Resursa a fost salvată.')}
        />
      )}
      {dialog?.type === 'delete' && (
        <DeleteResourceDialog
          resource={dialog.resource}
          onClose={actions.closeDialog}
          onDeleted={() => actions.notifySuccess('Resursa a fost ștearsă.')}
        />
      )}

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
