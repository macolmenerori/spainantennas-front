import useSWR, { type KeyedMutator, type SWRConfiguration } from 'swr';

import { API_V1, fetcher } from '@/lib/fetcher';
import type { Placement, PlacementListResponse } from '@/lib/types';

/** Most placements the API returns per page, and so per request. */
export const MAX_PLACEMENT_IDS = 100;

/** Same policy as the map points: fetched once per page load, no automatic retries. */
const SWR_OPTIONS: SWRConfiguration = {
  revalidateIfStale: false,
  revalidateOnFocus: false,
  revalidateOnReconnect: false,
  shouldRetryOnError: false
};

export interface UsePlacementsResult {
  data: Placement[] | undefined;
  isLoading: boolean;
  error: Error | undefined;
  mutate: KeyedMutator<PlacementListResponse>;
}

/**
 * `GET /placement` URL for a set of ids, sorted so the same set always hits the same
 * cache entry. `perPage` is sent because the deployment default may be lower.
 */
export function placementsUrl(ids: readonly string[]): string {
  const sorted = [...new Set(ids)].sort().slice(0, MAX_PLACEMENT_IDS);
  return `${API_V1}/placement?id=${sorted.join(',')}&perPage=${MAX_PLACEMENT_IDS}`;
}

/** Full placements (with transmitters) for the given ids. Fetches nothing for `null`. */
export function usePlacements(ids: readonly string[] | null): UsePlacementsResult {
  const { data, isLoading, error, mutate } = useSWR<PlacementListResponse, Error>(
    ids && ids.length > 0 ? placementsUrl(ids) : null,
    fetcher,
    SWR_OPTIONS
  );

  return { data: data?.results, isLoading, error, mutate };
}
