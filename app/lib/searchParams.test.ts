import { replaceSearchParam } from '@/lib/searchParams';

describe('replaceSearchParam', () => {
  it('appends a missing param', () => {
    expect(replaceSearchParam('', 'status', 'all')).toBe('?status=all');
    expect(replaceSearchParam('?tech=tv', 'status', 'all')).toBe('?tech=tv&status=all');
  });

  it('replaces an existing param in place', () => {
    expect(replaceSearchParam('?tech=tv&status=x&foo=bar', 'status', 'all')).toBe(
      '?tech=tv&status=all&foo=bar'
    );
  });

  it('removes the param when the value is null', () => {
    expect(replaceSearchParam('?tech=tv&status=all', 'status', null)).toBe('?tech=tv');
    expect(replaceSearchParam('?status=all', 'status', null)).toBe('');
    expect(replaceSearchParam('', 'status', null)).toBe('');
  });

  it('keeps the other params raw, without re-encoding their commas', () => {
    expect(replaceSearchParam('?tech=tv,fm', 'status', 'all')).toBe('?tech=tv,fm&status=all');
    expect(replaceSearchParam('?tech=tv,fm&q=a%20b', 'status', null)).toBe('?tech=tv,fm&q=a%20b');
  });

  it('writes the value as is', () => {
    expect(replaceSearchParam('', 'tech', 'dab,fm')).toBe('?tech=dab,fm');
    expect(replaceSearchParam('?tech=tv', 'tech', '')).toBe('?tech=');
  });

  it('matches whole names only and collapses duplicates', () => {
    expect(replaceSearchParam('?statusx=1&status=a&status=b', 'status', 'all')).toBe(
      '?statusx=1&status=all'
    );
    expect(replaceSearchParam('?status=a&status', 'status', null)).toBe('');
  });
});
