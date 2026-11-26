import type { RequestHandler } from 'msw';

// Default API mocks. Build URLs from import.meta.env.VITE_API_BASE_URL, e.g.
// http.get(`${import.meta.env.VITE_API_BASE_URL}/placement`, () => HttpResponse.json(...)).
// Override per test with server.use(...).
export const handlers: RequestHandler[] = [];
