import { Box, IconButton, Popover, Tooltip } from '@mui/material';
import { useState } from 'react';
import { RESOURCE_ICONS, RESOURCE_ICON_KEYS, type ResourceIconKey } from '../utils/resourceIcons';
import { ResourceIcon } from './ResourceIcon';

type ResourceIconPickerProps = {
  value: ResourceIconKey;
  onChange: (value: ResourceIconKey) => void;
  disabled: boolean;
};

/** Deschide grila de pictograme preinstalate din antetul formularului. */
export function ResourceIconPicker({ value, onChange, disabled }: ResourceIconPickerProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <IconButton
        aria-label={`Alege pictograma resursei: ${RESOURCE_ICONS[value].label}`}
        aria-haspopup="dialog"
        aria-expanded={anchor !== null}
        disabled={disabled}
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        <ResourceIcon icon={value} />
      </IconButton>
      <Popover
        anchorEl={anchor}
        open={anchor !== null}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { role: 'dialog', 'aria-label': 'Pictograme pentru resurse' } }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(4, 1fr)', sm: 'repeat(6, 1fr)' },
            gap: 0.5,
            p: 1,
          }}
        >
          {RESOURCE_ICON_KEYS.map((key) => (
            <Tooltip key={key} title={RESOURCE_ICONS[key].label} describeChild>
              <IconButton
                autoFocus={key === value}
                aria-label={RESOURCE_ICONS[key].label}
                aria-pressed={key === value}
                size="small"
                sx={{ bgcolor: key === value ? 'action.selected' : undefined }}
                onClick={() => {
                  onChange(key);
                  setAnchor(null);
                }}
              >
                <ResourceIcon icon={key} />
              </IconButton>
            </Tooltip>
          ))}
        </Box>
      </Popover>
    </>
  );
}
