import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { tokenStore } from '../src/api/client';
import { AuthProvider } from '../src/auth/AuthContext';

const user = { id: 'u1', name: 'Ana', email: 'ana@example.com' };

/** Answers requests by "METHOD /path" (without the query string); anything else is a 404. */
function stubApi(routes: Record<string, () => Response>) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit) => {
      const route = routes[`${init.method} ${url.split('?')[0]}`];
      return route ? route() : Response.json({ error: { message: 'Not found' } }, { status: 404 });
    }),
  );
}

const renderApp = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );

describe('App', () => {
  it('sends visitors to the login page, then shows the dashboard after login', async () => {
    stubApi({
      'POST /api/auth/login': () => Response.json({ token: 'abc', user }),
      'GET /api/summary/monthly': () =>
        Response.json({
          data: {
            month: '2026-02',
            income: 100,
            expenses: 40,
            balance: 60,
            byCategory: [
              { categoryId: 'c1', name: 'Groceries', type: 'expense', total: 40, count: 2 },
            ],
          },
        }),
      'GET /api/summary/trend': () =>
        Response.json({ data: [{ month: '2026-02', income: 100, expenses: 40 }] }),
    });
    const actor = userEvent.setup();
    renderApp('/transactions');

    await actor.type(screen.getByLabelText('Email'), 'ana@example.com');
    await actor.type(screen.getByLabelText('Password'), 'password123');
    await actor.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Groceries', {}, { timeout: 10_000 })).toBeInTheDocument();
    expect(screen.getByText('Ana')).toBeInTheDocument();
    expect(tokenStore.get()).toBe('abc');
  }, 15_000);

  it('returns to login when the stored token is rejected', async () => {
    tokenStore.set('expired');
    stubApi({
      'GET /api/auth/me': () =>
        Response.json({ error: { message: 'Authentication required' } }, { status: 401 }),
    });
    renderApp('/');
    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(tokenStore.get()).toBeNull();
  });
});
