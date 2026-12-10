import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { formatDate } from '../../../shared/utils/formatDate';
import { design } from '../../../theme';
import type { Grant } from '../types';
import { GrantHoursBar } from './GrantHoursBar';

export type GrantCardProps = {
  grant: Grant;
  /** Lipsește când utilizatorul nu poate edita grantul (doar Administratorul). */
  onEdit?: (grant: Grant) => void;
  /** Lipsește când utilizatorul nu gestionează membrii (Administratorul și coordonatorul lui). */
  onManageMembers?: (grant: Grant) => void;
};

/** Un grant: codul, coordonatorul, perioada, soldul de ore și acțiunile permise. */
export function GrantCard({ grant, onEdit, onManageMembers }: GrantCardProps) {
  const code = grant.cod ?? '';
  const period =
    grant.dataStart && grant.dataSfarsit
      ? `${formatDate(grant.dataStart)} – ${formatDate(grant.dataSfarsit)}`
      : '—';

  return (
    <Paper
      component="article"
      variant="outlined"
      aria-label={`Grant ${code}`}
      sx={{ p: 2.5, borderRadius: `${design.surfaceRadius}px`, display: 'grid', gap: 2 }}
    >
      <Box>
        <Typography variant="h6" component="h2" sx={{ wordBreak: 'break-word' }}>
          {code}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Coordonator: {grant.coordonatorNume ?? '—'}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Perioadă: {period}
        </Typography>
      </Box>
      <GrantHoursBar grant={grant} />
      {(onEdit || onManageMembers) && (
        <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          {onManageMembers && (
            <Button
              size="small"
              startIcon={<GroupOutlinedIcon />}
              aria-label={`Membrii grantului ${code}`}
              onClick={() => onManageMembers(grant)}
            >
              Membri
            </Button>
          )}
          {onEdit && (
            <Button
              size="small"
              startIcon={<EditOutlinedIcon />}
              aria-label={`Editează grantul ${code}`}
              onClick={() => onEdit(grant)}
            >
              Editează
            </Button>
          )}
        </Stack>
      )}
    </Paper>
  );
}
