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
 * Ids of the `/map` mock placements whose real status is `active`; the others are
 * `unknown` or `inactive`. `/map` features carry no status, so the handler filters by
 * this list. Each technology has at least one active placement.
 */
export const MAP_ACTIVE_IDS: ReadonlySet<string> = new Set([
  '6afc2a6ebfb586e66aadd690', // DAB+
  '6b001bb28cf8f1ab840e4b3c', // AM-MW
  '6b001be12bd464ac6d19f2ec', // FM
  '6b001c07d9ad5217ff19bd77', // FM
  '6b001c07d9ad5217ff19c2c9', // FM
  '6b001c07d9ad5217ff19d0d3', // FM
  '6b001c07d9ad5217ff19d807', // FM
  '6b001e165806f432de60ffd2' // TDT marked FM
]);

/**
 * Trimmed real placements (`GET /placement`) for some of the `/map` ids: the three on one
 * spot in the Basque Country (two TDT, one FM), the DAB+ and FM pair in Madrid, an AM-MW
 * site and the TDT site marked FM (an FM transmitter was added to it to match).
 */
export const PLACEMENTS = placements as PlacementListResponse;

type MockedTechnology = keyof typeof MAP_RESPONSES;

function isMockedTechnology(value: string | null): value is MockedTechnology {
  return value !== null && Object.hasOwn(MAP_RESPONSES, value);
}

/** The mock `GET /map` response of one technology, with or without `status=active`. */
export function mapResponse(technology: MockedTechnology, activeOnly: boolean): MapResponse {
  const response = MAP_RESPONSES[technology];
  if (!activeOnly) return response;
  const features = response.data.features.filter((feature) =>
    MAP_ACTIVE_IDS.has(feature.properties.id)
  );
  return { ...response, total: features.length, data: { ...response.data, features } };
}

/** Same shape as the backend's validation error, for one query param. */
function validationError(path: string, value: string | null, msg: string): Response {
  return HttpResponse.json(
    {
      status: 'fail',
      message: 'Invalid input data',
      errors: [{ type: 'field', value, msg, path, location: 'query' }]
    },
    { status: 400 }
  );
}

// Default API mocks, built from the same API_V1 the app uses. Override per test with
// server.use(...).
export const handlers: RequestHandler[] = [
  // MSW ignores the query string when matching, so the resolver reads it.
  http.get(`${API_V1}/map`, ({ request }) => {
    const params = new URL(request.url).searchParams;
    const technology = params.get('technology');
    const status = params.get('status');

    if (!isMockedTechnology(technology)) {
      return validationError(
        'technology',
        technology,
        'technology must be one of: AM-LW, AM-MW, FM, TDT, DAB+'
      );
    }
    // The app only ever sends `status=active`: anything else fails loudly.
    if (status !== null && status !== 'active') {
      return validationError('status', status, 'status must be one of: active');
    }
    return HttpResponse.json(mapResponse(technology, status === 'active'));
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
