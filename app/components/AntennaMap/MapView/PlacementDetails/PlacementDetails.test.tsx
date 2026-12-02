import React from 'react';
import type { MapRef } from 'react-map-gl/mapbox';

import { delay, http, HttpResponse } from 'msw';

import { API_V1 } from '@/lib/fetcher';
import type { Technology } from '@/lib/technologies';
import { server } from '@/test/mocks/server';
import { render, screen, userEvent, waitFor, within } from '@/test/test-utils';

import { PlacementDetails, popupPlacement } from './PlacementDetails';

// jsdom has no WebGL: the popup just renders its children and records its props.
// `useMap` hands out a fake 1000×700 map with the spot near its top-left corner.
const mocks = vi.hoisted(() => ({
  recordPopup: vi.fn<(props: Record<string, unknown>) => void>(),
  map: {
    project: () => ({ x: 100, y: 100 }),
    getCanvas: () => ({ clientWidth: 1000, clientHeight: 700 })
  }
}));

vi.mock('react-map-gl/mapbox', () => ({
  Popup: ({ children, ...props }: Record<string, unknown> & { children?: React.ReactNode }) => {
    mocks.recordPopup(props);
    return <div data-testid="popup">{children}</div>;
  },
  useMap: () => ({ current: mocks.map })
}));

/** A fake map of the given size with the spot at the given pixel. */
function fakeMap(x: number, y: number, width = 1000, height = 700): MapRef {
  return {
    project: () => ({ x, y }),
    getCanvas: () => ({ clientWidth: width, clientHeight: height })
  } as unknown as MapRef;
}

describe('popupPlacement', () => {
  it('opens below a spot with more room below, as tall as fits', () => {
    // 350 - 14 (offset) - 10 (tip) - 16 (margin) = 310px of room on each side.
    expect(popupPlacement(fakeMap(500, 350), 0, 0)).toEqual({ anchor: 'top', maxHeight: 310 });
  });

  it('opens above a spot near the bottom, capped at 520px', () => {
    expect(popupPlacement(fakeMap(500, 650), 0, 0)).toEqual({
      anchor: 'bottom',
      maxHeight: 520
    });
  });

  it('shifts sideways near the left and right edges', () => {
    expect(popupPlacement(fakeMap(100, 100), 0, 0).anchor).toBe('top-left');
    expect(popupPlacement(fakeMap(900, 650), 0, 0).anchor).toBe('bottom-right');
  });

  it('never gets shorter than 160px', () => {
    expect(popupPlacement(fakeMap(500, 100, 1000, 200), 0, 0).maxHeight).toBe(160);
  });

  it('lets Mapbox decide without a map', () => {
    expect(popupPlacement(undefined, 0, 0)).toEqual({ anchor: undefined, maxHeight: 520 });
  });
});

// Basque Country spot: two TDT placements (status unknown) and one active FM placement.
const SPOT_IDS = [
  '6b001e175806f432de618e77',
  '6b001e175806f432de618e90',
  '6b001c07d9ad5217ff19d0d3'
];
// Madrid spot: DAB+ (Cellnex Telecom, status unknown) and FM (active).
const MADRID_IDS = ['6afc2a6ebfb586e66aadd67c', '6b001c07d9ad5217ff19d807'];

function renderDetails(
  ids: string[] = SPOT_IDS,
  technologies: Technology[] = ['tv', 'dab', 'am-mw', 'fm']
): { onClose: ReturnType<typeof vi.fn<(returnFocus: boolean) => void>> } {
  const onClose = vi.fn<(returnFocus: boolean) => void>();
  render(
    <PlacementDetails
      ids={ids}
      longitude={-2.47327}
      latitude={43.18428}
      technologies={technologies}
      onClose={onClose}
    />
  );
  return { onClose };
}

/** Make `md` and up match, as on a desktop screen. */
function stubDesktop(): void {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: query.includes('min-width:900px'),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false
      }) as MediaQueryList
  );
}

describe('PlacementDetails', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows a spinner while loading', async () => {
    let started = false;
    server.use(
      http.get(`${API_V1}/placement`, async () => {
        started = true;
        await delay('infinite');
        return HttpResponse.json({});
      })
    );
    renderDetails();

    await waitFor(() => expect(started).toBe(true));
    const dialog = screen.getByRole('dialog', { name: 'Antenna details' });
    expect(within(dialog).getByRole('progressbar', { name: 'Loading details…' })).toBeVisible();
  });

  it('stacks one section per placement, active first, and is labelled by the first title', async () => {
    renderDetails(MADRID_IDS);

    const titles = await screen.findAllByRole('heading', { level: 2 });
    // The active FM placement comes before the DAB+ one (status unknown), although the
    // API returns it second.
    expect(titles.map((title) => title.textContent)).toEqual([
      'Unknown operator',
      'Cellnex Telecom'
    ]);
    expect(screen.getByRole('dialog', { name: 'Unknown operator' })).toBeInTheDocument();
    expect(screen.getAllByRole('table')).toHaveLength(2);
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('Unknown')).toBeInTheDocument();
  });

  it('lists only the transmitters of the checked technologies', async () => {
    renderDetails(MADRID_IDS, ['fm']);

    await screen.findAllByRole('heading', { level: 2 });
    expect(screen.getByText('106 MHz')).toBeInTheDocument();
    // The DAB+ placement keeps its section but has no table rows to show.
    expect(screen.getAllByRole('table')).toHaveLength(1);
  });

  it('moves focus into the dialog', async () => {
    renderDetails();

    await waitFor(() => expect(screen.getByRole('dialog')).toHaveFocus());
  });

  it('closes with the close button, returning focus', async () => {
    const user = userEvent.setup();
    const { onClose } = renderDetails();

    await user.click(screen.getByRole('button', { name: 'Close details' }));

    expect(onClose).toHaveBeenCalledWith(true);
  });

  it('closes on Escape, returning focus', async () => {
    const user = userEvent.setup();
    const { onClose } = renderDetails();

    await user.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledWith(true);
  });

  it('shows an error with a Retry that refetches', async () => {
    let fail = true;
    server.use(
      http.get(`${API_V1}/placement`, () =>
        fail ? HttpResponse.json({}, { status: 500 }) : undefined
      )
    );
    const user = userEvent.setup();
    renderDetails();

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('The antenna details could not be loaded.');

    fail = false;
    await user.click(within(alert).getByRole('button', { name: 'Retry' }));

    expect(await screen.findAllByRole('heading', { level: 2 })).toHaveLength(3);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows an error without Retry when none of the placements exist any more', async () => {
    renderDetails(['000000000000000000000000']);

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('The antenna details could not be loaded.');
    expect(within(alert).queryByRole('button')).not.toBeInTheDocument();
  });

  it('is a bottom sheet below md', async () => {
    renderDetails();

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByTestId('popup')).not.toBeInTheDocument();
  });

  it('is a popup anchored to the spot from md up', async () => {
    stubDesktop();
    renderDetails();

    const popup = await screen.findByTestId('popup');
    expect(within(popup).getByRole('dialog')).toHaveStyle({ maxHeight: '520px' });
    expect(mocks.recordPopup).toHaveBeenLastCalledWith(
      expect.objectContaining({
        longitude: -2.47327,
        latitude: 43.18428,
        anchor: 'top-left',
        closeButton: false,
        closeOnClick: false,
        focusAfterOpen: false
      })
    );
  });
});
