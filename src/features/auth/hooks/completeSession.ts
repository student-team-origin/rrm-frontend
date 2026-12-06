import type { QueryClient } from '@tanstack/react-query';
import { clearToken, saveToken } from '../../../api/client';
import { getCurrentUser } from '../api';
import { authKeys } from './authKeys';

/** Încarcă identitatea utilizatorului înainte de a permite accesul la ruta protejată. */
export async function completeSession(queryClient: QueryClient, token: string): Promise<void> {
  saveToken(token);
  try {
    await queryClient.fetchQuery({
      queryKey: authKeys.currentUser(),
      queryFn: getCurrentUser,
      staleTime: 0,
    });
  } catch (error) {
    clearToken();
    throw error;
  }
}
