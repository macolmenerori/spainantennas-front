// API types, mirroring the backend `spainantennasTypes.ts` and `openapi.yaml`.

/** Every technology the API knows, in the backend's order. */
export const TRANSMITTER_TECHNOLOGIES = ['AM-LW', 'AM-MW', 'FM', 'TDT', 'DAB+'] as const;

export type TransmitterTechnology = (typeof TRANSMITTER_TECHNOLOGIES)[number];

/** A located placement in `GET /map`. */
export type MapFeature = {
  type: 'Feature';
  geometry: {
    type: 'Point';
    /** `[lon, lat]` */
    coordinates: [number, number];
  };
  properties: {
    id: string;
    /** All of the placement's distinct technologies (even when filtered), in API order. */
    technologies: TransmitterTechnology[];
  };
};

export type MapFeatureCollection = {
  type: 'FeatureCollection';
  features: MapFeature[];
};

/** `GET /map` response: every matching placement with coordinates, sorted by id. */
export type MapResponse = {
  status: 'success';
  total: number;
  data: MapFeatureCollection;
};

export const PLACEMENT_STATUSES = ['active', 'inactive', 'unknown'] as const;

export type PlacementStatus = (typeof PLACEMENT_STATUSES)[number];

/** `lat` and `lon` are nullable as a pair. */
export type Location = {
  lat: number | null;
  lon: number | null;
  altM: number | null;
};

export type Transmitter = {
  _id: string;
  type: 'TV' | 'radio';
  technology: TransmitterTechnology;
  /** Always in kHz, whatever the technology. */
  frequencykHz: number | null;
  stationName: string;
  broadcaster: string;
  powerKw: number | null;
  source: string;
};

export type Placement = {
  _id: string;
  status: PlacementStatus;
  siteOperator: string;
  location: Location;
  postcode: string | null;
  transmitters: Transmitter[];
  /** ISO date-time, set by the server. */
  lastUpdate: string;
  source: string;
};

/** `GET /placement` response: one page of full placements, sorted by id. */
export type PlacementListResponse = {
  status: 'success';
  page: number;
  perPage: number;
  totalPages: number;
  total: number;
  results: Placement[];
};
