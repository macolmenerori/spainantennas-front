import React from 'react';
import { MemoryRouter, useLocation, useNavigationType } from 'react-router';

import { act, renderHook, type RenderHookResult } from '@testing-library/react';

import { useTechnologyFilter } from '@/hooks/useTechnologyFilter';

interface Probe {
  filter: ReturnType<typeof useTechnologyFilter>;
  location: ReturnType<typeof useLocation>;
  navigationType: ReturnType<typeof useNavigationType>;
}

function renderFilter(initialEntry = '/'): RenderHookResult<Probe, unknown> {
  function Wrapper({ children }: { children: React.ReactNode }): React.JSX.Element {
    return <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>;
  }

  return renderHook(
    () => ({
      filter: useTechnologyFilter(),
      location: useLocation(),
      navigationType: useNavigationType()
    }),
    { wrapper: Wrapper }
  );
}

describe('useTechnologyFilter', () => {
  it('checks every technology when the param is missing', () => {
    const { result } = renderFilter('/');

    expect(result.current.filter[0]).toEqual(['tv', 'dab', 'am-mw', 'fm']);
  });

  it('reads the selection from the URL', () => {
    const { result } = renderFilter('/?tech=fm,tv');

    expect(result.current.filter[0]).toEqual(['tv', 'fm']);
  });

  it('writes the selection to the URL, replacing the history entry', () => {
    const { result } = renderFilter('/');

    act(() => result.current.filter[1](['fm', 'dab']));

    expect(result.current.location.search).toBe('?tech=dab,fm');
    expect(result.current.filter[0]).toEqual(['dab', 'fm']);
    expect(result.current.navigationType).toBe('REPLACE');
  });

  it('removes the param when every technology is checked', () => {
    const { result } = renderFilter('/?tech=tv');

    act(() => result.current.filter[1](['tv', 'dab', 'am-mw', 'fm']));

    expect(result.current.location.search).toBe('');
  });

  it('keeps an empty param when nothing is checked', () => {
    const { result } = renderFilter('/');

    act(() => result.current.filter[1]([]));

    expect(result.current.location.search).toBe('?tech=');
    expect(result.current.filter[0]).toEqual([]);
  });

  it('keeps other params', () => {
    const { result } = renderFilter('/?foo=bar');

    act(() => result.current.filter[1](['tv']));
    expect(result.current.location.search).toBe('?foo=bar&tech=tv');

    act(() => result.current.filter[1](['tv', 'dab', 'am-mw', 'fm']));
    expect(result.current.location.search).toBe('?foo=bar');
  });

  it('keeps the path and hash', () => {
    const { result } = renderFilter('/somewhere?tech=tv#top');

    act(() => result.current.filter[1](['fm']));

    expect(result.current.location.pathname).toBe('/somewhere');
    expect(result.current.location.hash).toBe('#top');
  });

  it('keeps the array identity while the param is unchanged', () => {
    const { result, rerender } = renderFilter('/?tech=tv');
    const first = result.current.filter[0];

    rerender();

    expect(result.current.filter[0]).toBe(first);
  });
});
