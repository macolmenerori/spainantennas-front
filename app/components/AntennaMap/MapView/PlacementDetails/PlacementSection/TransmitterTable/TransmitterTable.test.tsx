import { transmitterRows } from '@/lib/placements';
import type { Transmitter } from '@/lib/types';
import { render, screen, within } from '@/test/test-utils';

import { TransmitterTable } from './TransmitterTable';

function transmitter(
  technology: Transmitter['technology'],
  frequencykHz: number | null,
  stationName: string,
  broadcaster: string
): Transmitter {
  return {
    _id: `${technology}-${frequencykHz}-${stationName}`,
    type: technology === 'TDT' ? 'TV' : 'radio',
    technology,
    frequencykHz,
    stationName,
    broadcaster,
    powerKw: null,
    source: ''
  };
}

const TRANSMITTERS = [
  transmitter('FM', 88300, 'unknown', 'unknown (not stated by source)'),
  transmitter('TDT', 522000, 'Boing', 'Mediaset España'),
  transmitter('DAB+', null, 'RNE DAB+', 'RNE (RTVE)'),
  transmitter('AM-MW', 585, 'Radio Nacional', 'RTVE')
];

function renderTable(): void {
  render(<TransmitterTable rows={transmitterRows(TRANSMITTERS, ['tv', 'dab', 'am-mw', 'fm'])} />);
}

/** Text of each body row, cell by cell. */
function bodyRows(): string[][] {
  const [, ...rows] = screen.getAllByRole('row');
  return rows.map((row) =>
    within(row)
      .getAllByRole('cell')
      .map((cell) => cell.textContent ?? '')
  );
}

describe('TransmitterTable', () => {
  it('names the table and its columns with full words', () => {
    renderTable();

    expect(screen.getByRole('table', { name: 'Transmitters' })).toBeInTheDocument();
    expect(
      screen.getAllByRole('columnheader').map((header) => header.getAttribute('aria-label'))
    ).toEqual(['Technology', 'Frequency', 'Station', 'Broadcaster']);
    expect(screen.getAllByRole('columnheader').map((header) => header.textContent)).toEqual([
      'Tech',
      'Freq',
      'Station',
      'Broadcaster'
    ]);
  });

  it('lists one row per transmitter with formatted frequencies', () => {
    renderTable();

    expect(bodyRows()).toEqual([
      ['TV', 'Ch 27', 'Boing', 'Mediaset España'],
      ['DAB+', '—', 'RNE DAB+', 'RNE (RTVE)'],
      ['AM-MW', '585\u00A0kHz', 'Radio Nacional', 'RTVE'],
      ['FM', '88.3\u00A0MHz', 'Unknown', 'Unknown']
    ]);
  });

  it('shows unknown names as a muted, translated label', () => {
    renderTable();

    const [unknownStation] = screen.getAllByText('Unknown');
    expect(unknownStation.tagName).toBe('SPAN');
    expect(screen.queryByText(/not stated by source/)).not.toBeInTheDocument();
  });
});
