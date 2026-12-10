import {
  Chip,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from '@mui/material';
import type { ChangeEvent, ReactNode } from 'react';
import { design } from '../../../theme';
import type { User } from '../types';
import { roleLabel, type ScopeNames } from '../utils/roleLabel';

/** Variantele din „Rânduri pe pagină”. */
const PAGE_SIZE_OPTIONS = [10, 20, 50];

const COLUMNS = ['Utilizator', 'Roluri', 'Stare', 'Acțiuni'];
const SKELETON_ROWS = 5;

export type UserTableProps = {
  users: User[];
  /** Codurile granturilor și numele laboratoarelor, pentru scopul rolurilor. */
  scopeNames: ScopeNames;
  isLoading: boolean;
  total: number;
  page: number;
  size: number;
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
  /** Butoanele din coloana „Acțiuni” pentru un utilizator. */
  renderActions: (user: User) => ReactNode;
};

/** Tabelul utilizatorilor, cu rolurile (inclusiv scopul), starea contului și paginare. */
export function UserTable({
  users,
  scopeNames,
  isLoading,
  total,
  page,
  size,
  onPageChange,
  onSizeChange,
  renderActions,
}: UserTableProps) {
  const handleSizeChange = (event: ChangeEvent<HTMLInputElement>) => {
    onSizeChange(Number(event.target.value));
  };

  return (
    <Paper
      variant="outlined"
      sx={{ borderRadius: `${design.surfaceRadius}px`, overflow: 'hidden' }}
    >
      <TableContainer>
        <Table size="small" aria-label="Utilizatori">
          <TableHead>
            <TableRow>
              {COLUMNS.map((column) => (
                <TableCell
                  key={column}
                  align={column === 'Acțiuni' ? 'right' : 'left'}
                  sx={{ fontWeight: 'fontWeightBold', whiteSpace: 'nowrap' }}
                >
                  {column}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading &&
              Array.from({ length: SKELETON_ROWS }, (_, row) => (
                <TableRow key={row} data-testid="user-skeleton-row">
                  {COLUMNS.map((column) => (
                    <TableCell key={column}>
                      <Skeleton />
                    </TableCell>
                  ))}
                </TableRow>
              ))}

            {!isLoading && users.length === 0 && (
              <TableRow>
                <TableCell colSpan={COLUMNS.length} align="center" sx={{ py: 6 }}>
                  <Typography color="text.secondary">
                    Nu există utilizatori pentru filtrele alese
                  </Typography>
                </TableCell>
              </TableRow>
            )}

            {!isLoading &&
              users.map((user) => (
                <TableRow key={user.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight="fontWeightMedium">
                      {user.nume}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ wordBreak: 'break-all' }}
                    >
                      {user.email}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                      {(user.roluri ?? []).map((role) => (
                        <Chip
                          key={`${role.rol}-${role.scopId ?? 'global'}`}
                          label={roleLabel(role, scopeNames)}
                          size="small"
                          variant="outlined"
                        />
                      ))}
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={user.activ ? 'Activ' : 'Inactiv'}
                      size="small"
                      color={user.activ ? 'success' : 'default'}
                    />
                  </TableCell>
                  <TableCell align="right">{renderActions(user)}</TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={total}
        page={page}
        rowsPerPage={size}
        rowsPerPageOptions={PAGE_SIZE_OPTIONS}
        onPageChange={(_, newPage) => onPageChange(newPage)}
        onRowsPerPageChange={handleSizeChange}
        labelRowsPerPage="Rânduri pe pagină:"
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} din ${count}`}
        getItemAriaLabel={(type) => (type === 'next' ? 'Pagina următoare' : 'Pagina anterioară')}
        sx={{
          '& .MuiTablePagination-toolbar': { flexWrap: 'wrap', justifyContent: 'flex-end' },
          '& .MuiTablePagination-spacer': { display: { xs: 'none', sm: 'block' } },
        }}
      />
    </Paper>
  );
}
