import { Chip } from '@mui/material';
import { alpha, darken } from '@mui/material/styles';
import { resourceStatusColors, resourceStatusLabels } from '../../../theme';
import type { ResourceStatus } from '../types';

export type ResourceStatusChipProps = {
  status: ResourceStatus;
};

/** Starea unei resurse ca Chip colorat, cu culorile și etichetele din `theme.ts`. */
export function ResourceStatusChip({ status }: ResourceStatusChipProps) {
  const color = resourceStatusColors[status];
  return (
    <Chip
      label={resourceStatusLabels[status]}
      size="small"
      sx={{
        bgcolor: alpha(color, 0.12),
        color: darken(color, 0.3),
        fontWeight: 'fontWeightBold',
      }}
    />
  );
}
