import React from 'react';

import { http, HttpResponse } from 'msw';
import { SWRConfig } from 'swr';

import { API_V1 } from '@/lib/fetcher';
import { PLACEMENTS } from '@/test/mocks/handlers';
import { server } from '@/test/mocks/server';
import { renderHook, waitFor } from '@/test/test-utils';

import { placementsUrl, usePlacements } from './usePlacements';

/** Isolated SWR cache per test, mirroring the SWRConfig in test-utils. */
function wrapper({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <SWRConfig
      value={{ provider: () => new Map(), dedupingInterval: 0, shouldRetryOnError: false }}
    >
      {children}
    </SWRConfig>
  );
}

/** URLs of every `/placement` request made during the test. */
function recordPlacementRequests(): string[] {
  const urls: string[] = [];
  server.events.on('request:start', ({ request }) => {
    if (new URL(request.url).pathname.endsWith('/placement')) urls.push(request.url);
  });
  return urls;
}

describe('placementsUrl', () => {
  it('sorts and dedupes the ids and asks for a full page', () => {
    expect(placementsUrl(['b2', 'a1', 'b2'])).toBe(`${API_V1}/placement?id=a1,b2&perPage=100`);
  });

  it('sends at most 100 ids', () => {
    const ids = Array.from({ length: 120 }, (_, i) => `id${String(i).padStart(3, '0')}`);
    const query = new URL(placementsUrl(ids)).searchParams.get('id');

    expect(query?.split(',')).toHaveLength(100);
  });
});

describe('usePlacements', () => {
  afterEach(() => {
    server.events.removeAllListeners();
  });

  it('makes no request without ids', async () => {
    const requests = recordPlacementRequests();
    const { result } = renderHook(() => usePlacements(null), { wrapper });

    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(requests).toEqual([]);
    expect(result.current).toMatchObject({ data: undefined, isLoading: false, error: undefined });
  });

  it('returns the placements of the ids', async () => {
    const ids = ['6b001e175806f432de618e90', '6b001c07d9ad5217ff19d0d3'];
    const { result } = renderHook(() => usePlacements(ids), { wrapper });

    await waitFor(() => expect(result.current.data).toHaveLength(2));

    expect(result.current.data?.map((p) => p._id)).toEqual([
      '6b001c07d9ad5217ff19d0d3',
      '6b001e175806f432de618e90'
    ]);
    expect(result.current.data?.[0]).toEqual(
      PLACEMENTS.results.find((p) => p._id === '6b001c07d9ad5217ff19d0d3')
    );
  });

  it('reuses the cache for the same set of ids in another order', async () => {
    const requests = recordPlacementRequests();
    const { result, rerender } = renderHook(({ ids }) => usePlacements(ids), {
      wrapper,
      initialProps: { ids: ['6b001e175806f432de618e90', '6b001c07d9ad5217ff19d0d3'] }
    });
    await waitFor(() => expect(result.current.data).toBeDefined());

    rerender({ ids: ['6b001c07d9ad5217ff19d0d3', '6b001e175806f432de618e90'] });
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(result.current.data).toHaveLength(2);
    expect(requests).toHaveLength(1);
  });

  it('returns the error of a failed request', async () => {
    server.use(http.get(`${API_V1}/placement`, () => HttpResponse.json({}, { status: 429 })));
    const { result } = renderHook(() => usePlacements(['6b001c07d9ad5217ff19d0d3']), {
      wrapper
    });

    await waitFor(() => expect(result.current.error).toBeInstanceOf(Error));

    expect(result.current.error?.message).toBe('Request failed: 429');
  });
});
