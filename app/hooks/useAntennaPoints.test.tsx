import React from 'react';

import { delay, http, HttpResponse } from 'msw';
import { SWRConfig } from 'swr';

import { API_V1 } from '@/lib/fetcher';
import type { Technology } from '@/lib/technologies';
import { MAP_RESPONSES } from '@/test/mocks/handlers';
import { server } from '@/test/mocks/server';
import { act, renderHook, waitFor } from '@/test/test-utils';

import { useAntennaPoints } from './useAntennaPoints';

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

function ids(technology: keyof typeof MAP_RESPONSES): string[] {
  return MAP_RESPONSES[technology].data.features.map((feature) => feature.properties.id);
}

function renderPoints(technologies: Technology[]) {
  return renderHook(
    (props: { technologies: Technology[] }) => useAntennaPoints(props.technologies),
    {
      wrapper,
      initialProps: { technologies }
    }
  );
}

/** Fail the requests of one technology; the others hit the default handler. */
function failTechnology(apiValue: string): void {
  server.use(
    http.get(`${API_V1}/map`, ({ request }) => {
      if (new URL(request.url).searchParams.get('technology') !== apiValue) return undefined;
      return HttpResponse.json({ status: 'error' }, { status: 500 });
    })
  );
}

describe('useAntennaPoints', () => {
  afterEach(() => {
    server.events.removeAllListeners();
  });

  it('merges the checked technologies and keeps multi-technology placements once', async () => {
    const { result } = renderPoints(['tv', 'fm']);

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    const resultIds = result.current.data.features.map((feature) => feature.properties.id);
    const expected = new Set([...ids('TDT'), ...ids('FM')]);
    // The mock data has a placement in both TDT and FM: the merge has one feature less.
    expect(expected.size).toBe(ids('TDT').length + ids('FM').length - 1);
    expect(resultIds).toHaveLength(expected.size);
    expect(new Set(resultIds)).toEqual(expected);
    expect(result.current.data.type).toBe('FeatureCollection');
  });

  it('requests only the checked technologies, once each', async () => {
    const requests = recordMapRequests();
    const { result } = renderPoints(['dab', 'am-mw']);

    await waitFor(() => expect(result.current.data.features).toHaveLength(8));

    expect(requests.sort()).toEqual(['AM-MW', 'DAB+']);
  });

  it('returns an empty collection and requests nothing when nothing is checked', async () => {
    const requests = recordMapRequests();
    const { result } = renderPoints([]);

    await new Promise((resolve) => setTimeout(resolve, 20));

    expect(result.current).toMatchObject({ isLoading: false, error: undefined });
    expect(result.current.data.features).toEqual([]);
    expect(requests).toEqual([]);
  });

  it('drops unchecked features without a request and restores them from cache', async () => {
    const requests = recordMapRequests();
    const { result, rerender } = renderPoints(['tv', 'dab']);
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    rerender({ technologies: ['dab'] });
    expect(result.current.data.features.map((feature) => feature.properties.id)).toEqual(
      ids('DAB+')
    );

    rerender({ technologies: ['tv', 'dab'] });
    expect(result.current.data.features).toHaveLength(ids('TDT').length + ids('DAB+').length);
    expect(result.current.isLoading).toBe(false);

    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(requests.sort()).toEqual(['DAB+', 'TDT']);
  });

  it('is loading while any checked technology is pending', async () => {
    let started = false;
    server.use(
      http.get(`${API_V1}/map`, async ({ request }) => {
        if (new URL(request.url).searchParams.get('technology') !== 'FM') return undefined;
        started = true;
        await delay('infinite');
        return HttpResponse.json({});
      })
    );
    const { result } = renderPoints(['tv', 'fm']);

    await waitFor(() => expect(result.current.data.features).toHaveLength(ids('TDT').length));
    await waitFor(() => expect(started).toBe(true));

    expect(result.current.isLoading).toBe(true);
  });

  it('reports a failure and retries only the failed technology', async () => {
    failTechnology('DAB+');
    const requests = recordMapRequests();
    const { result } = renderPoints(['tv', 'dab']);

    await waitFor(() => expect(result.current.error).toBeInstanceOf(Error));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    // The successful technology is still shown.
    expect(result.current.data.features).toHaveLength(ids('TDT').length);

    server.resetHandlers();
    act(() => result.current.retry());

    await waitFor(() => expect(result.current.error).toBeUndefined());
    await waitFor(() =>
      expect(result.current.data.features).toHaveLength(ids('TDT').length + ids('DAB+').length)
    );
    expect(requests.sort()).toEqual(['DAB+', 'DAB+', 'TDT']);
  });

  it('ignores the error of an unchecked technology', async () => {
    failTechnology('FM');
    const { result, rerender } = renderPoints(['fm']);
    await waitFor(() => expect(result.current.error).toBeInstanceOf(Error));

    rerender({ technologies: ['tv'] });

    expect(result.current.error).toBeUndefined();
  });
});
