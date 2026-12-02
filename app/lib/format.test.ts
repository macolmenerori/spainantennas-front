import i18n from '@/i18n';

import {
  formatAltitude,
  formatCoordinates,
  formatFrequency,
  isUnknown,
  linkify,
  NO_VALUE,
  tvChannel
} from './format';

const t = i18n.getFixedT('en');
const tEs = i18n.getFixedT('es');

describe('tvChannel', () => {
  it('maps UHF frequencies to channel numbers', () => {
    expect(tvChannel(474000)).toBe(21);
    expect(tvChannel(522000)).toBe(27);
    expect(tvChannel(690000)).toBe(48);
  });
});

describe('formatFrequency', () => {
  it('shows TV as its channel, translated', () => {
    expect(formatFrequency('TDT', 522000, t, 'en')).toBe('Ch 27');
    expect(formatFrequency('TDT', 522000, tEs, 'es')).toBe('Canal 27');
  });

  it('shows FM in MHz with the language decimal separator', () => {
    expect(formatFrequency('FM', 107500, t, 'en')).toBe('107.5\u00A0MHz');
    expect(formatFrequency('FM', 97000, t, 'en')).toBe('97\u00A0MHz');
    expect(formatFrequency('FM', 107500, tEs, 'es')).toBe('107,5\u00A0MHz');
  });

  it('shows AM in kHz without grouping', () => {
    expect(formatFrequency('AM-MW', 756, t, 'en')).toBe('756\u00A0kHz');
    expect(formatFrequency('AM-MW', 1602, t, 'en')).toBe('1602\u00A0kHz');
  });

  it('shows DAB+ in MHz', () => {
    expect(formatFrequency('DAB+', 227360, t, 'en')).toBe('227.36\u00A0MHz');
  });

  it('shows a dash for a missing frequency', () => {
    expect(formatFrequency('DAB+', null, t, 'en')).toBe(NO_VALUE);
    expect(formatFrequency('TDT', null, t, 'en')).toBe(NO_VALUE);
  });
});

describe('formatCoordinates', () => {
  it('uses 5 decimals and a dot', () => {
    expect(formatCoordinates(40.416775, -3.70379)).toBe('40.41678, -3.70379');
    expect(formatCoordinates(43.18428, -2.47327)).toBe('43.18428, -2.47327');
  });
});

describe('formatAltitude', () => {
  it('formats whole meters for the language', () => {
    expect(formatAltitude(667, 'en')).toBe('667\u00A0m');
    expect(formatAltitude(3398, 'en')).toBe('3,398\u00A0m');
    expect(formatAltitude(3398, 'es')).toBe('3398\u00A0m');
    expect(formatAltitude(134.6, 'es')).toBe('135\u00A0m');
  });
});

describe('isUnknown', () => {
  it('matches the marker and its annotated variants', () => {
    expect(isUnknown('unknown')).toBe(true);
    expect(isUnknown('Unknown')).toBe(true);
    expect(isUnknown('unknown (not stated by source)')).toBe(true);
  });

  it('leaves real values alone', () => {
    expect(isUnknown('unidentified station')).toBe(false);
    expect(isUnknown('Unknownia FM')).toBe(false);
    expect(isUnknown('Cellnex')).toBe(false);
  });
});

describe('linkify', () => {
  it('returns plain text as one segment', () => {
    expect(linkify('BOE RD 765/1993; rne.es')).toEqual([
      { type: 'text', text: 'BOE RD 765/1993; rne.es', start: 0 }
    ]);
  });

  it('splits out http and https URLs', () => {
    expect(
      linkify('See https://www.worlddab.org/countries/spain (fetched) or http://a.es')
    ).toEqual([
      { type: 'text', text: 'See ', start: 0 },
      { type: 'link', text: 'https://www.worlddab.org/countries/spain', start: 4 },
      { type: 'text', text: ' (fetched) or ', start: 44 },
      { type: 'link', text: 'http://a.es', start: 58 }
    ]);
  });

  it('keeps trailing punctuation out of the URL', () => {
    expect(linkify('list (https://digital.gob.es/x.xlsx), then; https://b.es.')).toEqual([
      { type: 'text', text: 'list (', start: 0 },
      { type: 'link', text: 'https://digital.gob.es/x.xlsx', start: 6 },
      { type: 'text', text: '), then; ', start: 35 },
      { type: 'link', text: 'https://b.es', start: 44 },
      { type: 'text', text: '.', start: 56 }
    ]);
  });
});
