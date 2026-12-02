import { http, HttpResponse } from 'msw';

import { server } from '@/test/mocks/server';

import { API_V1, fetcher } from './fetcher';

const URL = `${API_V1}/test`;

describe('API_V1', () => {
  it('appends the version prefix to the configured host', () => {
    expect(API_V1).toBe(`${import.meta.env.VITE_API_BASE_URL}/api/v1`);
  });
});

describe('fetcher', () => {
  it('returns the parsed JSON body', async () => {
    server.use(http.get(URL, () => HttpResponse.json({ ok: true })));

    await expect(fetcher<{ ok: boolean }>(URL)).resolves.toEqual({ ok: true });
  });

  it('throws with the status on non-OK responses', async () => {
    server.use(http.get(URL, () => HttpResponse.json({ status: 'error' }, { status: 503 })));

    await expect(fetcher(URL)).rejects.toThrow('Request failed: 503');
  });
});
