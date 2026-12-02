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

/** `GET /map` URL for one technology. `DAB+` is sent as `DAB%2B`. */
export function mapPointsUrl(technology: Technology): string {
  return `${API_V1}/map?technology=${encodeURIComponent(TECHNOLOGY_INFO[technology].apiValue)}`;
}

/**
 * Located placements of one technology, as GeoJSON. Fetches only while `enabled`; when
 * disabled it returns no data, but the cached response is kept for later.
 */
export function useMapPoints(technology: Technology, enabled: boolean): UseMapPointsResult {
  const { data, isLoading, error, mutate } = useSWR<MapResponse, Error>(
    enabled ? mapPointsUrl(technology) : null,
    fetcher,
    SWR_OPTIONS
  );

  return { data: data?.data, isLoading, error, mutate };
}
