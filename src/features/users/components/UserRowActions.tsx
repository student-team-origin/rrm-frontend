import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import ManageAccountsOutlinedIcon from '@mui/icons-material/ManageAccountsOutlined';
import PersonOffOutlinedIcon from '@mui/icons-material/PersonOffOutlined';
import { IconButton, Stack, Tooltip } from '@mui/material';
import type { User } from '../types';

export type UserRowActionsProps = {
  user: User;
  onEdit: (user: User) => void;
  onEditRoles: (user: User) => void;
  onDeactivate: (user: User) => void;
  onActivate: (user: User) => void;
};

/** Acțiunile de pe un rând: editarea numelui, rolurile și activarea / dezactivarea contului. */
export function UserRowActions({
  user,
  onEdit,
  onEditRoles,
  onDeactivate,
  onActivate,
}: UserRowActionsProps) {
  const name = user.nume ?? '';

  return (
    <Stack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end' }}>
      <Tooltip title="Editează">
        <IconButton size="small" aria-label={`Editează ${name}`} onClick={() => onEdit(user)}>
          <EditOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Roluri">
        <IconButton
          size="small"
          aria-label={`Roluri pentru ${name}`}
          onClick={() => onEditRoles(user)}
        >
          <ManageAccountsOutlinedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      {user.activ ? (
        <Tooltip title="Dezactivează">
          <IconButton
            size="small"
            color="error"
            aria-label={`Dezactivează ${name}`}
            onClick={() => onDeactivate(user)}
          >
            <PersonOffOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ) : (
        <Tooltip title="Activează">
          <IconButton
            size="small"
            color="success"
            aria-label={`Activează ${name}`}
            onClick={() => onActivate(user)}
          >
            <HowToRegOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
  );
}
