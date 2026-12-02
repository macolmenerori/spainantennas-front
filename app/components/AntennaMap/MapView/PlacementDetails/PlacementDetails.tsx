import React, { useEffect, useId, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { type MapRef, Popup, type PopupProps, useMap } from 'react-map-gl/mapbox';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import GlobalStyles from '@mui/material/GlobalStyles';
import IconButton from '@mui/material/IconButton';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { X as CloseIcon } from 'lucide-react';

import { usePlacements } from '@/hooks/usePlacements';
import { sortPlacements } from '@/lib/placements';
import type { Technology } from '@/lib/technologies';

import { PlacementSection } from './PlacementSection/PlacementSection';

const POPUP_CLASS = 'sa-placement-popup';
// Clears the marker (radius 5 + 2px ring) and its highlight ring.
const POPUP_OFFSET = 14;
const POPUP_WIDTH = 420;
const POPUP_MAX_HEIGHT = 520;
const POPUP_MIN_HEIGHT = 160;
// Height of Mapbox's popup tip.
const TIP_SIZE = 10;
// Room kept between the popup and the edges of the map.
const EDGE_MARGIN = 16;

type Variant = 'popup' | 'sheet';
type Anchor = NonNullable<PopupProps['anchor']>;

interface PopupPlacement {
  anchor: Anchor | undefined;
  maxHeight: number;
}

/**
 * Where the popup goes: on the side of the spot with more room (the map never moves to
 * make room), shifted sideways near the left and right edges, and no taller than that
 * room. Decided once per spot: Mapbox would anchor by the size of the loading state.
 */
export function popupPlacement(
  map: MapRef | undefined,
  longitude: number,
  latitude: number
): PopupPlacement {
  if (!map) return { anchor: undefined, maxHeight: POPUP_MAX_HEIGHT };

  const { x, y } = map.project([longitude, latitude]);
  const { clientWidth: width, clientHeight: height } = map.getCanvas();
  const gap = POPUP_OFFSET + TIP_SIZE + EDGE_MARGIN;
  const above = y - gap;
  const below = height - y - gap;
  const halfWidth = POPUP_WIDTH / 2 + EDGE_MARGIN;

  const vertical = below >= above ? 'top' : 'bottom';
  const horizontal = x < halfWidth ? '-left' : x > width - halfWidth ? '-right' : '';
  const room = Math.max(above, below);

  return {
    anchor: `${vertical}${horizontal}` as Anchor,
    maxHeight: Math.round(Math.max(POPUP_MIN_HEIGHT, Math.min(POPUP_MAX_HEIGHT, room)))
  };
}

export interface PlacementDetailsProps {
  /** Placements on the clicked spot (all share its coordinates). */
  ids: readonly string[];
  /** The spot, where the desktop popup points. */
  longitude: number;
  latitude: number;
  /** Checked technologies: only their transmitters are listed. */
  technologies: readonly Technology[];
  /** `returnFocus` is true when closed from the keyboard or the close button. */
  onClose: (returnFocus: boolean) => void;
}

/**
 * Details of the placements on a clicked spot (DESIGN.md §6.11). From `md` up it is a
 * popup anchored to the spot; below `md` a bottom sheet over the map, where a popup
 * would be too narrow for the table. Rendered as a child of `<Map>`.
 */
export function PlacementDetails({
  ids,
  longitude,
  latitude,
  technologies,
  onClose
}: PlacementDetailsProps): React.JSX.Element {
  const theme = useTheme();
  const { current: map } = useMap();
  // Client-only (inside the lazy map), so the media query has no SSR flash to avoid.
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'), { noSsr: true });
  const { anchor, maxHeight } = useMemo(
    () => popupPlacement(map, longitude, latitude),
    [map, longitude, latitude]
  );

  if (!isDesktop) {
    return <DetailsCard variant="sheet" ids={ids} technologies={technologies} onClose={onClose} />;
  }

  const tip = theme.palette.background.paper;
  const anchored = (anchors: string[]): string =>
    anchors
      .map((anchor) => `.${POPUP_CLASS}.mapboxgl-popup-anchor-${anchor} .mapboxgl-popup-tip`)
      .join(', ');

  return (
    <>
      {/* Mapbox draws its own popup box: keep only the tip, recolored, and draw our card. */}
      <GlobalStyles
        styles={{
          [`.${POPUP_CLASS}`]: { zIndex: theme.sa.z.popover },
          [`.${POPUP_CLASS} .mapboxgl-popup-content`]: {
            padding: 0,
            background: 'transparent',
            borderRadius: 0,
            boxShadow: 'none'
          },
          [anchored(['top', 'top-left', 'top-right'])]: { borderBottomColor: tip },
          [anchored(['bottom', 'bottom-left', 'bottom-right'])]: { borderTopColor: tip },
          [anchored(['left'])]: { borderRightColor: tip },
          [anchored(['right'])]: { borderLeftColor: tip }
        }}
      />
      {/* Keyed by spot: react-map-gl does not apply a new anchor to an open popup. */}
      <Popup
        key={ids.join(',')}
        longitude={longitude}
        latitude={latitude}
        anchor={anchor}
        offset={POPUP_OFFSET}
        maxWidth="none"
        className={POPUP_CLASS}
        closeButton={false}
        closeOnClick={false}
        focusAfterOpen={false}
      >
        <DetailsCard
          variant="popup"
          maxHeight={maxHeight}
          ids={ids}
          technologies={technologies}
          onClose={onClose}
        />
      </Popup>
    </>
  );
}

interface DetailsCardProps {
  variant: Variant;
  /** Popup only, in px. The sheet is capped at 60dvh. */
  maxHeight?: number;
  ids: readonly string[];
  technologies: readonly Technology[];
  onClose: (returnFocus: boolean) => void;
}

/** The card itself: a non-modal dialog with loading, error and loaded states. */
function DetailsCard({
  variant,
  maxHeight = POPUP_MAX_HEIGHT,
  ids,
  technologies,
  onClose
}: DetailsCardProps): React.JSX.Element {
  const { t } = useTranslation();
  const theme = useTheme();
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const { data, isLoading, error, mutate } = usePlacements(ids);
  const placements = useMemo(() => (data ? sortPlacements(data) : undefined), [data]);
  const idsKey = ids.join(',');

  // Move focus into the dialog on every new spot, so screen readers announce it and Tab
  // reaches its controls. A frame later: the popup attaches its DOM after this effect.
  useEffect(() => {
    const frame = requestAnimationFrame(() => dialogRef.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [idsKey]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') onClose(true);
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const hasTitle = placements !== undefined && placements.length > 0;
  const radius = `${theme.sa.radii.md}px`;

  let body: React.ReactNode;
  if (isLoading) {
    body = (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress size={24} aria-label={t('details.loading')} />
      </Box>
    );
  } else if (error || !hasTitle) {
    body = (
      <Box role="alert" sx={{ display: 'grid', gap: 3, justifyItems: 'start', pr: 8 }}>
        <Typography sx={{ fontSize: 13, color: 'text.primary' }}>{t('details.error')}</Typography>
        {error && (
          <Button
            variant="outlined"
            onClick={() => void mutate()}
            sx={{
              ...theme.typography.label,
              color: 'primary.main',
              borderColor: 'divider',
              borderRadius: radius,
              px: 4
            }}
          >
            {t('map.retry')}
          </Button>
        )}
      </Box>
    );
  } else {
    body = placements.map((placement, index) => (
      <Box
        key={placement._id}
        sx={
          index > 0 ? { mt: 4, pt: 4, borderTop: `1px solid ${theme.palette.divider}` } : undefined
        }
      >
        <PlacementSection
          placement={placement}
          technologies={technologies}
          titleId={index === 0 ? titleId : undefined}
          titleInset={index === 0}
        />
      </Box>
    ));
  }

  return (
    <Box
      ref={dialogRef}
      role="dialog"
      aria-labelledby={hasTitle ? titleId : undefined}
      aria-label={hasTitle ? undefined : t('details.title')}
      tabIndex={-1}
      sx={{
        position: variant === 'sheet' ? 'absolute' : 'relative',
        ...(variant === 'sheet'
          ? {
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: theme.sa.z.popover,
              maxHeight: '60dvh',
              borderRadius: `${radius} ${radius} 0 0`
            }
          : {
              width: POPUP_WIDTH,
              maxHeight,
              borderRadius: radius
            }),
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
        boxShadow: theme.sa.shadowFloat,
        outline: 'none',
        '&:focus-visible': {
          outline: `2px solid ${theme.palette.primary.main}`,
          outlineOffset: 2
        }
      }}
    >
      {/* Outside the scroll area, so it stays put while the content scrolls. */}
      <IconButton
        onClick={() => onClose(true)}
        aria-label={t('details.close')}
        sx={{
          position: 'absolute',
          top: { xs: 4, md: 8 },
          right: { xs: 'calc(4px + env(safe-area-inset-right))', md: 8 },
          zIndex: 1,
          width: { xs: 44, md: 36 },
          height: { xs: 44, md: 36 },
          color: 'text.secondary',
          borderRadius: radius,
          '&:hover': { bgcolor: 'action.hover', color: 'text.primary' }
        }}
      >
        <CloseIcon size={16} aria-hidden />
      </IconButton>
      <Box
        sx={{
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          p: 4,
          ...(variant === 'sheet' && {
            pl: 'calc(16px + env(safe-area-inset-left))',
            pr: 'calc(16px + env(safe-area-inset-right))',
            pb: 'calc(16px + env(safe-area-inset-bottom))'
          })
        }}
      >
        {body}
      </Box>
    </Box>
  );
}
