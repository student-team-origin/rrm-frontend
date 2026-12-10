import SearchIcon from '@mui/icons-material/Search';
import { Button, InputAdornment, MenuItem, Stack, TextField } from '@mui/material';
import type { ChangeEvent } from 'react';
import { ALL_ROLES, ROLE_LABELS, isRole } from '../../auth/roles';
import type { Role } from '../../auth/types';

const ALL = '';

export type UserFilterBarProps = {
  searchText: string;
  role: Role | undefined;
  canReset: boolean;
  onSearchChange: (text: string) => void;
  onRoleChange: (role: Role | undefined) => void;
  onReset: () => void;
};

/** Bara de filtre a listei de utilizatori: căutare după nume / e-mail, rol și resetare. */
export function UserFilterBar({
  searchText,
  role,
  canReset,
  onSearchChange,
  onRoleChange,
  onReset,
}: UserFilterBarProps) {
  const handleRoleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target;
    onRoleChange(isRole(value) ? value : undefined);
  };

  return (
    <Stack
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr) auto',
          md: 'minmax(0, 2fr) minmax(0, 1fr) auto',
        },
        gap: 1.5,
        mb: 3,
        '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' },
      }}
    >
      <TextField
        label="Caută"
        placeholder="Nume sau e-mail"
        size="small"
        value={searchText}
        onChange={(event) => onSearchChange(event.target.value)}
        sx={{ gridColumn: { xs: '1 / -1', md: 'auto' } }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />
      <TextField select label="Rol" size="small" value={role ?? ALL} onChange={handleRoleChange}>
        <MenuItem value={ALL}>Toate</MenuItem>
        {ALL_ROLES.map((item) => (
          <MenuItem key={item} value={item}>
            {ROLE_LABELS[item]}
          </MenuItem>
        ))}
      </TextField>
      <Button variant="outlined" onClick={onReset} disabled={!canReset}>
        Resetează
      </Button>
    </Stack>
  );
}
