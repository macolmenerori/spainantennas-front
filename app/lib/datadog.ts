import { datadogRum } from '@datadog/browser-rum';
import { reactPlugin } from '@datadog/browser-rum-react';

/**
 * Starts Datadog RUM. Called from `entry.client.tsx` in production builds only.
 *
 * The ids and client token are public (they ship in the bundle), so they live here
 * instead of env vars. Remote configuration lets Datadog change settings such as the
 * replay sample rate or privacy level without a deploy. No router integration: Datadog
 * only wraps data/declarative routers, not framework mode, and the automatic view
 * tracking (one view per path) fits our static routes.
 */
export function initDatadogRum(): void {
  datadogRum.init({
    applicationId: '966dbb0d-54a6-443b-baf9-18616311ef96',
    clientToken: 'pubcd6e76c1f023736dcf96e5a995e48048',
    remoteConfiguration: {
      id: '320669ce-4724-4a3c-b739-cdf579f2227c'
    },
    site: 'datadoghq.eu',
    service: 'spainantennas-front',
    env: 'prod',
    version: __APP_VERSION__,
    sessionSampleRate: 100,
    sessionReplaySampleRate: 20,
    trackUserInteractions: true,
    trackResources: true,
    trackLongTasks: true,
    defaultPrivacyLevel: 'allow',
    plugins: [reactPlugin({ router: false })]
  });
}
