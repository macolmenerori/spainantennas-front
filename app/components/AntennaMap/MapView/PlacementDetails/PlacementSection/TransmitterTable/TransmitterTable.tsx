import React from 'react';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';

import { formatFrequency, isUnknown } from '@/lib/format';
import type { TransmitterRow } from '@/lib/placements';
import { TECHNOLOGY_INFO } from '@/lib/technologies';
import { visuallyHidden } from '@/ui/visuallyHidden';

const COLUMNS = ['tech', 'freq', 'station', 'broadcaster'] as const;

interface TransmitterTableProps {
  /** Already filtered to the checked technologies and sorted. */
  rows: readonly TransmitterRow[];
}

/**
 * Transmitters of one placement: technology, frequency, station and broadcaster.
 * Technology and frequency never wrap; names wrap, so the table never scrolls sideways.
 */
export function TransmitterTable({ rows }: TransmitterTableProps): React.JSX.Element {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const lng = i18n.resolvedLanguage ?? 'es';

  const dialLabel = {
    fontSize: 11,
    fontWeight: 500,
    lineHeight: 1.3,
    letterSpacing: '0.12em',
    textTransform: 'uppercase'
  } as const;

  const cellSx = {
    py: '6px',
    pr: 2,
    textAlign: 'left',
    verticalAlign: 'top',
    '&:last-of-type': { pr: 0 }
  } as const;

  function nameCell(value: string): React.JSX.Element {
    return isUnknown(value) ? (
      <Box component="span" sx={{ color: 'text.secondary' }}>
        {t('details.unknown')}
      </Box>
    ) : (
      <>{value}</>
    );
  }

  return (
    <Box
      component="table"
      sx={{
        width: '100%',
        borderCollapse: 'collapse',
        fontFamily: theme.typography.fontFamily,
        fontSize: 13,
        lineHeight: 1.35,
        color: 'text.primary'
      }}
    >
      <Box component="caption" sx={visuallyHidden}>
        {t('details.transmitters')}
      </Box>
      <thead>
        <tr>
          {COLUMNS.map((column) => {
            const full = t(`details.columnsFull.${column}`);
            return (
              <Box
                component="th"
                key={column}
                scope="col"
                aria-label={full}
                title={full}
                sx={{
                  ...cellSx,
                  ...dialLabel,
                  pt: 0,
                  color: 'text.secondary',
                  whiteSpace: 'nowrap',
                  borderBottom: `1px solid ${theme.palette.divider}`
                }}
              >
                {t(`details.columns.${column}`)}
              </Box>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ technology, transmitter }) => {
          const { labelKey, color } = TECHNOLOGY_INFO[technology];
          return (
            <Box
              component="tr"
              key={transmitter._id}
              sx={{
                '&:not(:last-of-type)': { borderBottom: `1px solid ${theme.palette.divider}` }
              }}
            >
              <Box component="td" sx={{ ...cellSx, ...dialLabel, whiteSpace: 'nowrap' }}>
                <Box
                  component="span"
                  aria-hidden
                  sx={{
                    display: 'inline-block',
                    width: 8,
                    height: 8,
                    mr: '6px',
                    borderRadius: '50%',
                    bgcolor: theme.sa.antenna[color],
                    verticalAlign: 'baseline'
                  }}
                />
                {t(labelKey)}
              </Box>
              <Box
                component="td"
                sx={{ ...cellSx, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}
              >
                {formatFrequency(transmitter.technology, transmitter.frequencykHz, t, lng)}
              </Box>
              <Box component="td" sx={{ ...cellSx, overflowWrap: 'anywhere' }}>
                {nameCell(transmitter.stationName)}
              </Box>
              <Box component="td" sx={{ ...cellSx, overflowWrap: 'anywhere' }}>
                {nameCell(transmitter.broadcaster)}
              </Box>
            </Box>
          );
        })}
      </tbody>
    </Box>
  );
}
