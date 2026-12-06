import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toApiError } from '../../../api/client';
import { design } from '../../../theme';
import { requestTwoFactorEmail } from '../api';
import { useTwoFactorVerification } from '../hooks/useTwoFactorVerification';
import { twoFactorSchema, type TwoFactorFormValues } from '../schemas';

type TwoFactorVerificationProps = {
  challengeId: string;
  onVerified: () => void;
  onBack: (message?: string) => void;
};

const EXPIRED_MESSAGE =
  'Verificarea a expirat sau a fost blocată după prea multe încercări. Autentifică-te din nou.';

/** Al doilea pas al autentificării, cu cod TOTP sau cod primit pe e-mail. */
export function TwoFactorVerification({
  challengeId,
  onVerified,
  onBack,
}: TwoFactorVerificationProps) {
  const [errorMessage, setErrorMessage] = useState<string>();
  const verification = useTwoFactorVerification();
  const email = useMutation({ mutationFn: () => requestTwoFactorEmail({ challengeId }) });
  const form = useForm<TwoFactorFormValues>({
    resolver: zodResolver(twoFactorSchema),
    defaultValues: { cod: '', tineMinteDispozitiv: false },
  });
  const busy = form.formState.isSubmitting || email.isPending;

  function handleError(error: unknown) {
    const { code, message } = toApiError(error);
    if (code === 'PROVOCARE_2FA_INVALIDA' || code === 'TOKEN_INVALID') {
      onBack(EXPIRED_MESSAGE);
    } else {
      setErrorMessage(message);
    }
  }

  const handleVerify = form.handleSubmit(async (values) => {
    setErrorMessage(undefined);
    try {
      await verification.mutateAsync({ challengeId, ...values });
      onVerified();
    } catch (error) {
      handleError(error);
    }
  });

  function handleEmail() {
    setErrorMessage(undefined);
    email.mutate(undefined, { onError: handleError });
  }

  return (
    <Box component="main" sx={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Paper
        variant="outlined"
        sx={{ width: '100%', maxWidth: 480, p: { xs: 3, sm: 5 }, borderRadius: 2, boxShadow: 1 }}
      >
        <Stack component="form" noValidate onSubmit={handleVerify} spacing={2}>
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
          <Box>
            <Typography variant="h5" component="h1" fontWeight={700}>
              Verificare în doi pași
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Introdu codul de 6 cifre generat de aplicația Authenticator sau primit pe e-mail.
            </Typography>
          </Box>
          {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
          {email.isSuccess && (
            <Alert severity="success">Codul a fost trimis la adresa contului.</Alert>
          )}
          <TextField
            {...form.register('cod')}
            autoFocus
            label="Cod de verificare"
            autoComplete="one-time-code"
            slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 6 } }}
            error={Boolean(form.formState.errors.cod)}
            helperText={form.formState.errors.cod?.message}
            sx={{ '& input': { textAlign: 'center', fontSize: '1.5rem', letterSpacing: '0.5em' } }}
          />
          <FormControlLabel
            control={<Checkbox {...form.register('tineMinteDispozitiv')} />}
            label="Ține minte acest dispozitiv (5 zile)"
          />
          <Button
            type="submit"
            variant="contained"
            disabled={busy}
            sx={{ minHeight: design.authControlHeight }}
          >
            Verifică și continuă
          </Button>
          <Stack direction="row" useFlexGap flexWrap="wrap" justifyContent="space-between">
            <Button onClick={handleEmail} disabled={busy || email.isSuccess}>
              Trimite codul pe e-mail
            </Button>
            <Button color="inherit" onClick={() => onBack()} disabled={busy}>
              Înapoi la login
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  );
}
