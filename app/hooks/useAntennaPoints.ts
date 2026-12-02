import { useMemo } from 'react';

import type { Technology } from '@/lib/technologies';
import type { MapFeature, MapFeatureCollection } from '@/lib/types';

import { useMapPoints } from './useMapPoints';

export interface UseAntennaPointsResult {
  /** Placements of every checked technology that has loaded, deduped by id. */
  data: MapFeatureCollection;
  /** True while any checked technology is loading for the first time. */
  isLoading: boolean;
  /** First error among the checked technologies. */
  error: Error | undefined;
  /** Refetch the checked technologies that failed. */
  retry: () => void;
}

/**
 * Map points for the checked technologies: one `GET /map` request per technology, made
 * the first time it is checked. Unchecking only drops its features from the result; the
 * response stays cached, so checking it again costs no request. `activeOnly` picks the
 * active-only or the all-status response of each technology; both are cached.
 */
export function useAntennaPoints(
  technologies: readonly Technology[],
  activeOnly: boolean
): UseAntennaPointsResult {
  // One hook per technology, in display order. Called unconditionally (rules of hooks).
  const tv = useMapPoints('tv', activeOnly, technologies.includes('tv'));
  const dab = useMapPoints('dab', activeOnly, technologies.includes('dab'));
  const amMw = useMapPoints('am-mw', activeOnly, technologies.includes('am-mw'));
  const fm = useMapPoints('fm', activeOnly, technologies.includes('fm'));
  const results = [tv, dab, amMw, fm];

  // Disabled hooks return no data, so only checked technologies are merged. A placement
  // with several technologies comes back in each of their responses: keep it once.
  const data = useMemo<MapFeatureCollection>(() => {
    const byId = new Map<string, MapFeature>();
    for (const collection of [tv.data, dab.data, amMw.data, fm.data]) {
      for (const feature of collection?.features ?? []) {
        if (!byId.has(feature.properties.id)) byId.set(feature.properties.id, feature);
      }
    }
    return { type: 'FeatureCollection', features: [...byId.values()] };
  }, [tv.data, dab.data, amMw.data, fm.data]);

  function retry(): void {
    for (const result of results) {
      if (result.error) void result.mutate();
    }
  }

  return {
    data,
    isLoading: results.some((result) => result.isLoading),
    error: results.find((result) => result.error)?.error,
    retry
  };
}
