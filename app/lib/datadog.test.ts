import { datadogRum } from '@datadog/browser-rum';
import { reactPlugin } from '@datadog/browser-rum-react';

import { initDatadogRum } from './datadog';

vi.mock('@datadog/browser-rum', () => ({ datadogRum: { init: vi.fn() } }));
vi.mock('@datadog/browser-rum-react', () => ({
  reactPlugin: vi.fn(() => ({ name: 'react' }))
}));

describe('initDatadogRum', () => {
  it('starts RUM for this app with the React plugin and remote configuration', () => {
    initDatadogRum();

    expect(reactPlugin).toHaveBeenCalledWith({ router: false });
    expect(datadogRum.init).toHaveBeenCalledWith(
      expect.objectContaining({
        applicationId: '966dbb0d-54a6-443b-baf9-18616311ef96',
        clientToken: 'pubcd6e76c1f023736dcf96e5a995e48048',
        remoteConfiguration: { id: '320669ce-4724-4a3c-b739-cdf579f2227c' },
        site: 'datadoghq.eu',
        service: 'spainantennas-front',
        env: 'prod',
        version: __APP_VERSION__,
        plugins: [{ name: 'react' }]
      })
    );
  });
});
