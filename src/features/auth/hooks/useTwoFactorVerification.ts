import { useMutation, useQueryClient } from '@tanstack/react-query';
import { verifyTwoFactor } from '../api';
import { saveDeviceToken } from '../deviceToken';
import type { TwoFactorVerifyRequest } from '../types';
import { completeSession } from './completeSession';

/** Verifică al doilea factor și finalizează sesiunea. */
export function useTwoFactorVerification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (request: TwoFactorVerifyRequest) => {
      const tokens = await verifyTwoFactor(request);
      if (!tokens.accessToken) {
        throw new Error('Lipsește tokenul de acces.');
      }
      await completeSession(queryClient, tokens.accessToken);
      if (request.tineMinteDispozitiv && tokens.deviceToken) {
        saveDeviceToken(tokens.deviceToken);
      }
    },
  });
}
