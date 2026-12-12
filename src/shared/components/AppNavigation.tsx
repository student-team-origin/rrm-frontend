import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import InsertChartOutlinedIcon from '@mui/icons-material/InsertChartOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import {
  Avatar,
  Box,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import type { ReactElement } from 'react';
import { NavLink } from 'react-router-dom';
import { ADMIN_ROLES, APPROVER_ROLES } from '../../features/auth/roles';
import type { Role } from '../../features/auth/types';
import { design } from '../../theme';

/** `icon`: numele unei pictograme din `public/figma` sau, dacă nu există în Figma, una MUI. */
type NavItem = { label: string; to: string; icon: string | ReactElement; roles?: Role[] };

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: <DashboardOutlinedIcon fontSize="small" /> },
  { label: 'Catalog resurse', to: '/resources', icon: 'box' },
  { label: 'Calendar', to: '/calendar', icon: <CalendarMonthIcon fontSize="small" /> },
  { label: 'Rezervările mele', to: '/reservations', icon: 'reservations' },
  {
    label: 'Granturi',
    to: '/grants',
    icon: <AccountBalanceWalletOutlinedIcon fontSize="small" />,
  },
  { label: 'Rapoarte', to: '/reports', icon: <InsertChartOutlinedIcon fontSize="small" /> },
  { label: 'Aprobări', to: '/approvals', icon: 'approvals', roles: APPROVER_ROLES },
  {
    label: 'Utilizatori',
    to: '/admin/users',
    icon: <PeopleAltOutlinedIcon fontSize="small" />,
    roles: ADMIN_ROLES,
  },
];

type AppNavigationProps = {
  isDesktop: boolean;
  mobileOpen: boolean;
  userName?: string;
  roles: Role[];
  loggingOut: boolean;
  onClose: () => void;
  onLogout: () => void;
};

/** Meniul adaptiv și acțiunile contului autentificat. */
export function AppNavigation({
  isDesktop,
  mobileOpen,
  userName,
  roles,
  loggingOut,
  onClose,
  onLogout,
}: AppNavigationProps) {
  const navItems = NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.some((role) => roles.includes(role)),
  );
  const initials = userName
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('');

  return (
    <Drawer
      variant={isDesktop ? 'permanent' : 'temporary'}
      open={isDesktop || mobileOpen}
      onClose={onClose}
      sx={{
        width: { md: design.sidebarWidth },
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: design.sidebarWidth,
          bgcolor: design.navy,
          color: design.sidebarText,
          borderColor: design.sidebarMuted,
          display: 'flex',
          px: 2,
          pb: 4,
        },
      }}
    >
      <Stack
        direction="row"
        spacing={1.25}
        alignItems="center"
        sx={{ py: 2.75, px: 0.5, mb: 2.25 }}
      >
        <Box
          component="img"
          src="/favicon.svg"
          alt=""
          sx={{ width: design.markSize, height: design.markSize, flexShrink: 0 }}
        />
        <Typography variant="subtitle1" fontWeight={700} color="common.white">
          ResLab USV
        </Typography>
      </Stack>
      <List component="nav" aria-label="Meniu principal" disablePadding>
        {navItems.map(({ label, to, icon }) => (
          <ListItemButton
            key={to}
            component={NavLink}
            to={to}
            onClick={onClose}
            sx={{
              borderRadius: 1,
              gap: 1.25,
              minHeight: 44,
              px: 1.5,
              '&.active, &:hover': {
                bgcolor: design.sidebarActive,
                color: design.sidebarActiveText,
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 0, color: design.sidebarMuted }}>
              {typeof icon === 'string' ? <img src={`/figma/${icon}.svg`} alt="" /> : icon}
            </ListItemIcon>
            <ListItemText primary={label} primaryTypographyProps={{ variant: 'body2' }} />
          </ListItemButton>
        ))}
      </List>
      {userName && (
        <Stack
          direction="row"
          alignItems="center"
          spacing={1.5}
          sx={{ mt: 'auto', p: 1.5, borderRadius: 1, bgcolor: design.sidebarSurface }}
        >
          <Avatar
            sx={{
              width: design.markSize,
              height: design.markSize,
              bgcolor: design.sidebarMuted,
              color: design.navy,
              typography: 'body2',
            }}
          >
            {initials}
          </Avatar>
          <Typography variant="body2" noWrap sx={{ flex: 1 }}>
            {userName}
          </Typography>
          <IconButton
            title="Deconectare"
            aria-label="Ieși din cont"
            onClick={onLogout}
            disabled={loggingOut}
          >
            <img src="/figma/logout.svg" alt="" />
          </IconButton>
        </Stack>
      )}
    </Drawer>
  );
}
