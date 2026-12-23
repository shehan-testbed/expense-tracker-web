import { describe, expect, it, vi } from 'vitest';
import { request, setUnauthorizedHandler, toQuery, tokenStore } from '../src/api/client';

const stubFetch = (response: Response) => {
  const fetchMock = vi.fn().mockResolvedValue(response);
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

describe('API client', () => {
  it('sends the token and a JSON body', async () => {
    tokenStore.set('abc');
    const fetchMock = stubFetch(Response.json({ ok: true }));
    await expect(request('POST', '/things', { a: 1 })).resolves.toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith('/api/things', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer abc' },
      body: '{"a":1}',
    });
  });

  it('turns validation errors into a readable message', async () => {
    const error = { message: 'Validation failed', details: [{ field: 'amount', message: 'too small' }] };
    stubFetch(Response.json({ error }, { status: 400 }));
    await expect(request('GET', '/things')).rejects.toThrow('amount: too small');
  });

  it('survives error pages that are not JSON', async () => {
    stubFetch(new Response('<html>Bad gateway</html>', { status: 502 }));
    await expect(request('GET', '/things')).rejects.toMatchObject({ status: 502 });
  });

  it('reports a rejected token', async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    tokenStore.set('expired');
    stubFetch(Response.json({ error: { message: 'Authentication required' } }, { status: 401 }));
    await expect(request('GET', '/things')).rejects.toThrow('Authentication required');
    expect(handler).toHaveBeenCalledOnce();
  });

  it('omits empty query parameters', () => {
    expect(toQuery({ month: '2026-02', type: '', page: 1, categoryId: undefined })).toBe(
      'month=2026-02&page=1',
    );
  });
});
