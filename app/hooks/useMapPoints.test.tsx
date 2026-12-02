import React from 'react';

import { delay, http, HttpResponse } from 'msw';
import { SWRConfig } from 'swr';

import { API_V1 } from '@/lib/fetcher';
import { MAP_RESPONSES, mapResponse } from '@/test/mocks/handlers';
import { server } from '@/test/mocks/server';
import { renderHook, waitFor } from '@/test/test-utils';

import { mapPointsUrl, useMapPoints } from './useMapPoints';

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

/** Raw query string (without `?`) of every `/map` request made during the test. */
function recordMapRequests(): string[] {
  const queries: string[] = [];
  server.events.on('request:start', ({ request }) => {
    const url = new URL(request.url);
    if (url.pathname.endsWith('/map')) queries.push(url.search.slice(1));
  });
  return queries;
}

describe('mapPointsUrl', () => {
  it('builds the v1 /map URL with the API technology value', () => {
    expect(mapPointsUrl('tv', false)).toBe(`${API_V1}/map?technology=TDT`);
    expect(mapPointsUrl('am-mw', false)).toBe(`${API_V1}/map?technology=AM-MW`);
  });

  it('asks for active placements only when activeOnly is set', () => {
    expect(mapPointsUrl('tv', true)).toBe(`${API_V1}/map?technology=TDT&status=active`);
    expect(mapPointsUrl('fm', true)).toBe(`${API_V1}/map?technology=FM&status=active`);
  });

  it('encodes + as %2B', () => {
    expect(mapPointsUrl('dab', false)).toBe(`${API_V1}/map?technology=DAB%2B`);
    expect(mapPointsUrl('dab', true)).toBe(`${API_V1}/map?technology=DAB%2B&status=active`);
  });
});

describe('useMapPoints', () => {
  afterEach(() => {
    server.events.removeAllListeners();
  });

  it('makes no request while disabled', async () => {
    const requests = recordMapRequests();
    const { result } = renderHook(() => useMapPoints('tv', true, false), { wrapper });

    // Give a request the chance to start.
    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(requests).toEqual([]);
    expect(result.current).toMatchObject({ data: undefined, isLoading: false, error: undefined });
  });

  it('is loading until the response arrives', async () => {
    let started = false;
    server.use(
      http.get(`${API_V1}/map`, async () => {
        started = true;
        await delay('infinite');
        return HttpResponse.json({});
      })
    );
    const { result } = renderHook(() => useMapPoints('tv', true, true), { wrapper });

    // Wait for the request inside this test, so it cannot leak into the next one.
    await waitFor(() => expect(started).toBe(true));
    expect(result.current).toMatchObject({ data: undefined, isLoading: true, error: undefined });
  });

  it('returns the active placements of the technology', async () => {
    const requests = recordMapRequests();
    const { result } = renderHook(() => useMapPoints('dab', true, true), { wrapper });

    await waitFor(() => expect(result.current.data).toEqual(mapResponse('DAB+', true).data));

    expect(result.current.data?.features.length).toBeLessThan(
      MAP_RESPONSES['DAB+'].data.features.length
    );
    expect(result.current.isLoading).toBe(false);
    expect(requests).toEqual(['technology=DAB%2B&status=active']);
  });

  it('returns the placements of every status when not active only', async () => {
    const requests = recordMapRequests();
    const { result } = renderHook(() => useMapPoints('dab', false, true), { wrapper });

    await waitFor(() => expect(result.current.data).toEqual(MAP_RESPONSES['DAB+'].data));

    expect(requests).toEqual(['technology=DAB%2B']);
  });

  it('caches both variants, so switching back costs no request', async () => {
    const requests = recordMapRequests();
    const { result, rerender } = renderHook(
      ({ activeOnly }) => useMapPoints('fm', activeOnly, true),
      { wrapper, initialProps: { activeOnly: true } }
    );
    await waitFor(() => expect(result.current.data).toEqual(mapResponse('FM', true).data));

    rerender({ activeOnly: false });
    await waitFor(() => expect(result.current.data).toEqual(MAP_RESPONSES.FM.data));

    rerender({ activeOnly: true });
    expect(result.current.data).toEqual(mapResponse('FM', true).data);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(requests).toEqual(['technology=FM&status=active', 'technology=FM']);
  });

  it('returns the error of a failed request', async () => {
    server.use(http.get(`${API_V1}/map`, () => HttpResponse.json({}, { status: 500 })));
    const { result } = renderHook(() => useMapPoints('fm', true, true), { wrapper });

    await waitFor(() => expect(result.current.error).toBeInstanceOf(Error));

    expect(result.current.error?.message).toBe('Request failed: 500');
    expect(result.current.data).toBeUndefined();
  });

  it('keeps the response cached while disabled and does not refetch when re-enabled', async () => {
    const requests = recordMapRequests();
    const { result, rerender } = renderHook(({ enabled }) => useMapPoints('fm', false, enabled), {
      wrapper,
      initialProps: { enabled: true }
    });
    await waitFor(() => expect(result.current.data).toBeDefined());

    rerender({ enabled: false });
    expect(result.current.data).toBeUndefined();

    rerender({ enabled: true });
    expect(result.current.data).toEqual(MAP_RESPONSES.FM.data);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(requests).toEqual(['technology=FM']);
  });
});
