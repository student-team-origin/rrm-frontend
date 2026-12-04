import { zodResolver } from '@hookform/resolvers/zod';
import { Box } from '@mui/material';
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
import { TwoFactorVerification } from './TwoFactorVerification';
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
  const [challengeId, setChallengeId] = useState<string>();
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
    setChallengeId(undefined);
    setSessionExpired(false);
    try {
      const response = await loginMutation.mutateAsync(values);
      if (response.twoFactorRequired) {
        if (!response.challengeId) {
          setSubmitError('Verificarea în doi pași nu a putut fi inițiată. Încearcă din nou.');
          return;
        }
        form.resetField('parola');
        setChallengeId(response.challengeId);
        return;
      }
      navigate(target, { replace: true });
    } catch (error) {
      setSubmitError(loginErrorMessage(error));
    }
  });

  if (challengeId) {
    return (
      <TwoFactorVerification
        challengeId={challengeId}
        onVerified={() => navigate(target, { replace: true })}
        onBack={(message) => {
          setChallengeId(undefined);
          setSubmitError(message);
        }}
      />
    );
  }

  if (!challengeId && getToken() !== null && !loginMutation.isPending) {
    return <Navigate to={target} replace />;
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
