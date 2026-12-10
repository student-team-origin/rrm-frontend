import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { IconButton, MenuItem, Stack, TextField, Tooltip } from '@mui/material';
import type { ChangeEvent } from 'react';
import { useController, type Control } from 'react-hook-form';
import { ALL_ROLES, ROLE_LABELS, ROLE_SCOPE, isRole } from '../../auth/roles';
import type { ScopeOption } from '../hooks/useScopeOptions';
import type { UserRolesFormValues } from '../schemas';

export type RoleScopeRowProps = {
  control: Control<UserRolesFormValues>;
  index: number;
  grants: ScopeOption[];
  labs: ScopeOption[];
  canRemove: boolean;
  onRemove: () => void;
};

/**
 * Un rând din editorul de roluri: rolul și, pentru Coordonator grant / Responsabil laborator,
 * grantul sau laboratorul. La schimbarea rolului, scopul ales anterior se golește.
 */
export function RoleScopeRow({
  control,
  index,
  grants,
  labs,
  canRemove,
  onRemove,
}: RoleScopeRowProps) {
  const { field: roleField, fieldState: roleState } = useController({
    control,
    name: `roluri.${index}.rol`,
  });
  const { field: scopeField, fieldState: scopeState } = useController({
    control,
    name: `roluri.${index}.scopId`,
  });
  const scope = isRole(roleField.value) ? ROLE_SCOPE[roleField.value] : 'Global';
  const options = scope === 'Grant' ? grants : labs;

  const handleRoleChange = (event: ChangeEvent<HTMLInputElement>) => {
    roleField.onChange(event.target.value);
    scopeField.onChange('');
  };

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1.5}
      sx={{ alignItems: { sm: 'flex-start' } }}
    >
      <TextField
        select
        label="Rol"
        required
        fullWidth
        name={roleField.name}
        value={roleField.value}
        onChange={handleRoleChange}
        onBlur={roleField.onBlur}
        inputRef={roleField.ref}
        error={!!roleState.error}
        helperText={roleState.error?.message}
      >
        {ALL_ROLES.map((role) => (
          <MenuItem key={role} value={role}>
            {ROLE_LABELS[role]}
          </MenuItem>
        ))}
      </TextField>
      {scope !== 'Global' && (
        <TextField
          {...scopeField}
          select
          label={scope === 'Grant' ? 'Grant' : 'Laborator'}
          required
          fullWidth
          error={!!scopeState.error}
          helperText={scopeState.error?.message}
        >
          {options.map((option) => (
            <MenuItem key={option.id} value={String(option.id)}>
              {option.label}
            </MenuItem>
          ))}
        </TextField>
      )}
      <Tooltip title="Elimină rolul">
        <span>
          <IconButton
            aria-label={`Elimină rolul ${index + 1}`}
            disabled={!canRemove}
            onClick={onRemove}
            sx={{ mt: { sm: 1 } }}
          >
            <DeleteOutlineIcon fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
    </Stack>
  );
}
