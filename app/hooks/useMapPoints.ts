import useSWR, { type KeyedMutator, type SWRConfiguration } from 'swr';

import { API_V1, fetcher } from '@/lib/fetcher';
import { type Technology, TECHNOLOGY_INFO } from '@/lib/technologies';
import type { MapFeatureCollection, MapResponse } from '@/lib/types';

/**
 * Antenna sites change rarely: fetch each technology once per page load. Re-checking a
 * technology reuses the cache and never refetches. Failures are not retried on their
 * own; the error card's Retry button is the only way to refetch.
 */
const SWR_OPTIONS: SWRConfiguration = {
  revalidateIfStale: false,
  revalidateOnFocus: false,
  revalidateOnReconnect: false,
  shouldRetryOnError: false
};

export interface UseMapPointsResult {
  data: MapFeatureCollection | undefined;
  isLoading: boolean;
  error: Error | undefined;
  mutate: KeyedMutator<MapResponse>;
}

/**
 * `GET /map` URL for one technology. `DAB+` is sent as `DAB%2B`. With `activeOnly` it
 * asks for active placements only; without it, for every status.
 */
export function mapPointsUrl(technology: Technology, activeOnly: boolean): string {
  const url = `${API_V1}/map?technology=${encodeURIComponent(TECHNOLOGY_INFO[technology].apiValue)}`;
  return activeOnly ? `${url}&status=active` : url;
}

/**
 * Located placements of one technology, as GeoJSON. Fetches only while `enabled`; when
 * disabled it returns no data, but the cached response is kept for later. The active-only
 * and all-status responses are cached separately, so toggling back costs no request.
 */
export function useMapPoints(
  technology: Technology,
  activeOnly: boolean,
  enabled: boolean
): UseMapPointsResult {
  const { data, isLoading, error, mutate } = useSWR<MapResponse, Error>(
    enabled ? mapPointsUrl(technology, activeOnly) : null,
    fetcher,
    SWR_OPTIONS
  );

  return { data: data?.data, isLoading, error, mutate };
}
