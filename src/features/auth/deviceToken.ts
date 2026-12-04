const DEVICE_TOKEN_KEY = 'rrm.deviceToken';

/** Returnează tokenul dispozitivului dacă browserul permite accesul la stocare. */
export function getDeviceToken(): string | undefined {
  try {
    return localStorage.getItem(DEVICE_TOKEN_KEY) ?? undefined;
  } catch {
    return undefined;
  }
}

/** Păstrează tokenul dispozitivului emis de API după opțiunea explicită a utilizatorului. */
export function saveDeviceToken(token: string): void {
  try {
    localStorage.setItem(DEVICE_TOKEN_KEY, token);
  } catch {
    // Autentificarea poate continua chiar dacă browserul blochează stocarea persistentă.
  }
}
