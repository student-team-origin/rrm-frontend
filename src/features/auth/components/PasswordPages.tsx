import { Alert, Box, Button, Paper, Stack, TextField, Typography } from '@mui/material';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clearToken, toApiError } from '../../../api/client';
import { design } from '../../../theme';
import { requestPasswordReset, setPassword } from '../api';

const confirmed = 'Dacă există un cont activ pentru această adresă, vei primi un link pe e-mail.';
export const passwordChanged = 'Parola a fost schimbată. Autentifică-te cu parola nouă.';

function PasswordCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box component="main" sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Paper
        variant="outlined"
        sx={{ width: '100%', maxWidth: 480, p: { xs: 3, sm: 5 }, borderRadius: 2, boxShadow: 1 }}
      >
        <Stack spacing={2}>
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
            {title}
          </Typography>
          {children}
        </Stack>
      </Paper>
    </Box>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(undefined);
    setBusy(true);
    try {
      await requestPasswordReset({ email: email.trim() });
      setSent(true);
    } catch (failure) {
      setError(toApiError(failure).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <PasswordCard title="Ai uitat parola?">
      {sent ? (
        <Alert severity="success">{confirmed}</Alert>
      ) : (
        <Stack component="form" onSubmit={(event) => void submit(event)} spacing={2}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="E-mail instituțional"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          <Button type="submit" variant="contained" disabled={busy}>
            Trimite linkul
          </Button>
        </Stack>
      )}
      <Button component={Link} to="/login">
        Înapoi la autentificare
      </Button>
    </PasswordCard>
  );
}

type NewPasswordProps = {
  token: string;
  initial?: boolean;
  onSuccess: () => void;
  onBack: () => void;
};

export function NewPassword({ token, initial = false, onSuccess, onBack }: NewPasswordProps) {
  const [password, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const validToken = /^[A-Za-z0-9_-]{43}$/.test(token);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password.length < 12 || new TextEncoder().encode(password).length > 72) {
      setError('Parola trebuie să aibă cel puțin 12 caractere și cel mult 72 de octeți.');
      return;
    }
    if (password !== confirmation) {
      setError('Parolele introduse nu coincid.');
      return;
    }
    setError(undefined);
    setBusy(true);
    try {
      await setPassword({ token, parola: password }, initial);
      onSuccess();
    } catch (failure) {
      setError(toApiError(failure).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <PasswordCard title={initial ? 'Creează o parolă nouă' : 'Resetează parola'}>
      {validToken ? (
        <Stack component="form" onSubmit={(event) => void submit(event)} spacing={2}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField
            label="Parolă nouă"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setNewPassword(event.target.value)}
            required
          />
          <TextField
            label="Confirmă parola"
            type="password"
            autoComplete="new-password"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            required
          />
          <Button type="submit" variant="contained" disabled={busy}>
            Salvează parola
          </Button>
        </Stack>
      ) : (
        <Alert severity="error">Linkul de schimbare a parolei este incomplet.</Alert>
      )}
      <Button onClick={onBack} disabled={busy}>
        Înapoi la autentificare
      </Button>
    </PasswordCard>
  );
}

export function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [token] = useState(() => new URLSearchParams(location.hash.slice(1)).get('token') ?? '');
  return (
    <NewPassword
      token={token}
      onSuccess={() => {
        clearToken();
        navigate('/login', { replace: true, state: { passwordChanged: true } });
      }}
      onBack={() => navigate('/login', { replace: true })}
    />
  );
}
