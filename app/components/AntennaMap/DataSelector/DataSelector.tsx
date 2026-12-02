import React, { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import { alpha, useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { SlidersHorizontal, X as CloseIcon } from 'lucide-react';

import { TECHNOLOGIES, type Technology, TECHNOLOGY_INFO } from '@/lib/technologies';

import { FilterOption } from './FilterOption/FilterOption';

interface DataSelectorProps {
  /** Checked technologies. */
  value: readonly Technology[];
  /** Receives the next checked list, in display order. */
  onChange: (next: Technology[]) => void;
  /** Whether only active placements are shown. */
  activeOnly: boolean;
  onActiveOnlyChange: (next: boolean) => void;
}

/**
 * Floating filter card over the map (DESIGN.md §6.6–6.7, §6.12): one checkbox per
 * technology, then, under a divider, the "active only" checkbox. From `md` up the card is
 * always shown; below `md` it collapses under a frosted toggle button and opens below it.
 * Visibility is CSS-only, like the navbar toggle, so there is no media-query flash.
 */
export function DataSelector({
  value,
  onChange,
  activeOnly,
  onActiveOnlyChange
}: DataSelectorProps): React.JSX.Element {
  const { t } = useTranslation();
  const theme = useTheme();
  const cardId = useId();
  const titleId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  function handleChange(tech: Technology, checked: boolean): void {
    onChange(TECHNOLOGIES.filter((item) => (item === tech ? checked : value.includes(item))));
  }

  const transition = (property: string): string =>
    `${property} ${theme.sa.motion.fast}ms ${theme.sa.motion.easing}`;
  const frosted = alpha(theme.palette.background.paper, 0.75);

  return (
    // Click events only (no touch): a tap outside closes the card, a map drag does not.
    <ClickAwayListener
      onClickAway={() => setOpen(false)}
      mouseEvent={open ? 'onClick' : false}
      touchEvent={false}
    >
      <Box
        sx={{
          position: 'absolute',
          top: '16px',
          left: 'calc(16px + env(safe-area-inset-left))',
          zIndex: theme.sa.z.float,
          // The wrapper is as wide as the card: let the gap beside the button reach the map.
          pointerEvents: 'none',
          '& > *': { pointerEvents: 'auto' }
        }}
      >
        <IconButton
          ref={toggleRef}
          onClick={() => setOpen((wasOpen) => !wasOpen)}
          aria-label={open ? t('filter.close') : t('filter.open')}
          aria-expanded={open}
          aria-controls={cardId}
          sx={{
            display: { xs: 'flex', md: 'none' },
            width: 44,
            height: 44,
            color: 'text.primary',
            bgcolor: frosted,
            // DESIGN.md §6.12: the one frosted control (exception to §10).
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            borderRadius: `${theme.sa.radii.md}px`,
            boxShadow: theme.sa.shadowFloat,
            transition: transition('background-color'),
            '&:hover': { bgcolor: alpha(theme.sa.colors.surface2, 0.85) }
          }}
        >
          {open ? <CloseIcon size={20} aria-hidden /> : <SlidersHorizontal size={20} aria-hidden />}
        </IconButton>

        <Box
          id={cardId}
          role="group"
          aria-labelledby={titleId}
          sx={{
            display: { xs: open ? 'block' : 'none', md: 'block' },
            width: 200,
            mt: { xs: 2, md: 0 },
            p: '16px 16px 10px',
            bgcolor: 'background.paper',
            borderRadius: `${theme.sa.radii.md}px`,
            boxShadow: theme.sa.shadowFloat
          }}
        >
          <Typography
            id={titleId}
            variant="captionDisplay"
            sx={{ display: 'block', mb: 2, color: 'text.secondary' }}
          >
            {t('filter.title')}
          </Typography>

          {TECHNOLOGIES.map((tech) => {
            const { labelKey, color } = TECHNOLOGY_INFO[tech];
            return (
              <FilterOption
                key={tech}
                label={t(labelKey)}
                checked={value.includes(tech)}
                onChange={(checked) => handleChange(tech, checked)}
                dotColor={theme.sa.antenna[color]}
              />
            );
          })}

          <Divider sx={{ my: 1 }} />
          <FilterOption
            label={t('filter.activeOnly')}
            checked={activeOnly}
            onChange={onActiveOnlyChange}
          />
        </Box>
      </Box>
    </ClickAwayListener>
  );
}
