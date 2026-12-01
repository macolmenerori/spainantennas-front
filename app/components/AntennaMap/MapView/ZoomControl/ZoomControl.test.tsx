import { act, render, screen, userEvent } from '@/test/test-utils';

import { ZoomControl } from './ZoomControl';

const mocks = vi.hoisted(() => {
  const state = { zoom: 6, handler: undefined as (() => void) | undefined };
  const map = {
    getZoom: vi.fn(() => state.zoom),
    getMinZoom: vi.fn(() => 3),
    getMaxZoom: vi.fn(() => 18),
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
    on: vi.fn((_type: string, handler: () => void) => {
      state.handler = handler;
    }),
    off: vi.fn()
  };
  return { state, map };
});

vi.mock('react-map-gl/mapbox', () => ({
  useMap: () => ({ current: mocks.map })
}));

describe('ZoomControl', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.state.zoom = 6;
    mocks.state.handler = undefined;
  });

  it('zooms the map in and out', async () => {
    const user = userEvent.setup();
    render(<ZoomControl />);

    await user.click(screen.getByRole('button', { name: 'Zoom in' }));
    await user.click(screen.getByRole('button', { name: 'Zoom out' }));

    expect(mocks.map.zoomIn).toHaveBeenCalledTimes(1);
    expect(mocks.map.zoomOut).toHaveBeenCalledTimes(1);
  });

  it('disables zoom out at the minimum zoom', () => {
    mocks.state.zoom = 3;
    render(<ZoomControl />);

    expect(screen.getByRole('button', { name: 'Zoom out' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Zoom in' })).toBeEnabled();
  });

  it('updates the limits when the map zooms', () => {
    render(<ZoomControl />);
    expect(screen.getByRole('button', { name: 'Zoom in' })).toBeEnabled();

    mocks.state.zoom = 18;
    act(() => mocks.state.handler?.());

    expect(screen.getByRole('button', { name: 'Zoom in' })).toBeDisabled();
  });

  it('unsubscribes on unmount', () => {
    const { unmount } = render(<ZoomControl />);

    unmount();

    expect(mocks.map.off).toHaveBeenCalledWith('zoom', mocks.state.handler);
  });
});
