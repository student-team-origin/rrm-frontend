import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Button, Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useLocation, useNavigate, type Location } from 'react-router-dom';
import {
  clearSessionExpired,
  getHttpStatus,
  getToken,
  toApiError,
  wasSessionExpired,
} from '../../../api/client';
import { design } from '../../../theme';
import { LoginBrandPanel } from './LoginBrandPanel';
import { LoginForm } from './LoginForm';
import { useLogin } from '../hooks/useLogin';
import { loginSchema, type LoginFormValues } from '../schemas';

/** Pagina la care se ajunge după login, dacă utilizatorul nu venea de pe o pagină protejată. */
export const DEFAULT_PAGE = '/resources';

/** Mesajul pentru e-mail inexistent sau parolă greșită (backend: 401 `CREDENTIALE_INVALIDE`). */
export const INVALID_CREDENTIALS_MESSAGE = 'E-mail sau parolă incorecte.';

/** Mesajul afișat când utilizatorul a fost trimis la login pentru că sesiunea a expirat. */
export const SESSION_EXPIRED_MESSAGE = 'Sesiunea a expirat. Autentifică-te din nou.';

/** Mesajul afișat cât timp verificarea 2FA nu este implementată (TO-32). */
export const TWO_FACTOR_PENDING_MESSAGE =
  'Contul tău are autentificarea în doi pași activă. Verificarea codului va fi disponibilă în ' +
  'curând; până atunci, folosește un cont fără 2FA.';

type LoginLocationState = { from?: Location } | null;

/**
 * Pagina de autentificare cu e-mail și parolă. După login, utilizatorul revine pe pagina protejată
 * de pe care a fost trimis aici (sau pe Catalog resurse).
 */
export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const loginMutation = useLogin();
  const [submitError, setSubmitError] = useState<string>();
  const [twoFactorRequired, setTwoFactorRequired] = useState(false);
  // Citit la prima randare și șters după afișare, ca mesajul să nu reapară la o vizită ulterioară.
  const [sessionExpired, setSessionExpired] = useState(wasSessionExpired);

  useEffect(() => clearSessionExpired(), []);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', parola: '' },
  });

  const from = (location.state as LoginLocationState)?.from;
  const target = from ? `${from.pathname}${from.search}` : DEFAULT_PAGE;

  const handleLogin = form.handleSubmit(async (values) => {
    setSubmitError(undefined);
    setTwoFactorRequired(false);
    setSessionExpired(false);
    try {
      const response = await loginMutation.mutateAsync(values);
      if (response.twoFactorRequired) {
        // TODO: TO-32 - pagina de verificare a codului 2FA, cu response.challengeId.
        setTwoFactorRequired(true);
        return;
      }
      navigate(target, { replace: true });
    } catch (error) {
      setSubmitError(loginErrorMessage(error));
    }
  });

  if (getToken() !== null && !loginMutation.isPending) {
    return <Navigate to={target} replace />;
  }

  if (twoFactorRequired) {
    return (
      <Box
        component="main"
        sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 2 }}
      >
        <Stack
          spacing={2}
          sx={{
            width: '100%',
            maxWidth: design.authWidth,
            p: { xs: 3, sm: 5 },
            bgcolor: 'background.paper',
            border: 1,
            borderColor: 'divider',
            borderRadius: 2,
            boxShadow: 1,
          }}
        >
          <Box
            sx={{
              bgcolor: design.highlight,
              borderRadius: 1,
              p: 1.5,
              width: 'fit-content',
              display: 'grid',
            }}
          >
            <img src="/figma/shield.svg" alt="" />
          </Box>
          <Typography variant="h5" component="h1" fontWeight={700}>
            Verificare în doi pași
          </Typography>
          <Alert severity="info">{TWO_FACTOR_PENDING_MESSAGE}</Alert>
          <Button onClick={() => setTwoFactorRequired(false)} sx={{ alignSelf: 'flex-start' }}>
            Înapoi la login
          </Button>
        </Stack>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 620fr) minmax(0, 820fr)' },
        gridTemplateRows: { xs: 'auto 1fr', md: '1fr' },
        bgcolor: 'background.paper',
      }}
    >
      <LoginBrandPanel />
      <Box
        component="main"
        sx={{
          display: 'grid',
          alignItems: 'center',
          justifyItems: 'center',
          px: 3,
          py: { xs: 4, md: 8 },
        }}
      >
        <LoginForm
          form={form}
          onSubmit={handleLogin}
          sessionNotice={sessionExpired ? SESSION_EXPIRED_MESSAGE : undefined}
          submitError={submitError}
        />
      </Box>
    </Box>
  );
}

/** 401 `CREDENTIALE_INVALIDE` → mesajul fix; restul (ex. cont dezactivat) → mesajul backend-ului. */
function loginErrorMessage(error: unknown): string {
  const apiError = toApiError(error);
  if (getHttpStatus(error) === 401 && apiError.code === 'CREDENTIALE_INVALIDE') {
    return INVALID_CREDENTIALS_MESSAGE;
  }
  return apiError.message;
}
