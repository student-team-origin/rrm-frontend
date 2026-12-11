import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import { useState } from 'react';
import { RESOURCE_ICONS, RESOURCE_ICON_KEYS, type ResourceIconKey } from '../utils/resourceIcons';
import { ResourceIcon } from './ResourceIcon';

type ResourceIconPickerProps = {
  value?: ResourceIconKey;
  onChange: (value: ResourceIconKey) => void;
  disabled: boolean;
};

/** Deschide lista pictogramelor preinstalate din antetul formularului. */
export function ResourceIconPicker({ value, onChange, disabled }: ResourceIconPickerProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const selected = value ?? 'Echipament';
  return (
    <>
      <IconButton
        aria-label={`Alege pictograma resursei: ${RESOURCE_ICONS[selected].label}`}
        aria-haspopup="menu"
        aria-expanded={anchor !== null}
        disabled={disabled}
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        <ResourceIcon icon={selected} />
      </IconButton>
      <Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
        {RESOURCE_ICON_KEYS.map((key) => (
          <MenuItem
            key={key}
            selected={key === selected}
            onClick={() => {
              onChange(key);
              setAnchor(null);
            }}
          >
            <ListItemIcon>
              <ResourceIcon icon={key} />
            </ListItemIcon>
            <ListItemText>{RESOURCE_ICONS[key].label}</ListItemText>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
