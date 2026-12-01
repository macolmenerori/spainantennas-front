import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { type MapRef, useMap } from 'react-map-gl/mapbox';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import { useTheme } from '@mui/material/styles';
import { Minus, Plus } from 'lucide-react';

interface ZoomLimits {
  atMin: boolean;
  atMax: boolean;
}

function getLimits(map: MapRef | undefined): ZoomLimits {
  if (!map) return { atMin: false, atMax: false };
  const zoom = map.getZoom();
  return { atMin: zoom <= map.getMinZoom(), atMax: zoom >= map.getMaxZoom() };
}

/**
 * Zoom in / out card (DESIGN.md §6.9). Rendered as a child of `<Map>` so `useMap()`
 * resolves the map instance.
 */
export function ZoomControl(): React.JSX.Element {
  const { t } = useTranslation();
  const theme = useTheme();
  const { current: map } = useMap();
  const [limits, setLimits] = useState<ZoomLimits>(() => getLimits(map));

  useEffect(() => {
    if (!map) return;

    function update(): void {
      setLimits(getLimits(map));
    }

    map.on('zoom', update);
    return () => {
      map.off('zoom', update);
    };
  }, [map]);

  const buttonSx = {
    width: 40,
    height: 40,
    color: 'text.primary',
    transition: `background-color ${theme.sa.motion.fast}ms ${theme.sa.motion.easing}`,
    '&:hover': { bgcolor: 'action.hover' },
    '&.Mui-disabled': { color: 'text.secondary', opacity: 0.5 }
  };

  return (
    <Box
      sx={{
        position: 'absolute',
        right: 'calc(16px + env(safe-area-inset-right))',
        bottom: 'calc(32px + env(safe-area-inset-bottom))',
        zIndex: theme.sa.z.float,
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
        borderRadius: `${theme.sa.radii.md}px`,
        boxShadow: theme.sa.shadowFloat,
        overflow: 'hidden'
      }}
    >
      <ButtonBase
        aria-label={t('map.zoomIn')}
        disabled={limits.atMax}
        onClick={() => map?.zoomIn()}
        sx={buttonSx}
      >
        <Plus size={14} strokeWidth={1.75} aria-hidden />
      </ButtonBase>
      <Box sx={{ height: '1px', bgcolor: 'divider' }} />
      <ButtonBase
        aria-label={t('map.zoomOut')}
        disabled={limits.atMin}
        onClick={() => map?.zoomOut()}
        sx={buttonSx}
      >
        <Minus size={14} strokeWidth={1.75} aria-hidden />
      </ButtonBase>
    </Box>
  );
}
