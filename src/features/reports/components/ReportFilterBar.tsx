import { Button, MenuItem, Stack, TextField } from '@mui/material';
import type { ChangeEvent } from 'react';
import type { Grant } from '../../reservations/types';
import type { Laboratory } from '../../resources/types';
import type { ReportFilters } from '../types';

const ALL = '';

export type ReportFilterBarProps = {
  filters: ReportFilters;
  labs: Laboratory[];
  grants: Grant[];
  canReset: boolean;
  onChange: <K extends keyof ReportFilters>(key: K, value: ReportFilters[K]) => void;
  onReset: () => void;
};

function toId(event: ChangeEvent<HTMLInputElement>): number | undefined {
  return event.target.value === ALL ? undefined : Number(event.target.value);
}

/** Filtrele dashboard-ului, într-un singur rând: perioada, laboratorul, grantul și resetarea. */
export function ReportFilterBar({
  filters,
  labs,
  grants,
  canReset,
  onChange,
  onReset,
}: ReportFilterBarProps) {
  return (
    <Stack
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(2, minmax(0, 1fr))',
          lg: 'repeat(4, minmax(0, 1fr)) auto',
        },
        gap: 1.5,
        mb: 3,
        '& .MuiOutlinedInput-root': { bgcolor: 'background.paper' },
      }}
    >
      <TextField
        label="De la"
        type="date"
        size="small"
        value={filters.from}
        onChange={(event) => onChange('from', event.target.value)}
        slotProps={{ inputLabel: { shrink: true } }}
      />
      <TextField
        label="Până la"
        type="date"
        size="small"
        value={filters.to}
        onChange={(event) => onChange('to', event.target.value)}
        slotProps={{ inputLabel: { shrink: true } }}
      />
      <TextField
        select
        label="Laborator"
        size="small"
        value={filters.laboratorId ?? ALL}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onChange('laboratorId', toId(event))}
      >
        <MenuItem value={ALL}>Toate</MenuItem>
        {labs.map((lab) => (
          <MenuItem key={lab.id} value={lab.id}>
            {lab.denumire}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        label="Grant"
        size="small"
        value={filters.grantId ?? ALL}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onChange('grantId', toId(event))}
      >
        <MenuItem value={ALL}>Toate</MenuItem>
        {grants.map((grant) => (
          <MenuItem key={grant.id} value={grant.id}>
            {grant.cod}
          </MenuItem>
        ))}
      </TextField>
      <Button
        variant="outlined"
        onClick={onReset}
        disabled={!canReset}
        sx={{ gridColumn: { xs: '1 / -1', lg: 'auto' } }}
      >
        Resetează
      </Button>
    </Stack>
  );
}
