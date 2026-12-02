import { useCallback, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router';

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
      const params = new URLSearchParams(search);
      params.delete(PARAM);
      const parts = params.size > 0 ? [params.toString()] : [];
      const value = serializeTechnologies(next);
      // Appended by hand: URLSearchParams would encode the commas (`tv%2Cfm`). The slugs
      // only use URL-safe characters, so `?tech=tv,fm` stays readable.
      if (value !== null) parts.push(`${PARAM}=${value}`);
      navigate({ search: parts.length > 0 ? `?${parts.join('&')}` : '', hash }, { replace: true });
    },
    [search, hash, navigate]
  );

  return [technologies, setTechnologies];
}
