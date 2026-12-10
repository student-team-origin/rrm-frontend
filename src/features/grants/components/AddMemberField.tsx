import PersonAddAlt1OutlinedIcon from '@mui/icons-material/PersonAddAlt1Outlined';
import { Autocomplete, Button, CircularProgress, Stack, TextField } from '@mui/material';
import { useMemo, useState } from 'react';
import type { User } from '../../users/types';
import { useAddGrantMember } from '../hooks/useGrantMutations';
import { USER_SEARCH_MIN_LENGTH, useUserSearch } from '../hooks/useGrantQueries';
import { memberErrorMessage } from '../utils/grantErrors';

export type AddMemberFieldProps = {
  grantId: number;
  /** Id-urile membrilor existenți: nu mai apar în rezultate. */
  memberIds: ReadonlySet<number>;
  onAdded: (user: User) => void;
};

function userLabel(user: User): string {
  return `${user.nume ?? ''} (${user.email ?? ''})`;
}

/** Căutarea unui utilizator după nume sau e-mail și adăugarea lui ca membru al grantului. */
export function AddMemberField({ grantId, memberIds, onAdded }: AddMemberFieldProps) {
  const [inputValue, setInputValue] = useState('');
  const [selected, setSelected] = useState<User | null>(null);
  const searchQuery = useUserSearch(inputValue);
  const addMutation = useAddGrantMember(grantId);
  const options = useMemo(
    () =>
      (searchQuery.data ?? []).filter((user) => user.id !== undefined && !memberIds.has(user.id)),
    [searchQuery.data, memberIds],
  );
  const tooShort = inputValue.trim().length < USER_SEARCH_MIN_LENGTH;

  const handleAdd = () => {
    const user = selected;
    if (user?.id === undefined) {
      return;
    }
    addMutation.mutate(user.id, {
      onSuccess: () => {
        setSelected(null);
        setInputValue('');
        onAdded(user);
      },
    });
  };

  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      spacing={1.5}
      sx={{ alignItems: { sm: 'flex-start' } }}
    >
      <Autocomplete
        fullWidth
        options={options}
        value={selected}
        inputValue={inputValue}
        onChange={(_, user) => {
          setSelected(user);
          addMutation.reset();
        }}
        onInputChange={(_, text) => setInputValue(text)}
        getOptionLabel={userLabel}
        isOptionEqualToValue={(option, value) => option.id === value.id}
        filterOptions={(items) => items}
        loading={searchQuery.isFetching}
        noOptionsText={tooShort ? 'Scrie cel puțin 2 caractere' : 'Niciun utilizator găsit'}
        loadingText="Se caută…"
        renderInput={(params) => (
          <TextField
            {...params}
            label="Caută utilizator"
            placeholder="Nume sau e-mail"
            error={addMutation.isError}
            helperText={addMutation.isError ? memberErrorMessage(addMutation.error) : undefined}
          />
        )}
      />
      <Button
        variant="contained"
        startIcon={
          addMutation.isPending ? (
            <CircularProgress size="1em" color="inherit" />
          ) : (
            <PersonAddAlt1OutlinedIcon />
          )
        }
        disabled={selected === null || addMutation.isPending}
        onClick={handleAdd}
        sx={{ mt: { sm: 1 }, flexShrink: 0 }}
      >
        Adaugă
      </Button>
    </Stack>
  );
}
