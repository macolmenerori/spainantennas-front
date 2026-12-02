import { useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { replaceSearchParam } from '@/lib/searchParams';
import { parseTechnologies, serializeTechnologies, type Technology } from '@/lib/technologies';

const PARAM = 'tech';

/**
 * Checked technologies of the map filter, kept in the `?tech=` URL param so the view can
 * be shared and survives reloads. The returned array keeps its identity while the param
 * is unchanged. Updates replace the history entry, so toggling never floods Back.
 */
export function useTechnologyFilter(): [Technology[], (next: readonly Technology[]) => void] {
  const { search, hash } = useLocation();
  const navigate = useNavigate();
  const raw = new URLSearchParams(search).get(PARAM);

  const technologies = useMemo(() => parseTechnologies(raw), [raw]);

  const setTechnologies = useCallback(
    (next: readonly Technology[]) => {
      // Written raw: the slugs only use URL-safe characters, so `?tech=tv,fm` keeps its
      // literal commas.
      const nextSearch = replaceSearchParam(search, PARAM, serializeTechnologies(next));
      navigate({ search: nextSearch, hash }, { replace: true });
    },
    [search, hash, navigate]
  );

  return [technologies, setTechnologies];
}
