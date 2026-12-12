import {
  Alert,
  Button,
  CircularProgress,
  Divider,
  FormLabel,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Link } from 'react-router-dom';
import type { FormEventHandler } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { design } from '../../../theme';
import type { LoginFormValues } from '../schemas';

type LoginFormProps = {
  form: UseFormReturn<LoginFormValues>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onSso?: () => void;
  sessionNotice?: string;
  submitError?: string;
};

/** Formularul de autentificare și mesajele asociate. */
export function LoginForm({ form, onSubmit, onSso, sessionNotice, submitError }: LoginFormProps) {
  const { errors, isSubmitting } = form.formState;
  return (
    <Stack sx={{ width: '100%', maxWidth: design.authWidth }}>
      <Typography variant="h1">Autentificare</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        Folosește contul instituțional
      </Typography>
      <Button
        variant="outlined"
        startIcon={<img src="/google.svg" alt="" width={18} height={18} />}
        disabled={!onSso}
        onClick={onSso}
        sx={{ mt: 3, minHeight: design.authControlHeight }}
      >
        Continuă cu Google (cont instituțional)
      </Button>
      <Divider sx={{ my: 3, color: 'text.secondary', typography: 'caption' }}>sau</Divider>
      <Stack component="form" noValidate onSubmit={onSubmit} spacing={2}>
        {sessionNotice && <Alert severity="warning">{sessionNotice}</Alert>}
        {submitError && <Alert severity="error">{submitError}</Alert>}
        <Stack spacing={0.75}>
          <FormLabel htmlFor="login-email" sx={{ typography: 'subtitle2' }}>
            E-mail instituțional
          </FormLabel>
          <TextField
            {...form.register('email')}
            id="login-email"
            type="email"
            placeholder="nume.prenume@student.usv.ro"
            autoComplete="username"
            required
            fullWidth
            error={errors.email !== undefined}
            helperText={errors.email?.message}
            sx={{
              '& .MuiInputBase-root': { minHeight: design.authControlHeight },
              '& input': { py: 1.5 },
            }}
          />
        </Stack>
        <Stack spacing={0.75}>
          <FormLabel htmlFor="login-password" sx={{ typography: 'subtitle2' }}>
            Parolă
          </FormLabel>
          <TextField
            {...form.register('parola')}
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            fullWidth
            error={errors.parola !== undefined}
            helperText={errors.parola?.message}
            sx={{
              '& .MuiInputBase-root': { minHeight: design.authControlHeight },
              '& input': { py: 1.5 },
            }}
          />
        </Stack>
        <Button component={Link} to="/am-uitat-parola" sx={{ alignSelf: 'flex-end' }}>
          Ai uitat parola?
        </Button>
        <Button
          type="submit"
          variant="contained"
          disabled={isSubmitting}
          startIcon={isSubmitting && <CircularProgress size="1em" color="inherit" />}
          sx={{ minHeight: design.authControlHeight }}
        >
          Intră în cont
        </Button>
        <Typography variant="caption" color="text.secondary">
          Sesiunea expiră după 60 de minute de inactivitate.
        </Typography>
      </Stack>
    </Stack>
  );
}
