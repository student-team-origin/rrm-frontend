import { zodResolver } from '@hookform/resolvers/zod';
import { Box, LinearProgress } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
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
import { NewPassword, passwordChanged } from './PasswordPages';
import { LoginForm } from './LoginForm';
import { exchangeSsoCode } from '../api';
import { completeSession } from '../hooks/completeSession';
import { useLogin } from '../hooks/useLogin';
import { loginSchema, type LoginFormValues } from '../schemas';

/** Pagina la care se ajunge după login, dacă utilizatorul nu venea de pe o pagină protejată. */
export const DEFAULT_PAGE = '/resources';

/** Mesajul pentru e-mail inexistent sau parolă greșită (backend: 401 `CREDENTIALE_INVALIDE`). */
export const INVALID_CREDENTIALS_MESSAGE = 'E-mail sau parolă incorecte.';

/** Mesajul afișat când utilizatorul a fost trimis la login pentru că sesiunea a expirat. */
export const SESSION_EXPIRED_MESSAGE = 'Sesiunea a expirat. Autentifică-te din nou.';

const SSO_TARGET_KEY = 'rrm.sso.target';
const SSO_ERROR_MESSAGE = 'Autentificarea SSO nu a putut fi finalizată. Încearcă din nou.';

type LoginLocationState = { from?: Location; passwordChanged?: boolean } | null;

/**
 * Pagina de autentificare cu e-mail și parolă. După login, utilizatorul revine pe pagina protejată
 * de pe care a fost trimis aici (sau pe Catalog resurse).
 */
export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const loginMutation = useLogin();
  const queryClient = useQueryClient();
  const [sso] = useState(() => {
    const params = new URLSearchParams(location.search);
    const code = params.get('ssoCode');
    const failed = params.has('ssoError');
    const destination = code ? sessionStorage.getItem(SSO_TARGET_KEY) : null;
    return {
      code,
      failed,
      target: destination && /^\/(?![/\\])/.test(destination) ? destination : undefined,
    };
  });
  const handledSso = useRef(false);
  const [ssoPending, setSsoPending] = useState(Boolean(sso.code));
  const [submitError, setSubmitError] = useState<string>();
  const [passwordToken, setPasswordToken] = useState<string>();
  const [passwordNotice, setPasswordNotice] = useState(
    Boolean((location.state as LoginLocationState)?.passwordChanged),
  );
  const [challengeId, setChallengeId] = useState<string>();
  // Citit la prima randare și șters după afișare, ca mesajul să nu reapară la o vizită ulterioară.
  const [sessionExpired, setSessionExpired] = useState(wasSessionExpired);

  useEffect(() => clearSessionExpired(), []);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', parola: '' },
  });

  const from = (location.state as LoginLocationState)?.from;
  const target = sso.target ?? (from ? `${from.pathname}${from.search}` : DEFAULT_PAGE);

  useEffect(() => {
    if (handledSso.current || (!sso.code && !sso.failed)) return;
    handledSso.current = true;
    sessionStorage.removeItem(SSO_TARGET_KEY);
    navigate('/login', { replace: true });
    if (!sso.code) {
      setSubmitError(SSO_ERROR_MESSAGE);
      return;
    }

    void exchangeSsoCode({ code: sso.code })
      .then(async (response) => {
        if (response.twoFactorRequired && response.challengeId) {
          setChallengeId(response.challengeId);
        } else if (!response.twoFactorRequired && response.tokens?.accessToken) {
          await completeSession(queryClient, response.tokens.accessToken);
          navigate(target, { replace: true });
        } else {
          setSubmitError(SSO_ERROR_MESSAGE);
        }
      })
      .catch(() => setSubmitError(SSO_ERROR_MESSAGE))
      .finally(() => setSsoPending(false));
  }, [navigate, queryClient, sso, target]);

  function handleSso() {
    sessionStorage.setItem(SSO_TARGET_KEY, target);
    window.location.assign('/api/v1/auth/sso/start');
  }

  const handleLogin = form.handleSubmit(async (values) => {
    setSubmitError(undefined);
    setChallengeId(undefined);
    setSessionExpired(false);
    setPasswordNotice(false);
    try {
      const response = await loginMutation.mutateAsync(values);
      if (response.passwordChangeRequired) {
        form.resetField('parola');
        if (response.passwordChangeToken) {
          setPasswordToken(response.passwordChangeToken);
        } else {
          setSubmitError('Schimbarea parolei nu a putut fi inițiată. Încearcă din nou.');
        }
        return;
      }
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

  if (ssoPending) return <LinearProgress aria-label="Se verifică autentificarea SSO" />;

  if (passwordToken) {
    return (
      <NewPassword
        initial
        token={passwordToken}
        onSuccess={() => {
          setPasswordToken(undefined);
          setPasswordNotice(true);
        }}
        onBack={() => setPasswordToken(undefined)}
      />
    );
  }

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
          onSso={import.meta.env.VITE_SSO_ENABLED === 'true' ? handleSso : undefined}
          sessionNotice={
            passwordNotice ? passwordChanged : sessionExpired ? SESSION_EXPIRED_MESSAGE : undefined
          }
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
