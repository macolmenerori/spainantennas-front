import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { replaceSearchParam } from '@/lib/searchParams';

const PARAM = 'status';
/** The only value that turns the filter off. Anything else, or no param, is active only. */
const ALL = 'all';

/**
 * "Active only" toggle of the map filter, kept in the URL like the technologies. It is on
 * by default and the param is then removed; turning it off writes `?status=all`. Updates
 * replace the history entry, so toggling never floods Back.
 */
export function useActiveOnlyFilter(): [boolean, (next: boolean) => void] {
  const { search, hash } = useLocation();
  const navigate = useNavigate();
  const activeOnly = new URLSearchParams(search).get(PARAM) !== ALL;

  const setActiveOnly = useCallback(
    (next: boolean) => {
      const nextSearch = replaceSearchParam(search, PARAM, next ? null : ALL);
      navigate({ search: nextSearch, hash }, { replace: true });
    },
    [search, hash, navigate]
  );

  return [activeOnly, setActiveOnly];
}
