// TODO: add `/// <reference types="vite/client" />` and the Datadog RUM vars once Vite is installed.
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_MAPBOX_TOKEN: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
