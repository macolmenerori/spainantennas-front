import React from 'react';
import { MemoryRouter, useLocation, useNavigationType } from 'react-router';

import { act, renderHook, type RenderHookResult } from '@testing-library/react';

import { useActiveOnlyFilter } from '@/hooks/useActiveOnlyFilter';
import { useTechnologyFilter } from '@/hooks/useTechnologyFilter';

interface Probe {
  filter: ReturnType<typeof useActiveOnlyFilter>;
  technologies: ReturnType<typeof useTechnologyFilter>;
  location: ReturnType<typeof useLocation>;
  navigationType: ReturnType<typeof useNavigationType>;
}

function renderFilter(initialEntry = '/'): RenderHookResult<Probe, unknown> {
  function Wrapper({ children }: { children: React.ReactNode }): React.JSX.Element {
    return <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>;
  }

  return renderHook(
    () => ({
      filter: useActiveOnlyFilter(),
      technologies: useTechnologyFilter(),
      location: useLocation(),
      navigationType: useNavigationType()
    }),
    { wrapper: Wrapper }
  );
}

describe('useActiveOnlyFilter', () => {
  it('is on when the param is missing', () => {
    const { result } = renderFilter('/');

    expect(result.current.filter[0]).toBe(true);
  });

  it('is off with ?status=all', () => {
    const { result } = renderFilter('/?status=all');

    expect(result.current.filter[0]).toBe(false);
  });

  it('ignores any other value', () => {
    expect(renderFilter('/?status=inactive').result.current.filter[0]).toBe(true);
    expect(renderFilter('/?status=').result.current.filter[0]).toBe(true);
  });

  it('writes ?status=all when turned off, replacing the history entry', () => {
    const { result } = renderFilter('/');

    act(() => result.current.filter[1](false));

    expect(result.current.location.search).toBe('?status=all');
    expect(result.current.filter[0]).toBe(false);
    expect(result.current.navigationType).toBe('REPLACE');
  });

  it('removes the param when turned on', () => {
    const { result } = renderFilter('/?status=all');

    act(() => result.current.filter[1](true));

    expect(result.current.location.search).toBe('');
    expect(result.current.filter[0]).toBe(true);
  });

  it('keeps the technologies, with literal commas, and their position', () => {
    const { result } = renderFilter('/?tech=tv,fm');

    act(() => result.current.filter[1](false));
    expect(result.current.location.search).toBe('?tech=tv,fm&status=all');

    act(() => result.current.technologies[1](['dab']));
    expect(result.current.location.search).toBe('?tech=dab&status=all');

    act(() => result.current.filter[1](true));
    expect(result.current.location.search).toBe('?tech=dab');
  });

  it('keeps the path and hash', () => {
    const { result } = renderFilter('/somewhere#top');

    act(() => result.current.filter[1](false));

    expect(result.current.location.pathname).toBe('/somewhere');
    expect(result.current.location.hash).toBe('#top');
  });
});
