import { Box } from '@mui/material';
import { skipToken, useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { design } from '../../../theme';
import { getResourceImage } from '../api';
import { resourceKeys } from '../hooks/resourceKeys';
import type { Resource } from '../types';
import { ResourceIcon } from './ResourceIcon';
import { ResourceIllustration } from './ResourceIllustration';

type ResourceImageProps = {
  resource: Resource;
  variant: 'grid' | 'detail' | 'preview';
  previewUrl?: string;
};

/** Încarcă imaginea cu sesiunea curentă și afișează un substitut când nu este disponibilă. */
export function ResourceImage({ resource, variant, previewUrl }: ResourceImageProps) {
  const id = resource.id;
  const image = useQuery({
    queryKey: resourceKeys.image(id),
    queryFn:
      id !== undefined && resource.imagineDisponibila && previewUrl === undefined
        ? ({ signal }) => getResourceImage(id, signal)
        : skipToken,
  });
  const [objectUrl, setObjectUrl] = useState<{ blob: Blob; url: string }>();
  const [failedUrl, setFailedUrl] = useState<string>();
  const blob = image.data;

  useEffect(() => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    setObjectUrl({ blob, url });
    return () => URL.revokeObjectURL(url);
  }, [blob]);

  const src =
    previewUrl ??
    (resource.imagineDisponibila && blob && objectUrl?.blob === blob ? objectUrl.url : undefined);
  const showImage = src !== undefined && src !== failedUrl;

  if (variant === 'detail' && !showImage && resource.denumire === 'Braț robotic UR5') {
    return <ResourceIllustration />;
  }

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
        width: '100%',
        aspectRatio: variant === 'detail' ? '16 / 7' : '16 / 9',
        overflow: 'hidden',
        bgcolor: design.resourceHero,
        borderRadius: `${design.surfaceRadius}px`,
      }}
    >
      {showImage ? (
        <Box
          component="img"
          src={src}
          alt={resource.denumire ? `Imagine pentru ${resource.denumire}` : 'Imaginea resursei'}
          onError={() => setFailedUrl(src)}
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        <ResourceIcon icon={resource.pictograma} />
      )}
    </Box>
  );
}
