import CloseIcon from '@mui/icons-material/Close';
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone';
import {
  Alert,
  Badge,
  Box,
  Button,
  Divider,
  IconButton,
  LinearProgress,
  List,
  ListItem,
  Popover,
  Stack,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { toApiError } from '../../../api/client';
import { formatDateTime } from '../../../shared/utils/formatDate';
import { useNotifications } from '../useNotifications';

/** Deschide notificările personale din antet și afișează numărul celor necitite. */
export function NotificationsPanel({ userId }: { userId: number }) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const { query, update } = useNotifications(userId);
  const notifications = query.data ?? [];
  const unread = notifications.filter(({ citita }) => citita === false).length;

  return (
    <>
      <IconButton
        aria-label={unread ? `Notificări (${unread} necitite)` : 'Notificări'}
        aria-haspopup="dialog"
        aria-expanded={anchor !== null}
        onClick={(event) => {
          setAnchor(event.currentTarget);
          update.reset();
          if (!query.isFetching) void query.refetch();
        }}
      >
        <Badge badgeContent={unread} color="primary">
          <NotificationsNoneIcon />
        </Badge>
      </IconButton>
      <Popover
        open={anchor !== null}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-labelledby': 'notifications-title',
            sx: { width: 400, maxWidth: 'calc(100vw - 32px)' },
          },
        }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} p={2}>
          <Typography component="h2" variant="h6" id="notifications-title">
            Notificări
          </Typography>
          <Stack direction="row" alignItems="center">
            <Button
              size="small"
              disabled={unread === 0 || update.isPending}
              onClick={() => update.mutate('all')}
            >
              Marchează toate ca citite
            </Button>
            <IconButton aria-label="Închide notificările" onClick={() => setAnchor(null)}>
              <CloseIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Stack>
        <Divider />
        {query.isFetching && <LinearProgress aria-label="Se încarcă notificările" />}
        {(query.isError || update.isError) && (
          <Alert severity="error">{toApiError(query.error ?? update.error).message}</Alert>
        )}
        {query.isSuccess && notifications.length === 0 && (
          <Typography color="text.secondary" sx={{ p: 2 }}>
            Nu ai notificări.
          </Typography>
        )}
        <List disablePadding sx={{ maxHeight: 'min(60dvh, 500px)', overflowY: 'auto' }}>
          {notifications.map(({ id, mesaj, citita, dataCreare }) => (
            <ListItem
              key={id}
              divider
              sx={{
                alignItems: 'flex-start',
                gap: 1,
                bgcolor: citita ? 'background.paper' : 'action.selected',
              }}
            >
              <Box sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                <Typography variant="body2" fontWeight={citita ? 400 : 600}>
                  {mesaj}
                </Typography>
                {dataCreare && (
                  <Typography variant="caption" color="text.secondary">
                    {formatDateTime(dataCreare)}
                  </Typography>
                )}
              </Box>
              {citita === false && id !== undefined && (
                <Button size="small" disabled={update.isPending} onClick={() => update.mutate(id)}>
                  Marchează ca citită
                </Button>
              )}
            </ListItem>
          ))}
        </List>
      </Popover>
    </>
  );
}
