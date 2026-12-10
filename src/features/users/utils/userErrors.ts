import { getHttpStatus, toApiError } from '../../../api/client';

/** Mesajul afișat la 403: backend-ul a refuzat operația (doar Administratorul de sistem are acces). */
export const USER_FORBIDDEN_MESSAGE = 'Nu ai drepturi pentru această operație.';

/** Mesajul afișat la 404: contul nu mai există. */
export const USER_NOT_FOUND_MESSAGE = 'Utilizatorul nu mai există.';

/** Câmpul din formular care primește eroarea, după codul trimis de backend. */
const FIELD_BY_CODE: Record<string, string> = {
  EMAIL_EXISTENT: 'email',
  NUME_INVALID: 'nume',
  ROLURI_LIPSA: 'roluri',
  ROL_SAU_SCOP_INVALID: 'roluri',
};

/**
 * Mesajul pentru o eroare a API-ului de utilizatori. 403 și 404 primesc mesaje fixe; restul
 * (409, 400, 503) mesajul backend-ului, care explică motivul.
 */
export function userErrorMessage(error: unknown): string {
  const status = getHttpStatus(error);
  if (status === 403) {
    return USER_FORBIDDEN_MESSAGE;
  }
  if (status === 404) {
    return USER_NOT_FOUND_MESSAGE;
  }
  return toApiError(error).message;
}

/**
 * Erorile backend-ului care țin de un câmp din formular (nume câmp → mesaj): la 400 cele din
 * `fields`, iar la 400 și 409 cele recunoscute după cod (ex. 409 `EMAIL_EXISTENT` → `email`).
 */
export function userFieldErrors(error: unknown): Record<string, string> {
  const status = getHttpStatus(error);
  if (status !== 400 && status !== 409) {
    return {};
  }
  const apiError = toApiError(error);
  const field = FIELD_BY_CODE[apiError.code];
  return {
    ...(status === 400 ? (apiError.fields ?? {}) : {}),
    ...(field ? { [field]: apiError.message } : {}),
  };
}
