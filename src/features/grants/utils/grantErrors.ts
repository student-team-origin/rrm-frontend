import { getHttpStatus, toApiError } from '../../../api/client';

/** Mesajul afișat la 403: backend-ul a refuzat operația. */
export const GRANT_FORBIDDEN_MESSAGE = 'Nu ai drepturi pentru această operație.';

/** Mesajul afișat când codul grantului există deja (409 la creare). */
export const DUPLICATE_CODE_MESSAGE = 'Există deja un grant cu acest cod.';

/** Câmpul din formular care primește eroarea, după codul trimis de backend. */
const FIELD_BY_CODE: Record<string, string> = {
  ORE_SUB_CONSUM: 'oreAlocate',
  PERIOADA_GRANT_INVALIDA: 'dataSfarsit',
};

/** Mesajul general pentru o eroare a API-ului de granturi (403 și 404 primesc mesaje fixe). */
export function grantErrorMessage(error: unknown): string {
  switch (getHttpStatus(error)) {
    case 403:
      return GRANT_FORBIDDEN_MESSAGE;
    case 404:
      return 'Grantul nu mai există.';
    default:
      return toApiError(error).message;
  }
}

/**
 * Erorile backend-ului care țin de un câmp al formularului de grant (nume câmp → mesaj): la 400
 * cele din `fields`, apoi cele recunoscute după cod (422 `ORE_SUB_CONSUM` → `oreAlocate`, 400
 * `PERIOADA_GRANT_INVALIDA` → `dataSfarsit`), iar la creare 409 înseamnă cod duplicat.
 */
export function grantFieldErrors(error: unknown, isCreate: boolean): Record<string, string> {
  const status = getHttpStatus(error);
  if (status === 409) {
    return isCreate ? { cod: DUPLICATE_CODE_MESSAGE } : {};
  }
  if (status !== 400 && status !== 422) {
    return {};
  }
  const apiError = toApiError(error);
  const field = FIELD_BY_CODE[apiError.code];
  return {
    ...(status === 400 ? (apiError.fields ?? {}) : {}),
    ...(field ? { [field]: apiError.message } : {}),
  };
}

/** Mesajul pentru o eroare la adăugarea sau eliminarea unui membru (409: deja membru). */
export function memberErrorMessage(error: unknown): string {
  return getHttpStatus(error) === 403 ? GRANT_FORBIDDEN_MESSAGE : toApiError(error).message;
}
