import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { MapPin } from 'lucide-react';

import { formatAltitude, formatCoordinates, isUnknown } from '@/lib/format';
import { transmitterRows } from '@/lib/placements';
import type { Technology } from '@/lib/technologies';
import type { Placement } from '@/lib/types';
import { visuallyHidden } from '@/ui/visuallyHidden';

import { SourceText } from './SourceText/SourceText';
import { StatusBadge } from './StatusBadge/StatusBadge';
import { TransmitterTable } from './TransmitterTable/TransmitterTable';

interface PlacementSectionProps {
  placement: Placement;
  /** Checked technologies: only their transmitters are listed. */
  technologies: readonly Technology[];
  /** Id for the title, so the dialog can be labelled by it. */
  titleId?: string;
  /** Room on the right of the title for the dialog's close button. */
  titleInset?: boolean;
}

/**
 * One placement in the details card: site operator, status, location, transmitters of
 * the checked technologies and source.
 */
export function PlacementSection({
  placement,
  technologies,
  titleId,
  titleInset = false
}: PlacementSectionProps): React.JSX.Element {
  const { t, i18n } = useTranslation();
  const lng = i18n.resolvedLanguage ?? 'es';
  const { lat, lon, altM } = placement.location;
  const rows = useMemo(
    () => transmitterRows(placement.transmitters, technologies),
    [placement.transmitters, technologies]
  );

  return (
    <Box component="section" aria-labelledby={titleId} sx={{ display: 'grid', gap: 3 }}>
      <Box sx={{ display: 'grid', gap: 2, justifyItems: 'start' }}>
        <Typography
          id={titleId}
          component="h2"
          sx={{
            pr: titleInset ? 8 : 0,
            fontSize: 14,
            fontWeight: 600,
            lineHeight: 1.35,
            color: 'text.primary',
            overflowWrap: 'anywhere'
          }}
        >
          {isUnknown(placement.siteOperator)
            ? t('details.unknownOperator')
            : placement.siteOperator}
        </Typography>
        <StatusBadge status={placement.status} />
      </Box>

      {lat !== null && lon !== null && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: 13,
            color: 'text.secondary',
            fontVariantNumeric: 'tabular-nums'
          }}
        >
          <MapPin size={14} strokeWidth={1.75} aria-hidden style={{ flex: 'none' }} />
          <Box component="span" sx={visuallyHidden}>
            {t('details.location')}
          </Box>
          <span>
            {formatCoordinates(lat, lon)}
            {altM !== null && ` · ${formatAltitude(altM, lng)}`}
          </span>
        </Box>
      )}

      {rows.length > 0 && <TransmitterTable rows={rows} />}

      {placement.source.trim() !== '' && <SourceText text={placement.source} />}
    </Box>
  );
}
