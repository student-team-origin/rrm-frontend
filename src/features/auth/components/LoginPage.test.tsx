import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TOKEN_STORAGE_KEY, apiClient, clearSessionExpired } from '../../../api/client';
import { httpError } from '../../../api/testUtils';
import { routes } from '../../../routes/routes';
import { renderWithProviders } from '../../../test/renderWithProviders';
import {
  exchangeSsoCode,
  getCurrentUser,
  login,
  requestPasswordReset,
  requestTwoFactorEmail,
  setPassword,
  verifyTwoFactor,
} from '../api';
import { INVALID_CREDENTIALS_MESSAGE, SESSION_EXPIRED_MESSAGE } from './LoginPage';

// Catalogul (pagina de după login) cere date de la API; aici contează doar autentificarea.
vi.mock('../../resources/api', () => ({
  getResources: () => Promise.resolve({ page: 0, size: 20, total: 0, items: [] }),
  getLabs: () => Promise.resolve([]),
  getResourceCategories: () => Promise.resolve([]),
}));

vi.mock('../../reservations/api', () => ({
  getMyReservations: () => Promise.resolve({ page: 0, size: 20, total: 0, items: [] }),
}));

async function fillAndSubmit(email: string, parola: string) {
  await userEvent.type(screen.getByLabelText(/E-mail instituțional/), email);
  await userEvent.type(screen.getByLabelText(/Parolă/), parola);
  await userEvent.click(screen.getByRole('button', { name: 'Intră în cont' }));
}

describe('LoginPage', () => {
  beforeEach(() => {
    sessionStorage.clear();
    const stored = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => stored.set(key, value),
    });
    clearSessionExpired();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('cere înlocuirea parolei temporare înainte de a porni sesiunea', async () => {
    const token = 'a'.repeat(43);
    vi.mocked(login).mockResolvedValue({
      passwordChangeRequired: true,
      passwordChangeToken: token,
    });
    vi.mocked(setPassword).mockResolvedValue(undefined);
    renderWithProviders(routes, '/login');

    await fillAndSubmit('invitat@student.usv.ro', 'parola-temporara');
    expect(await screen.findByRole('heading', { name: 'Creează o parolă nouă' })).toBeVisible();
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();

    await userEvent.type(screen.getByLabelText(/Parolă nouă/), 'parola-noua-104');
    await userEvent.type(screen.getByLabelText(/Confirmă parola/), 'parola-noua-104');
    await userEvent.click(screen.getByRole('button', { name: 'Salvează parola' }));

    expect(setPassword).toHaveBeenCalledWith({ token, parola: 'parola-noua-104' }, true);
    expect(
      await screen.findByText('Parola a fost schimbată. Autentifică-te cu parola nouă.'),
    ).toBeVisible();
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
  });

  it('confirmă solicitarea resetării fără a indica dacă există contul', async () => {
    vi.mocked(requestPasswordReset).mockResolvedValue(undefined);
    renderWithProviders(routes, '/login');

    await userEvent.click(screen.getByRole('link', { name: 'Ai uitat parola?' }));
    await userEvent.type(screen.getByLabelText(/E-mail instituțional/), 'cont@student.usv.ro');
    await userEvent.click(screen.getByRole('button', { name: 'Trimite linkul' }));

    expect(requestPasswordReset).toHaveBeenCalledWith({ email: 'cont@student.usv.ro' });
    expect(await screen.findByText(/Dacă există un cont activ/)).toBeVisible();
  });

  it('consumă codul SSO și revine la pagina cerută', async () => {
    sessionStorage.setItem('rrm.sso.target', '/reservations');
    vi.mocked(exchangeSsoCode).mockResolvedValue({ tokens: { accessToken: 'jwt-sso' } });

    renderWithProviders(routes, '/login?ssoCode=temporary-code');

    expect(await screen.findByRole('heading', { name: 'Rezervările mele' })).toBeVisible();
    expect(exchangeSsoCode).toHaveBeenCalledTimes(1);
    expect(exchangeSsoCode).toHaveBeenCalledWith({ code: 'temporary-code' });
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBe('jwt-sso');
  });

  it('cere 2FA local după SSO atunci când contul o impune', async () => {
    vi.mocked(exchangeSsoCode).mockResolvedValue({
      twoFactorRequired: true,
      challengeId: 'sso-2fa',
    });

    renderWithProviders(routes, '/login?ssoCode=temporary-code');

    expect(await screen.findByRole('heading', { name: 'Verificare în doi pași' })).toBeVisible();
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
  });

  it('nu trimite formularul fără e-mail și parolă', async () => {
    renderWithProviders(routes, '/login');

    await userEvent.click(screen.getByRole('button', { name: 'Intră în cont' }));

    expect(await screen.findByText('E-mailul este obligatoriu.')).toBeInTheDocument();
    expect(screen.getByText('Parola este obligatorie.')).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it('la succes păstrează tokenul, încarcă utilizatorul și deschide Catalogul', async () => {
    vi.mocked(login).mockResolvedValue({
      twoFactorRequired: false,
      tokens: { accessToken: 'jwt-nou', expiresIn: 28800 },
    });
    renderWithProviders(routes, '/login');

    await fillAndSubmit('andrei.popescu@student.usv.ro', 'parola123');

    expect(
      await screen.findByRole('heading', { name: 'Catalog resurse', level: 1 }),
    ).toBeInTheDocument();
    expect(login).toHaveBeenCalledWith({
      email: 'andrei.popescu@student.usv.ro',
      parola: 'parola123',
    });
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBe('jwt-nou');
    expect(getCurrentUser).toHaveBeenCalled();
    expect(screen.getByText('Andrei Popescu')).toBeInTheDocument();
  });

  it('la 401 afișează „E-mail sau parolă incorecte” și nu păstrează niciun token', async () => {
    vi.mocked(login).mockRejectedValue(
      httpError(401, { code: 'CREDENTIALE_INVALIDE', message: 'E-mail sau parolă incorecte.' }),
    );
    renderWithProviders(routes, '/login');

    await fillAndSubmit('andrei.popescu@student.usv.ro', 'gresita');

    expect(await screen.findByText(INVALID_CREDENTIALS_MESSAGE)).toBeInTheDocument();
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
    expect(screen.getByRole('heading', { name: 'Autentificare' })).toBeInTheDocument();
  });

  it('pentru un cont dezactivat afișează mesajul de la server', async () => {
    vi.mocked(login).mockRejectedValue(
      httpError(401, { code: 'CONT_DEZACTIVAT', message: 'Contul este dezactivat.' }),
    );
    renderWithProviders(routes, '/login');

    await fillAndSubmit('andrei.popescu@student.usv.ro', 'parola123');

    expect(await screen.findByText('Contul este dezactivat.')).toBeInTheDocument();
  });

  it('dacă se cere 2FA, afișează formularul fără să înceapă sesiunea', async () => {
    vi.mocked(login).mockResolvedValue({ twoFactorRequired: true, challengeId: 'ch_1' });
    renderWithProviders(routes, '/login');

    await fillAndSubmit('admin@usv.ro', 'parola123');

    expect(
      await screen.findByRole('heading', { name: 'Verificare în doi pași' }),
    ).toBeInTheDocument();
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
    expect(getCurrentUser).not.toHaveBeenCalled();
  });
  it('verifică al doilea factor și revine la ruta protejată cerută', async () => {
    sessionStorage.clear();
    vi.mocked(login).mockResolvedValue({ twoFactorRequired: true, challengeId: 'ch_1' });
    vi.mocked(verifyTwoFactor).mockResolvedValue({ accessToken: 'jwt-2fa' });
    renderWithProviders(routes, '/reservations');

    await fillAndSubmit('admin@usv.ro', 'parola123');
    await userEvent.type(await screen.findByLabelText('Cod de verificare'), '012345');
    await userEvent.click(screen.getByRole('button', { name: 'Verifică și continuă' }));

    expect(await screen.findByRole('heading', { name: 'Rezervările mele' })).toBeVisible();
    expect(verifyTwoFactor).toHaveBeenCalledWith({
      challengeId: 'ch_1',
      cod: '012345',
      tineMinteDispozitiv: false,
    });
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBe('jwt-2fa');
    expect(getCurrentUser).toHaveBeenCalled();
  });

  it('trimite codul pe e-mail și permite reluarea după un cod greșit', async () => {
    vi.mocked(login).mockResolvedValue({ twoFactorRequired: true, challengeId: 'ch_1' });
    vi.mocked(requestTwoFactorEmail).mockResolvedValue(undefined);
    vi.mocked(verifyTwoFactor)
      .mockRejectedValueOnce(httpError(401, { code: 'COD_2FA_INVALID', message: 'Cod incorect.' }))
      .mockRejectedValueOnce(
        httpError(401, { code: 'PROVOCARE_2FA_INVALIDA', message: 'Expirată.' }),
      );
    renderWithProviders(routes, '/login');

    await fillAndSubmit('admin@usv.ro', 'parola123');
    await userEvent.click(await screen.findByRole('button', { name: 'Trimite codul pe e-mail' }));
    expect(await screen.findByText('Codul a fost trimis la adresa contului.')).toBeVisible();
    expect(requestTwoFactorEmail).toHaveBeenCalledWith({ challengeId: 'ch_1' });
    await userEvent.type(screen.getByLabelText('Cod de verificare'), '012345');
    await userEvent.click(screen.getByRole('button', { name: 'Verifică și continuă' }));
    expect(await screen.findByText('Cod incorect.')).toBeVisible();

    await userEvent.click(screen.getByRole('button', { name: 'Verifică și continuă' }));
    expect(await screen.findByRole('heading', { name: 'Autentificare' })).toBeVisible();
    expect(screen.getByText(/Verificarea a expirat sau a fost blocată/)).toBeVisible();
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
  });

  it('păstrează tokenul dispozitivului și îl trimite la următoarea autentificare', async () => {
    vi.mocked(login)
      .mockResolvedValueOnce({ twoFactorRequired: true, challengeId: 'ch_1' })
      .mockResolvedValueOnce({ twoFactorRequired: false, tokens: { accessToken: 'jwt-nou' } });
    vi.mocked(verifyTwoFactor).mockResolvedValue({
      accessToken: 'jwt-2fa',
      deviceToken: 'dispozitiv',
    });
    const first = renderWithProviders(routes, '/login');

    await fillAndSubmit('admin@usv.ro', 'parola123');
    await userEvent.type(await screen.findByLabelText('Cod de verificare'), '012345');
    await userEvent.click(screen.getByRole('checkbox', { name: /Ține minte/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Verifică și continuă' }));
    await screen.findByRole('heading', { name: 'Catalog resurse' });
    expect(localStorage.getItem('rrm.deviceToken')).toBe('dispozitiv');
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();

    first.unmount();
    sessionStorage.clear();
    renderWithProviders(routes, '/login');
    await fillAndSubmit('admin@usv.ro', 'parola123');
    await screen.findByRole('heading', { name: 'Catalog resurse' });

    expect(login).toHaveBeenLastCalledWith({
      email: 'admin@usv.ro',
      parola: 'parola123',
      deviceToken: 'dispozitiv',
    });
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBe('jwt-nou');
  });

  it('după o sesiune expirată (401 la o cerere) explică de ce a ajuns la login', async () => {
    const expired = httpError(401, { code: 'SESIUNE_EXPIRATA', message: 'Sesiunea a expirat.' });
    await expect(
      apiClient.get('/resources', {
        adapter: (config) => {
          expired.config = config;
          return Promise.reject(expired);
        },
      }),
    ).rejects.toThrow();

    renderWithProviders(routes, '/login');

    expect(await screen.findByText(SESSION_EXPIRED_MESSAGE)).toBeInTheDocument();
  });

  it('fără mesaj de sesiune expirată la o vizită obișnuită a paginii', async () => {
    renderWithProviders(routes, '/login');

    expect(await screen.findByRole('heading', { name: 'Autentificare' })).toBeInTheDocument();
    expect(screen.queryByText(SESSION_EXPIRED_MESSAGE)).not.toBeInTheDocument();
  });

  it('dacă /auth/me eșuează după login, rămâne pe login cu eroarea și fără token', async () => {
    vi.mocked(login).mockResolvedValue({
      twoFactorRequired: false,
      tokens: { accessToken: 'jwt-nou', expiresIn: 28800 },
    });
    vi.mocked(getCurrentUser).mockRejectedValue(new Error('rețea'));
    renderWithProviders(routes, '/login');

    await fillAndSubmit('andrei.popescu@student.usv.ro', 'parola123');

    expect(
      await screen.findByText('Serverul nu răspunde. Verifică conexiunea și încearcă din nou.'),
    ).toBeInTheDocument();
    expect(sessionStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
    expect(screen.getByRole('heading', { name: 'Autentificare' })).toBeInTheDocument();
  });
});
