import React from 'react';

import { delay, http, HttpResponse } from 'msw';
import { SWRConfig } from 'swr';

import { API_V1 } from '@/lib/fetcher';
import { MAP_RESPONSES } from '@/test/mocks/handlers';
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

/** Technology params of every `/map` request made during the test. */
function recordMapRequests(): (string | null)[] {
  const params: (string | null)[] = [];
  server.events.on('request:start', ({ request }) => {
    const url = new URL(request.url);
    if (url.pathname.endsWith('/map')) params.push(url.searchParams.get('technology'));
  });
  return params;
}

describe('mapPointsUrl', () => {
  it('builds the v1 /map URL with the API technology value', () => {
    expect(mapPointsUrl('tv')).toBe(`${API_V1}/map?technology=TDT`);
    expect(mapPointsUrl('am-mw')).toBe(`${API_V1}/map?technology=AM-MW`);
  });

  it('encodes + as %2B', () => {
    expect(mapPointsUrl('dab')).toBe(`${API_V1}/map?technology=DAB%2B`);
  });
});

describe('useMapPoints', () => {
  afterEach(() => {
    server.events.removeAllListeners();
  });

  it('makes no request while disabled', async () => {
    const requests = recordMapRequests();
    const { result } = renderHook(() => useMapPoints('tv', false), { wrapper });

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
    const { result } = renderHook(() => useMapPoints('tv', true), { wrapper });

    // Wait for the request inside this test, so it cannot leak into the next one.
    await waitFor(() => expect(started).toBe(true));
    expect(result.current).toMatchObject({ data: undefined, isLoading: true, error: undefined });
  });

  it('returns the FeatureCollection of the technology', async () => {
    const requests = recordMapRequests();
    const { result } = renderHook(() => useMapPoints('dab', true), { wrapper });

    await waitFor(() => expect(result.current.data).toEqual(MAP_RESPONSES['DAB+'].data));

    expect(result.current.isLoading).toBe(false);
    expect(requests).toEqual(['DAB+']);
  });

  it('returns the error of a failed request', async () => {
    server.use(http.get(`${API_V1}/map`, () => HttpResponse.json({}, { status: 500 })));
    const { result } = renderHook(() => useMapPoints('fm', true), { wrapper });

    await waitFor(() => expect(result.current.error).toBeInstanceOf(Error));

    expect(result.current.error?.message).toBe('Request failed: 500');
    expect(result.current.data).toBeUndefined();
  });

  it('keeps the response cached while disabled and does not refetch when re-enabled', async () => {
    const requests = recordMapRequests();
    const { result, rerender } = renderHook(({ enabled }) => useMapPoints('fm', enabled), {
      wrapper,
      initialProps: { enabled: true }
    });
    await waitFor(() => expect(result.current.data).toBeDefined());

    rerender({ enabled: false });
    expect(result.current.data).toBeUndefined();

    rerender({ enabled: true });
    expect(result.current.data).toEqual(MAP_RESPONSES.FM.data);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(requests).toEqual(['FM']);
  });
});
