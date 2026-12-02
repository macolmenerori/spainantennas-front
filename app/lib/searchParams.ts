/**
 * Set or remove one param of a raw query string (`?a=1&b=2`, or `''`), without
 * re-encoding the others. `URLSearchParams.toString()` would turn `tech=tv,fm` into
 * `tech=tv%2Cfm`. An existing param keeps its position and a new one is appended, so the
 * order of the filters in the URL stays stable. `value` is written as is: callers pass
 * URL-safe values only. Returns `''` or a string starting with `?`.
 */
export function replaceSearchParam(search: string, name: string, value: string | null): string {
  const parts = search.replace(/^\?/, '').split('&').filter(Boolean);
  const isTarget = (part: string): boolean => part.split('=', 1)[0] === name;

  const next: string[] = [];
  let written = false;
  for (const part of parts) {
    if (!isTarget(part)) {
      next.push(part);
    } else if (value !== null && !written) {
      next.push(`${name}=${value}`);
      written = true;
    }
  }
  if (value !== null && !written) next.push(`${name}=${value}`);

  return next.length > 0 ? `?${next.join('&')}` : '';
}
