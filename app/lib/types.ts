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
