import MenuIcon from '@mui/icons-material/Menu';
import {
  AppBar,
  Box,
  Button,
  IconButton,
  InputAdornment,
  TextField,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useState, type FormEvent } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useCurrentUser } from '../../features/auth/hooks/useCurrentUser';
import { useLogout } from '../../features/auth/hooks/useLogout';
import { NotificationsPanel } from '../../features/notifications/components/NotificationsPanel';
import { design } from '../../theme';
import { AppNavigation } from './AppNavigation';

/** Afișează navigarea comună, identitatea utilizatorului și pagina activă. */
export function AppLayout() {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: currentUser } = useCurrentUser();
  const logoutMutation = useLogout();
  const navigate = useNavigate();
  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get('q') ?? '').trim();
    void navigate(query ? `/resources?${new URLSearchParams({ q: query })}` : '/resources');
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100dvh' }}>
      <AppNavigation
        isDesktop={isDesktop}
        mobileOpen={mobileOpen}
        userName={currentUser?.nume}
        roles={currentUser?.roluri?.map(({ rol }) => rol) ?? []}
        onClose={() => setMobileOpen(false)}
        onLogout={() => logoutMutation.mutate()}
        loggingOut={logoutMutation.isPending}
      />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <AppBar
          position="sticky"
          color="inherit"
          elevation={0}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Toolbar sx={{ gap: { xs: 1, sm: 2 }, minHeight: design.topbarHeight }}>
            {!isDesktop && (
              <IconButton
                edge="start"
                aria-label="Deschide meniul"
                onClick={() => setMobileOpen(true)}
              >
                <MenuIcon />
              </IconButton>
            )}
            <Box
              component="form"
              role="search"
              onSubmit={handleSearch}
              sx={{ flex: 1, maxWidth: design.searchWidth }}
            >
              <TextField
                fullWidth
                name="q"
                placeholder="Caută resurse…"
                slotProps={{
                  htmlInput: { 'aria-label': 'Caută resurse în Catalog', type: 'search' },
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Box component="img" src="/figma/search.svg" alt="" />
                      </InputAdornment>
                    ),
                  },
                }}
                sx={{
                  '& .MuiInputBase-root': {
                    bgcolor: 'background.default',
                    height: design.searchHeight,
                  },
                  '& input': { typography: 'body2' },
                }}
              />
            </Box>
            {!isDesktop && currentUser?.nume && (
              <Typography variant="caption" noWrap sx={{ display: { xs: 'none', sm: 'block' } }}>
                {currentUser.nume}
              </Typography>
            )}
            <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
              {currentUser?.id !== undefined && <NotificationsPanel userId={currentUser.id} />}
              <Button
                color="inherit"
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
              >
                Deconectare
              </Button>
            </Box>
          </Toolbar>
        </AppBar>
        <Box component="main" sx={{ p: { xs: 2, md: 4 }, minWidth: 0 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
