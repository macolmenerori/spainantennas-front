import { http, HttpResponse, type RequestHandler } from 'msw';

import { API_V1 } from '@/lib/fetcher';
import type { MapResponse, PlacementListResponse } from '@/lib/types';

import mapAmMw from './mockData/map-am-mw.json';
import mapDab from './mockData/map-dab.json';
import mapFm from './mockData/map-fm.json';
import mapTdt from './mockData/map-tdt.json';
import placements from './mockData/placements.json';

/**
 * Trimmed real `GET /map?technology=X` responses, keyed by the API value. The data has
 * no multi-technology placement, so one TDT site is also marked FM (and appears in both
 * files), and some placements share exact coordinates, as in production.
 */
export const MAP_RESPONSES = {
  TDT: mapTdt as MapResponse,
  'DAB+': mapDab as MapResponse,
  'AM-MW': mapAmMw as MapResponse,
  FM: mapFm as MapResponse
};

/**
 * Trimmed real placements (`GET /placement`) for some of the `/map` ids: the three on one
 * spot in the Basque Country (two TDT, one FM), the DAB+ and FM pair in Madrid, an AM-MW
 * site and the TDT site marked FM (an FM transmitter was added to it to match).
 */
export const PLACEMENTS = placements as PlacementListResponse;

function isMockedTechnology(value: string | null): value is keyof typeof MAP_RESPONSES {
  return value !== null && Object.hasOwn(MAP_RESPONSES, value);
}

// Default API mocks, built from the same API_V1 the app uses. Override per test with
// server.use(...).
export const handlers: RequestHandler[] = [
  // MSW ignores the query string when matching, so the resolver reads it.
  http.get(`${API_V1}/map`, ({ request }) => {
    const technology = new URL(request.url).searchParams.get('technology');
    if (isMockedTechnology(technology)) return HttpResponse.json(MAP_RESPONSES[technology]);

    // Same shape as the backend's validation error.
    return HttpResponse.json(
      {
        status: 'fail',
        message: 'Invalid input data',
        errors: [
          {
            type: 'field',
            value: technology,
            msg: 'technology must be one of: AM-LW, AM-MW, FM, TDT, DAB+',
            path: 'technology',
            location: 'query'
          }
        ]
      },
      { status: 400 }
    );
  }),

  // `?id=a,b,c`: the matching placements, in id order, as the backend returns them.
  http.get(`${API_V1}/placement`, ({ request }) => {
    const ids = new URL(request.url).searchParams.get('id')?.split(',') ?? [];
    const results = PLACEMENTS.results.filter((placement) => ids.includes(placement._id));
    return HttpResponse.json({
      ...PLACEMENTS,
      total: results.length,
      totalPages: results.length > 0 ? 1 : 0,
      results
    } satisfies PlacementListResponse);
  })
];
