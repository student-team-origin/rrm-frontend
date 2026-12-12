import { alpha, Box } from '@mui/material';
import { design } from '../../../theme';
import type { Resource } from '../types';
import { getResourceIcon, RESOURCE_ICONS } from '../utils/resourceIcons';
import { ResourceArtwork } from './ResourceArtwork';
import { ResourceIllustration } from './ResourceIllustration';

type ResourceImageProps = {
  resource: Resource;
  variant: 'grid' | 'detail';
};

/** Ilustrația preinstalată care corespunde pictogramei resursei. */
export function ResourceImage({ resource, variant }: ResourceImageProps) {
  const key = getResourceIcon(resource);
  const { label } = RESOURCE_ICONS[key];

  return (
    <Box
      role="img"
      aria-label={`Ilustrație: ${label}`}
      sx={{
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
        width: '100%',
        aspectRatio: variant === 'detail' ? '16 / 7' : '8 / 3',
        overflow: 'hidden',
        bgcolor: (theme) => alpha(theme.palette.primary.dark, 0.08),
        borderRadius: `${design.surfaceRadius}px`,
        containerType: 'inline-size',
      }}
    >
      {key === 'Robotica' ? <ResourceIllustration /> : <ResourceArtwork icon={key} />}
    </Box>
  );
}
