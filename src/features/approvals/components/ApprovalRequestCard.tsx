import {
  Avatar,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import { formatDateTimeRange } from '../../../shared/utils/formatDate';
import { design } from '../../../theme';
import { ApprovalHistory } from '../../reservations/components/ApprovalHistory';
import { ReservationStatusChip } from '../../reservations/components/ReservationStatusChip';
import type { ApprovalRequest, DecisionKind } from '../types';
import { pendingLevelLabel } from '../utils/approvalRules';

export type ApprovalRequestCardProps = {
  request: ApprovalRequest;
  /** Lipsește în tab-urile Aprobate / Respinse: acolo cererile doar se consultă. */
  onDecide?: (request: ApprovalRequest, kind: DecisionKind) => void;
  /** Utilizatorul curent: propria cerere nu o poate decide (backend: `AUTO_APROBARE_INTERZISA`). */
  currentUserId?: number;
};

/**
 * O cerere de rezervare: resursa, solicitantul, intervalul, scopul și istoricul aprobărilor, plus
 * butoanele Aprobă / Respinge când cererea așteaptă decizia utilizatorului.
 */
export function ApprovalRequestCard({
  request,
  onDecide,
  currentUserId,
}: ApprovalRequestCardProps) {
  const resourceName = request.resursa?.denumire ?? `Resursa #${request.resursaId}`;
  const interval =
    request.start && request.sfarsit ? formatDateTimeRange(request.start, request.sfarsit) : '—';
  const level = pendingLevelLabel(request.stare);
  const label = `${resourceName}, ${interval}`;
  const isOwnRequest = currentUserId !== undefined && request.solicitantId === currentUserId;

  const applicant = request.solicitant?.nume ?? `Solicitantul #${request.solicitantId}`;
  const initials = applicant
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('');

  return (
    <Card
      variant="outlined"
      component="article"
      aria-label={`Cerere ${label}`}
      sx={{ borderRadius: `${design.surfaceRadius}px` }}
    >
      <CardContent>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ flex: 1, minWidth: 0 }}>
            <Avatar
              sx={{
                width: design.markSize,
                height: design.markSize,
                bgcolor: design.highlight,
                color: 'primary.main',
                typography: 'body2',
              }}
            >
              {initials}
            </Avatar>
            <Stack sx={{ minWidth: 0 }}>
              <Typography variant="subtitle2">{applicant}</Typography>
              <Typography variant="caption" color="text.secondary">
                Grantul #{request.grantId ?? '—'}
              </Typography>
            </Stack>
          </Stack>
          <Stack
            sx={{
              flex: 1,
              minWidth: 0,
              bgcolor: { xs: design.tableHeader, md: 'transparent' },
              p: { xs: 1.5, md: 0 },
              borderRadius: 1,
            }}
          >
            <Typography variant="subtitle2" component="h2">
              {resourceName}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {interval} · {request.oreSolicitate ?? '—'} ore
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
            {onDecide && level && <Chip label={level} size="small" variant="outlined" />}
            {request.stare && <ReservationStatusChip status={request.stare} />}
          </Stack>
        </Stack>
        {request.scop && <Typography sx={{ mt: 1 }}>{request.scop}</Typography>}
        <Divider sx={{ my: 1.5 }} />
        <ApprovalHistory approvals={request.aprobari ?? []} status={request.stare} />
      </CardContent>
      {onDecide && isOwnRequest && (
        <CardActions sx={{ justifyContent: 'flex-end', px: 2, pb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            Este cererea ta: o decide un alt aprobator.
          </Typography>
        </CardActions>
      )}
      {onDecide && !isOwnRequest && (
        <CardActions sx={{ flexWrap: 'wrap', gap: 1, justifyContent: 'flex-end', px: 2, pb: 2 }}>
          <Button
            variant="contained"
            sx={{ flexGrow: { xs: 1, sm: 0 } }}
            aria-label={`Aprobă cererea ${label}`}
            onClick={() => onDecide(request, 'approve')}
          >
            Aprobă
          </Button>
          <Button
            variant="outlined"
            color="inherit"
            sx={{ flexGrow: { xs: 1, sm: 0 } }}
            aria-label={`Respinge cererea ${label}`}
            onClick={() => onDecide(request, 'reject')}
          >
            Respinge
          </Button>
        </CardActions>
      )}
    </Card>
  );
}
