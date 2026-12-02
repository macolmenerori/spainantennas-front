/**
 * Root of the v1 API. `VITE_API_BASE_URL` holds the host only, so a future v2 can sit
 * next to it and endpoints can move one at a time.
 */
export const API_V1 = `${import.meta.env.VITE_API_BASE_URL}/api/v1`;

/** SWR fetcher: GET the URL and parse the JSON body. Throws on non-OK responses. */
export async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json() as Promise<T>;
}
