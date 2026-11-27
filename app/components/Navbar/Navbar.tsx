import React, { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { Menu as MenuIcon, X as CloseIcon } from 'lucide-react';

import { LanguageSelectorStub } from '@/components/Navbar/LanguageSelectorStub/LanguageSelectorStub';
import { Logo } from '@/components/Navbar/Logo/Logo';
import { MobileMenu } from '@/components/Navbar/MobileMenu/MobileMenu';
import { NAV_LINKS, NavLinkItem } from '@/components/Navbar/NavLinkItem/NavLinkItem';
import { ThemeSwitchStub } from '@/components/Navbar/ThemeSwitchStub/ThemeSwitchStub';

/** 64px bar plus the iOS status bar inset (standalone PWA draws under it). */
export const NAVBAR_HEIGHT = 'calc(64px + env(safe-area-inset-top))';

/**
 * Top app bar (DESIGN.md §6.1). From `md` up: brand, nav links, then theme and language
 * controls on the right. Below `md`: brand centered, hamburger on the right, and the links
 * and controls move into a drop-down panel.
 */
export function Navbar(): React.JSX.Element {
  const { t } = useTranslation();
  const theme = useTheme();
  const { pathname } = useLocation();
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  // The menu is open for the route it was opened on, so any navigation closes it.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;

  // Close the menu when the viewport grows to the desktop layout (adjusting state while
  // rendering, instead of in an effect).
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [wasDesktop, setWasDesktop] = useState(isDesktop);
  if (isDesktop !== wasDesktop) {
    setWasDesktop(isDesktop);
    if (isDesktop) setOpenPath(null);
  }

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        setOpenPath(null);
        toggleRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  function closeMenu(): void {
    setOpenPath(null);
  }

  function toggleMenu(): void {
    setOpenPath(open ? null : pathname);
  }

  return (
    <Box
      component="header"
      sx={{
        position: 'relative',
        zIndex: open ? theme.sa.z.popover : theme.sa.z.navbar,
        flex: 'none',
        height: NAVBAR_HEIGHT,
        pt: 'env(safe-area-inset-top)',
        pl: 'calc(24px + env(safe-area-inset-left))',
        pr: 'calc(24px + env(safe-area-inset-right))',
        display: 'grid',
        alignItems: 'center',
        gridTemplateColumns: { xs: '1fr auto 1fr', md: 'auto auto 1fr auto' },
        gridTemplateAreas: { xs: '". brand toggle"', md: '"brand nav . controls"' },
        bgcolor: 'background.paper',
        boxShadow: theme.sa.shadowFloat
      }}
    >
      <IconButton
        ref={toggleRef}
        onClick={toggleMenu}
        aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        sx={{
          gridArea: 'toggle',
          justifySelf: 'end',
          display: { md: 'none' },
          width: 44,
          height: 44,
          // Align the icon's visual edge with the 24px page gutter.
          mr: '-10px',
          color: 'text.primary'
        }}
      >
        {open ? <CloseIcon size={24} aria-hidden /> : <MenuIcon size={24} aria-hidden />}
      </IconButton>

      <Box
        component={Link}
        to="/"
        sx={{
          gridArea: 'brand',
          display: 'flex',
          alignItems: 'center',
          gap: 3,
          minHeight: 44,
          color: 'text.primary',
          textDecoration: 'none',
          borderRadius: `${theme.sa.radii.sm}px`
        }}
      >
        <Logo size={32} />
        <Typography variant="wordmark">{t('common.appName')}</Typography>
      </Box>

      <Box
        component="nav"
        sx={{ gridArea: 'nav', display: { xs: 'none', md: 'flex' }, gap: 7, ml: 11 }}
      >
        {NAV_LINKS.map(({ to, labelKey, end }) => (
          <NavLinkItem key={to} to={to} end={end}>
            {t(labelKey)}
          </NavLinkItem>
        ))}
      </Box>

      <Box
        sx={{
          gridArea: 'controls',
          display: { xs: 'none', md: 'flex' },
          alignItems: 'center',
          gap: 5
        }}
      >
        <ThemeSwitchStub />
        <LanguageSelectorStub />
      </Box>

      <MobileMenu id={menuId} open={open} onClose={closeMenu} navbarHeight={NAVBAR_HEIGHT} />
    </Box>
  );
}
