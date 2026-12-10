import { MenuItem, Stack, TextField } from '@mui/material';
import { Controller, type UseFormReturn } from 'react-hook-form';
import type { User } from '../../users/types';
import type { GrantFormValues } from '../schemas';

export type GrantFormFieldsProps = {
  form: UseFormReturn<GrantFormValues>;
  coordinators: User[];
  /** La editare, codul și data de început nu se mai pot schimba. */
  isEdit: boolean;
};

/** Câmpurile formularului de grant, cu erorile de validare sub fiecare câmp. */
export function GrantFormFields({ form, coordinators, isEdit }: GrantFormFieldsProps) {
  const { control } = form;

  return (
    <>
      <Controller
        name="cod"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Cod"
            required
            autoFocus={!isEdit}
            disabled={isEdit}
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
          />
        )}
      />
      <Controller
        name="coordonatorId"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            select
            label="Coordonator"
            required
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
          >
            {coordinators.map((user) => (
              <MenuItem key={user.id} value={String(user.id)}>
                {user.nume}
              </MenuItem>
            ))}
          </TextField>
        )}
      />
      <Controller
        name="oreAlocate"
        control={control}
        render={({ field, fieldState }) => (
          <TextField
            {...field}
            label="Ore alocate"
            required
            slotProps={{ htmlInput: { inputMode: 'decimal' } }}
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
          />
        )}
      />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <Controller
          name="dataStart"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              label="Data de început"
              type="date"
              required
              fullWidth
              disabled={isEdit}
              slotProps={{ inputLabel: { shrink: true } }}
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
            />
          )}
        />
        <Controller
          name="dataSfarsit"
          control={control}
          render={({ field, fieldState }) => (
            <TextField
              {...field}
              label="Data de sfârșit"
              type="date"
              required
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              error={!!fieldState.error}
              helperText={fieldState.error?.message}
            />
          )}
        />
      </Stack>
    </>
  );
}
