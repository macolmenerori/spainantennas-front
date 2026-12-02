import {
  parseTechnologies,
  serializeTechnologies,
  TECHNOLOGIES,
  technologyFromApi
} from '@/lib/technologies';

describe('parseTechnologies', () => {
  it('returns every technology when the param is missing', () => {
    expect(parseTechnologies(null)).toEqual(['tv', 'dab', 'am-mw', 'fm']);
  });

  it('returns none when the param is empty', () => {
    expect(parseTechnologies('')).toEqual([]);
  });

  it('ignores unknown values', () => {
    expect(parseTechnologies('foo,tv')).toEqual(['tv']);
    expect(parseTechnologies('foo')).toEqual([]);
  });

  it('dedupes and returns display order', () => {
    expect(parseTechnologies('fm,tv,fm')).toEqual(['tv', 'fm']);
  });

  it('tolerates whitespace and upper case', () => {
    expect(parseTechnologies(' AM-MW , Dab')).toEqual(['dab', 'am-mw']);
  });

  it('returns a new array each time, never the shared constant', () => {
    expect(parseTechnologies(null)).not.toBe(TECHNOLOGIES);
  });
});

describe('serializeTechnologies', () => {
  it('returns null when every technology is selected', () => {
    expect(serializeTechnologies(['fm', 'am-mw', 'dab', 'tv'])).toBeNull();
  });

  it('returns an empty string when none is selected', () => {
    expect(serializeTechnologies([])).toBe('');
  });

  it('joins the selection in display order', () => {
    expect(serializeTechnologies(['fm', 'tv'])).toBe('tv,fm');
  });

  it('round-trips with parseTechnologies', () => {
    expect(parseTechnologies(serializeTechnologies(['am-mw', 'dab']))).toEqual(['dab', 'am-mw']);
  });
});

describe('technologyFromApi', () => {
  it('maps API values to URL slugs', () => {
    expect(technologyFromApi('TDT')).toBe('tv');
    expect(technologyFromApi('DAB+')).toBe('dab');
    expect(technologyFromApi('AM-MW')).toBe('am-mw');
    expect(technologyFromApi('FM')).toBe('fm');
  });

  it('has no slug for AM-LW', () => {
    expect(technologyFromApi('AM-LW')).toBeUndefined();
  });
});
