import {
  Alert,
  Box,
  LinearProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { formatDateTime } from '../../shared/utils/formatDate';
import { useNotifications } from '../notifications/useNotifications';
import type { Grant } from '../reservations/types';
import { formatHours } from '../reservations/utils/formatHours';

export function DashboardNotifications({ userId }: { userId: number }) {
  const { query } = useNotifications(userId);
  const latest = (query.data ?? []).slice(0, 3);

  return (
    <Paper component="section" variant="outlined" sx={{ p: 2.5 }}>
      <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
        Notificări
      </Typography>
      {query.isPending && <LinearProgress aria-label="Se încarcă notificările" />}
      {query.isError && <Alert severity="error">Notificările nu au putut fi încărcate.</Alert>}
      {query.isSuccess && latest.length === 0 && (
        <Typography color="text.secondary">Nu ai notificări.</Typography>
      )}
      <Stack component="ul" spacing={1.75} sx={{ listStyle: 'none', m: 0, p: 0 }}>
        {latest.map(({ id, mesaj, dataCreare, tip, citita }) => (
          <Stack component="li" key={id} direction="row" spacing={1.25} alignItems="flex-start">
            <Box
              aria-hidden
              sx={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                flexShrink: 0,
                mt: 0.75,
                bgcolor: citita
                  ? 'text.disabled'
                  : tip === 'Urgenta' || tip === 'Mentenanta'
                    ? 'error.main'
                    : tip === 'Memento'
                      ? 'warning.main'
                      : 'primary.main',
              }}
            />
            <Box sx={{ overflowWrap: 'anywhere' }}>
              <Typography variant="body2" fontWeight={citita ? 400 : 600}>
                {mesaj}
              </Typography>
              {dataCreare && (
                <Typography variant="caption" color="text.secondary">
                  {formatDateTime(dataCreare)}
                </Typography>
              )}
            </Box>
          </Stack>
        ))}
      </Stack>
    </Paper>
  );
}

export function DashboardGrant({
  grants,
  loading,
  error,
  grant,
  onChange,
}: {
  grants: Grant[];
  loading: boolean;
  error: boolean;
  grant?: Grant;
  onChange: (id: number) => void;
}) {
  const allocated = grant?.oreAlocate;
  const used = grant?.oreConsumate;
  const percent =
    allocated && used !== undefined
      ? Math.min(100, Math.max(0, (used / allocated) * 100))
      : undefined;
  return (
    <Paper component="section" variant="outlined" sx={{ p: 2.5 }}>
      <Typography variant="h6" component="h2" sx={{ mb: 1.5 }}>
        Sold ore grant
      </Typography>
      {loading && <LinearProgress aria-label="Se încarcă granturile" />}
      {error && <Alert severity="error">Soldul granturilor nu a putut fi încărcat.</Alert>}
      {!loading && !error && !grant && (
        <Typography color="text.secondary">Nu ai granturi disponibile.</Typography>
      )}
      {grant && (
        <Stack spacing={1.5}>
          {grants.length > 1 ? (
            <TextField
              select
              size="small"
              label="Grant"
              value={grant.id}
              onChange={(event) => onChange(Number(event.target.value))}
            >
              {grants.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.cod}
                </MenuItem>
              ))}
            </TextField>
          ) : (
            <Typography variant="body2" color="text.secondary">
              {grant.cod}
            </Typography>
          )}
          {percent !== undefined && used !== undefined && allocated !== undefined && (
            <>
              <Typography variant="subtitle2">
                {formatHours(used)} din {formatHours(allocated)} consumate
              </Typography>
              <LinearProgress
                aria-label="Procent din orele alocate consumat"
                variant="determinate"
                value={percent}
                sx={{ height: 7, borderRadius: 4 }}
              />
            </>
          )}
        </Stack>
      )}
    </Paper>
  );
}
