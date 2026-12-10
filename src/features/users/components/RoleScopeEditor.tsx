import AddIcon from '@mui/icons-material/Add';
import { Button, FormHelperText, Stack, Typography } from '@mui/material';
import { useFieldArray, useFormState, type Control } from 'react-hook-form';
import type { ScopeOption } from '../hooks/useScopeOptions';
import { EMPTY_ROLE_ROW, type UserRolesFormValues } from '../schemas';
import { RoleScopeRow } from './RoleScopeRow';

export type RoleScopeEditorProps<T extends UserRolesFormValues> = {
  /** Formularul care conține lista `roluri` (invitare sau dialogul Roluri). */
  control: Control<T>;
  grants: ScopeOption[];
  labs: ScopeOption[];
};

/**
 * Editorul de roluri cu scop (RBAC, TO-3): o listă de rânduri rol + grant / laborator, cu
 * adăugare și eliminare. Ultimul rând nu poate fi eliminat, fiindcă un cont are cel puțin un rol.
 * Eroarea pentru toată lista (ex. 400 `ROL_SAU_SCOP_INVALID` de la backend) apare sub rânduri.
 */
export function RoleScopeEditor<T extends UserRolesFormValues>({
  control,
  grants,
  labs,
}: RoleScopeEditorProps<T>) {
  // Editorul lucrează doar cu câmpul `roluri`, comun ambelor formulare.
  const rolesControl = control as unknown as Control<UserRolesFormValues>;
  const { fields, append, remove } = useFieldArray({ control: rolesControl, name: 'roluri' });
  const { errors } = useFormState({ control: rolesControl, name: 'roluri' });
  const listError = errors.roluri?.root?.message ?? errors.roluri?.message;

  return (
    <Stack component="fieldset" spacing={1.5} sx={{ border: 0, m: 0, p: 0, minWidth: 0 }}>
      <Typography component="legend" variant="subtitle2" sx={{ mb: 1.5 }}>
        Roluri
      </Typography>
      {fields.map((field, index) => (
        <RoleScopeRow
          key={field.id}
          control={rolesControl}
          index={index}
          grants={grants}
          labs={labs}
          canRemove={fields.length > 1}
          onRemove={() => remove(index)}
        />
      ))}
      {listError && <FormHelperText error>{listError}</FormHelperText>}
      <Button
        startIcon={<AddIcon />}
        onClick={() => append(EMPTY_ROLE_ROW)}
        sx={{ alignSelf: 'flex-start' }}
      >
        Adaugă rol
      </Button>
    </Stack>
  );
}
