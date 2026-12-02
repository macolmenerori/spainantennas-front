import { TECHNOLOGIES, type Technology, technologyFromApi } from '@/lib/technologies';
import type { Placement, PlacementStatus, Transmitter } from '@/lib/types';

// Most useful first: what is on air, then what may be, then what is off.
const STATUS_ORDER: Record<PlacementStatus, number> = { active: 0, unknown: 1, inactive: 2 };

/** Placements by status (active, unknown, inactive). Ties keep their order. */
export function sortPlacements(placements: readonly Placement[]): Placement[] {
  return [...placements].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]);
}

/** A transmitter of a checked technology, with that technology's slug. */
export interface TransmitterRow {
  technology: Technology;
  transmitter: Transmitter;
}

/**
 * Transmitters of the checked technologies, sorted by technology (display order), then
 * frequency (missing last), then station name.
 */
export function transmitterRows(
  transmitters: readonly Transmitter[],
  technologies: readonly Technology[]
): TransmitterRow[] {
  const rows: TransmitterRow[] = [];
  for (const transmitter of transmitters) {
    const technology = technologyFromApi(transmitter.technology);
    if (technology && technologies.includes(technology)) rows.push({ technology, transmitter });
  }

  return rows.sort(
    (a, b) =>
      TECHNOLOGIES.indexOf(a.technology) - TECHNOLOGIES.indexOf(b.technology) ||
      (a.transmitter.frequencykHz ?? Infinity) - (b.transmitter.frequencykHz ?? Infinity) ||
      a.transmitter.stationName.localeCompare(b.transmitter.stationName)
  );
}
