import React from 'react';
import { NavLink } from 'react-router';

import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';

/** Primary navigation entries, shared by the desktop bar and the mobile menu. */
export const NAV_LINKS = [
  { to: '/', labelKey: 'nav.map', end: true },
  { to: '/about', labelKey: 'nav.about', end: false }
] as const;

interface NavLinkItemProps {
  to: string;
  end?: boolean;
  /** `bar`: inline link in the desktop navbar. `menu`: full-width row in the mobile menu. */
  layout?: 'bar' | 'menu';
  onClick?: () => void;
  children: string;
}

/**
 * Nav link in the DESIGN.md §6.3 dial-label style. State is shown by weight and color
 * only; NavLink sets `aria-current="page"` and the `active` class on the current route.
 */
export function NavLinkItem({
  to,
  end = false,
  layout = 'bar',
  onClick,
  children
}: NavLinkItemProps): React.JSX.Element {
  const theme = useTheme();
  const { fast, easing } = theme.sa.motion;

  return (
    <Box
      component={NavLink}
      to={to}
      end={end}
      onClick={onClick}
      data-label={children}
      sx={{
        ...theme.typography.nav,
        display: 'inline-flex',
        flexDirection: 'column',
        justifyContent: 'center',
        minHeight: 44,
        color: 'text.secondary',
        textDecoration: 'none',
        borderRadius: `${theme.sa.radii.sm}px`,
        transition: `color ${fast}ms ${easing}`,
        // Reserve the bold width so the row does not shift when a link becomes active.
        '&::after': {
          content: 'attr(data-label)',
          fontWeight: 600,
          height: 0,
          overflow: 'hidden',
          visibility: 'hidden',
          userSelect: 'none',
          pointerEvents: 'none'
        },
        '&:hover': { color: 'text.primary' },
        '&.active': { color: 'text.primary', fontWeight: 600 },
        ...(layout === 'menu' && { display: 'flex', minHeight: 48, px: 6 })
      }}
    >
      {children}
    </Box>
  );
}
