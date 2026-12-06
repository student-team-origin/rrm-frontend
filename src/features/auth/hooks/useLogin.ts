import { useMutation, useQueryClient } from '@tanstack/react-query';
import { login } from '../api';
import { getDeviceToken } from '../deviceToken';
import type { LoginRequest, LoginResponse } from '../types';
import { completeSession } from './completeSession';

/**
 * Autentificarea: la succes păstrează tokenul și încarcă utilizatorul curent înainte de a
 * întoarce rezultatul, ca pagina următoare să afișeze imediat numele lui.
 */
export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (request: LoginRequest): Promise<LoginResponse> => {
      const deviceToken = getDeviceToken();
      const response = await login(deviceToken ? { ...request, deviceToken } : request);
      const token = response.tokens?.accessToken;
      if (!response.twoFactorRequired && token) {
        await completeSession(queryClient, token);
      }
      return response;
    },
  });
}
