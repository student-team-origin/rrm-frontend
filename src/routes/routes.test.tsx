import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test/renderWithProviders';
import { routes } from './routes';

// Pagina de catalog cere date de la API; aici contează doar rutarea.
vi.mock('../features/resources/api', () => ({
  getResources: () => Promise.resolve({ page: 0, size: 20, total: 0, items: [] }),
  getLabs: () => Promise.resolve([]),
  getResourceCategories: () => Promise.resolve([]),
}));

vi.mock('../features/reservations/api', () => ({
  getMyReservations: () => Promise.resolve({ page: 0, size: 20, total: 0, items: [] }),
  getGrants: () => Promise.resolve([]),
}));

describe('routes', () => {
  it('afișează Catalog resurse în layout-ul cu meniu', async () => {
    renderWithProviders(routes, '/resources');

    expect(
      await screen.findByRole('heading', { name: 'Catalog resurse', level: 1 }),
    ).toBeInTheDocument();

    // În jsdom ecranul e considerat mic, deci meniul lateral se deschide din buton.
    await userEvent.click(screen.getByRole('button', { name: 'Deschide meniul' }));
    expect(await screen.findByRole('link', { name: 'Catalog resurse' })).toBeInTheDocument();
  });

  it('redirecționează „/” la Dashboard', async () => {
    renderWithProviders(routes, '/');

    expect(
      await screen.findByRole('heading', { name: 'Bună, Andrei Popescu', level: 1 }),
    ).toBeInTheDocument();
  });

  it('afișează pagina de eroare pentru o adresă inexistentă', async () => {
    renderWithProviders(routes, '/nu-exista');

    expect(await screen.findByRole('heading', { name: 'Pagina nu există' })).toBeInTheDocument();
  });
});
