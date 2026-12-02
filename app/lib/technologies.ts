import type { Theme } from '@mui/material/styles';

import type { TransmitterTechnology } from '@/lib/types';

/**
 * Transmitter technologies the map can show, in display order. These are URL slugs
 * (`?tech=`). AM-LW is left out on purpose: the backend accepts it but has no data.
 */
export const TECHNOLOGIES = ['tv', 'dab', 'am-mw', 'fm'] as const;

export type Technology = (typeof TECHNOLOGIES)[number];

interface TechnologyInfo {
  /** Value of the backend `technology` query param. */
  apiValue: Exclude<TransmitterTechnology, 'AM-LW'>;
  labelKey: 'filter.tv' | 'filter.dab' | 'filter.amMw' | 'filter.fm';
  /** Key of the marker / dot color in `theme.sa.antenna`. AM-MW and FM share radio. */
  color: keyof Theme['sa']['antenna'];
}

export const TECHNOLOGY_INFO: Record<Technology, TechnologyInfo> = {
  tv: { apiValue: 'TDT', labelKey: 'filter.tv', color: 'tv' },
  dab: { apiValue: 'DAB+', labelKey: 'filter.dab', color: 'dab' },
  'am-mw': { apiValue: 'AM-MW', labelKey: 'filter.amMw', color: 'radio' },
  fm: { apiValue: 'FM', labelKey: 'filter.fm', color: 'radio' }
};

/**
 * Read the `tech` URL param. A missing param means every technology; an empty one means
 * none. Unknown values are ignored, and the result is deduped in display order.
 */
export function parseTechnologies(param: string | null): Technology[] {
  if (param === null) return [...TECHNOLOGIES];
  const values = new Set(param.split(',').map((value) => value.trim().toLowerCase()));
  return TECHNOLOGIES.filter((tech) => values.has(tech));
}

/**
 * Build the `tech` URL param for a selection, in display order. Returns `null` when every
 * technology is selected, meaning the param should be removed.
 */
export function serializeTechnologies(selected: readonly Technology[]): string | null {
  const ordered = TECHNOLOGIES.filter((tech) => selected.includes(tech));
  return ordered.length === TECHNOLOGIES.length ? null : ordered.join(',');
}

/** The map technology of an API technology value. `AM-LW` has none. */
export function technologyFromApi(value: TransmitterTechnology): Technology | undefined {
  return TECHNOLOGIES.find((tech) => TECHNOLOGY_INFO[tech].apiValue === value);
}
