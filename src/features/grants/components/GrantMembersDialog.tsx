import PersonRemoveOutlinedIcon from '@mui/icons-material/PersonRemoveOutlined';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Skeleton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useMemo, useState } from 'react';
import { formatDate } from '../../../shared/utils/formatDate';
import { useGrantMembers } from '../hooks/useGrantQueries';
import type { Grant, GrantMember } from '../types';
import { grantErrorMessage } from '../utils/grantErrors';
import { AddMemberField } from './AddMemberField';
import { RemoveMemberDialog } from './RemoveMemberDialog';

export type GrantMembersDialogProps = {
  grant: Grant & { id: number };
  onClose: () => void;
};

/**
 * Membrii unui grant (Coordonatorul grantului și Administratorul): lista, adăugarea prin căutare
 * și eliminarea cu confirmare.
 */
export function GrantMembersDialog({ grant, onClose }: GrantMembersDialogProps) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const membersQuery = useGrantMembers(grant.id);
  const [toRemove, setToRemove] = useState<GrantMember>();
  const [notice, setNotice] = useState<string>();
  const members = useMemo(() => membersQuery.data ?? [], [membersQuery.data]);
  const memberIds = useMemo(
    () => new Set(members.flatMap((m) => (m.utilizatorId !== undefined ? [m.utilizatorId] : []))),
    [members],
  );
  const code = grant.cod ?? '';

  return (
    <Dialog
      open
      onClose={onClose}
      fullScreen={fullScreen}
      fullWidth
      maxWidth="sm"
      aria-labelledby="grant-members-title"
    >
      <DialogTitle id="grant-members-title">Membrii grantului {code}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <AddMemberField
            grantId={grant.id}
            memberIds={memberIds}
            onAdded={(user) => setNotice(`${user.nume} a fost adăugat în grant.`)}
          />
          {notice && (
            <Alert severity="success" onClose={() => setNotice(undefined)}>
              {notice}
            </Alert>
          )}
          {membersQuery.isError ? (
            <Alert
              severity="error"
              action={
                <Button color="inherit" size="small" onClick={() => membersQuery.refetch()}>
                  Reîncearcă
                </Button>
              }
            >
              Membrii nu au putut fi încărcați. {grantErrorMessage(membersQuery.error)}
            </Alert>
          ) : membersQuery.isPending ? (
            <Skeleton variant="rounded" height={96} />
          ) : members.length === 0 ? (
            <Typography color="text.secondary">Grantul nu are încă membri.</Typography>
          ) : (
            <List aria-label={`Membrii grantului ${code}`} disablePadding>
              {members.map((member) => (
                <ListItem
                  key={member.utilizatorId}
                  divider
                  secondaryAction={
                    <IconButton
                      edge="end"
                      color="error"
                      aria-label={`Elimină ${member.nume ?? ''}`}
                      onClick={() => setToRemove(member)}
                    >
                      <PersonRemoveOutlinedIcon fontSize="small" />
                    </IconButton>
                  }
                >
                  <ListItemText
                    primary={member.nume}
                    secondary={
                      member.dataAderare
                        ? `Membru din ${formatDate(member.dataAderare)}`
                        : undefined
                    }
                  />
                </ListItem>
              ))}
            </List>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Închide</Button>
      </DialogActions>

      {toRemove && (
        <RemoveMemberDialog
          grantId={grant.id}
          grantCode={code}
          member={toRemove}
          onClose={() => setToRemove(undefined)}
          onRemoved={() => {
            setNotice(`${toRemove.nume} a fost eliminat din grant.`);
            setToRemove(undefined);
          }}
        />
      )}
    </Dialog>
  );
}
