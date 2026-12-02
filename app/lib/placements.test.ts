import type { Placement, Transmitter } from '@/lib/types';

import { sortPlacements, transmitterRows } from './placements';

function placement(id: string, status: Placement['status']): Placement {
  return {
    _id: id,
    status,
    siteOperator: 'unknown',
    location: { lat: 40, lon: -3, altM: 600 },
    postcode: null,
    transmitters: [],
    lastUpdate: '2026-11-03T20:19:21.000Z',
    source: ''
  };
}

function transmitter(
  technology: Transmitter['technology'],
  frequencykHz: number | null,
  stationName: string
): Transmitter {
  return {
    _id: `${technology}-${frequencykHz}-${stationName}`,
    type: technology === 'TDT' ? 'TV' : 'radio',
    technology,
    frequencykHz,
    stationName,
    broadcaster: 'RTVE',
    powerKw: null,
    source: ''
  };
}

describe('sortPlacements', () => {
  it('puts active first, then unknown, then inactive, keeping ties in order', () => {
    const sorted = sortPlacements([
      placement('a', 'inactive'),
      placement('b', 'unknown'),
      placement('c', 'active'),
      placement('d', 'unknown'),
      placement('e', 'active')
    ]);

    expect(sorted.map((p) => p._id)).toEqual(['c', 'e', 'b', 'd', 'a']);
  });
});

describe('transmitterRows', () => {
  const transmitters = [
    transmitter('FM', 97000, 'Radio 3'),
    transmitter('TDT', 586000, 'Squirrel'),
    transmitter('DAB+', null, 'RNE DAB+'),
    transmitter('TDT', 522000, 'Energy'),
    transmitter('TDT', 522000, 'Boing'),
    transmitter('AM-LW', 198, 'Long wave'),
    transmitter('FM', 88300, 'Radio Clásica')
  ];

  it('sorts by technology, then frequency, then station name', () => {
    const rows = transmitterRows(transmitters, ['tv', 'dab', 'am-mw', 'fm']);

    expect(rows.map((row) => row.transmitter.stationName)).toEqual([
      'Boing',
      'Energy',
      'Squirrel',
      'RNE DAB+',
      'Radio Clásica',
      'Radio 3'
    ]);
    expect(rows.map((row) => row.technology)).toEqual(['tv', 'tv', 'tv', 'dab', 'fm', 'fm']);
  });

  it('keeps only the checked technologies and never AM-LW', () => {
    const rows = transmitterRows(transmitters, ['fm']);

    expect(rows.map((row) => row.transmitter.stationName)).toEqual(['Radio Clásica', 'Radio 3']);
  });

  it('puts missing frequencies last', () => {
    const rows = transmitterRows(
      [transmitter('DAB+', null, 'A'), transmitter('DAB+', 227360, 'B')],
      ['dab']
    );

    expect(rows.map((row) => row.transmitter.stationName)).toEqual(['B', 'A']);
  });
});
