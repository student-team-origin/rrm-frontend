import { Box } from '@mui/material';
import { design } from '../../../theme';
import { RESOURCE_ICONS, type ResourceIconKey } from '../utils/resourceIcons';

/** Pictograma resursei, cu simbol generic pentru resursele fără o alegere salvată. */
export function ResourceIcon({ icon }: { icon?: ResourceIconKey }) {
  const { Icon } = RESOURCE_ICONS[icon ?? 'Echipament'] ?? RESOURCE_ICONS.Echipament;
  return (
    <Box
      aria-hidden="true"
      sx={{
        width: design.markSize,
        height: design.markSize,
        bgcolor: 'action.selected',
        color: 'text.secondary',
        borderRadius: 1,
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
      }}
    >
      {Icon ? <Icon fontSize="small" /> : <img src="/figma/box.svg" alt="" />}
    </Box>
  );
}
