import type { components } from '../../api/schema';
import { apiClient } from '../../api/client';
import type {
  AuthTokens,
  CurrentUser,
  LoginRequest,
  LoginResponse,
  SsoExchangeRequest,
  TwoFactorEmailRequest,
  TwoFactorVerifyRequest,
} from './types';

/** `POST /auth/login`: verifică e-mailul și parola; întoarce tokenul sau o provocare 2FA. */
export async function login(request: LoginRequest): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>('/auth/login', request);
  return data;
}

/** `GET /auth/me`: utilizatorul autentificat, cu rolurile sale. */
export async function getCurrentUser(): Promise<CurrentUser> {
  const { data } = await apiClient.get<CurrentUser>('/auth/me');
  return data;
}

/** `POST /auth/logout`: închide sesiunea pe server; tokenul nu mai este acceptat. */
export async function logout(): Promise<void> {
  await apiClient.post('/auth/logout');
}

/** Verifică provocarea și primește tokenurile de sesiune și dispozitiv. */
export async function verifyTwoFactor(request: TwoFactorVerifyRequest): Promise<AuthTokens> {
  const { data } = await apiClient.post<AuthTokens>('/auth/2fa/verify', request);
  return data;
}

/** Solicită livrarea codului 2FA la e-mailul contului. */
export async function requestTwoFactorEmail(request: TwoFactorEmailRequest): Promise<void> {
  await apiClient.post('/auth/2fa/email-code', request);
}

/** Consumă codul SSO în aceeași sesiune de browser. */
export async function exchangeSsoCode(request: SsoExchangeRequest): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>('/auth/sso/exchange', request);
  return data;
}

export async function requestPasswordReset(
  request: components['schemas']['PasswordResetRequest'],
): Promise<void> {
  await apiClient.post('/auth/forgot-password', request);
}

export async function setPassword(
  request: components['schemas']['PasswordChangeRequest'],
  initial: boolean,
): Promise<void> {
  await apiClient.post(initial ? '/auth/initial-password' : '/auth/reset-password', request);
}
