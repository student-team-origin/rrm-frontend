import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useRef, useState } from 'react';
import type { Resource } from '../types';
import { ResourceImage } from './ResourceImage';

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const IMAGE_TYPES = ['image/png', 'image/jpeg'];

type ResourceImageFieldProps = {
  resource: Resource;
  value?: string;
  error?: string;
  disabled: boolean;
  onChange: (value: string | undefined) => void;
  onReading: (reading: boolean) => void;
};

/** Alege sau elimină imaginea salvată odată cu celelalte câmpuri ale resursei. */
export function ResourceImageField({
  resource,
  value,
  error,
  disabled,
  onChange,
  onReading,
}: ResourceImageFieldProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [fileError, setFileError] = useState<string>();

  const readFile = (file: File) => {
    setFileError(undefined);
    if (!IMAGE_TYPES.includes(file.type) || file.size === 0 || file.size > MAX_IMAGE_BYTES) {
      setFileError('Alege o imagine PNG sau JPEG de maximum 2 MiB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
        onChange(reader.result.slice(reader.result.indexOf(',') + 1));
      }
    };
    reader.onerror = () => setFileError('Imaginea nu a putut fi citită. Alege fișierul din nou.');
    reader.onloadend = () => onReading(false);
    onReading(true);
    reader.readAsDataURL(file);
  };

  const hasSavedImage = resource.imagineDisponibila === true;
  return (
    <Stack spacing={1}>
      <Typography variant="subtitle2">Imaginea resursei</Typography>
      <Box sx={{ width: '100%', maxWidth: (theme) => theme.spacing(32) }}>
        <ResourceImage
          resource={{ ...resource, imagineDisponibila: value !== '' && hasSavedImage }}
          variant="preview"
          previewUrl={previewUrl}
        />
      </Box>
      <input
        ref={fileInput}
        type="file"
        accept={IMAGE_TYPES.join(',')}
        aria-label="Fișier imagine resursă"
        hidden
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = '';
          if (file) readFile(file);
        }}
      />
      <Stack direction="row" spacing={1} flexWrap="wrap">
        <Button
          size="small"
          variant="outlined"
          disabled={disabled}
          onClick={() => fileInput.current?.click()}
        >
          {previewUrl || (hasSavedImage && value !== '') ? 'Schimbă imaginea' : 'Adaugă imagine'}
        </Button>
        {(previewUrl || (hasSavedImage && value !== '')) && (
          <Button
            size="small"
            disabled={disabled}
            onClick={() => {
              setPreviewUrl(undefined);
              setFileError(undefined);
              onChange(hasSavedImage ? '' : undefined);
            }}
          >
            Elimină imaginea
          </Button>
        )}
      </Stack>
      {(fileError || error) && <Alert severity="error">{fileError ?? error}</Alert>}
    </Stack>
  );
}
