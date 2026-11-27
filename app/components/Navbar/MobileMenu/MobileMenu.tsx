import React, { useId } from 'react';
import { useTranslation } from 'react-i18next';

import Backdrop from '@mui/material/Backdrop';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import { alpha, useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { LanguageSelector } from '@/components/Navbar/LanguageSelector/LanguageSelector';
import { NAV_LINKS, NavLinkItem } from '@/components/Navbar/NavLinkItem/NavLinkItem';
import { ThemeSwitchStub } from '@/components/Navbar/ThemeSwitchStub/ThemeSwitchStub';

interface MobileMenuProps {
  id: string;
  open: boolean;
  onClose: () => void;
  /** CSS height of the navbar: the scrim starts below it so the toggle stays usable. */
  navbarHeight: string;
}

/**
 * Full-width panel that drops down under the navbar on small screens, over a dim scrim.
 * Disclosure pattern (not a modal): rendered inside the navbar, below the toggle button.
 */
export function MobileMenu({
  id,
  open,
  onClose,
  navbarHeight
}: MobileMenuProps): React.JSX.Element {
  const { t } = useTranslation();
  const theme = useTheme();
  const languageLabelId = useId();

  return (
    <>
      <Backdrop
        open={open}
        onClick={onClose}
        data-testid="mobile-menu-backdrop"
        sx={{
          position: 'fixed',
          top: navbarHeight,
          zIndex: 0,
          bgcolor: alpha(theme.palette.common.black, 0.35)
        }}
      />
      <Collapse
        in={open}
        unmountOnExit
        sx={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 1 }}
      >
        <Box
          id={id}
          sx={{
            bgcolor: 'background.paper',
            boxShadow: theme.sa.shadowFloat,
            py: 2,
            pb: 'calc(8px + env(safe-area-inset-bottom))',
            pl: 'env(safe-area-inset-left)',
            pr: 'env(safe-area-inset-right)'
          }}
        >
          <Box component="nav">
            {NAV_LINKS.map(({ to, labelKey, end }) => (
              <NavLinkItem key={to} to={to} end={end} layout="menu" onClick={onClose}>
                {t(labelKey)}
              </NavLinkItem>
            ))}
          </Box>
          <Divider sx={{ mx: 6, my: 2 }} />
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, px: 6 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', minHeight: 44 }}>
              <ThemeSwitchStub />
            </Box>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                minHeight: 44
              }}
            >
              <Typography id={languageLabelId} variant="control" sx={{ color: 'text.secondary' }}>
                {t('language')}
              </Typography>
              <LanguageSelector labelledBy={languageLabelId} />
            </Box>
          </Box>
        </Box>
      </Collapse>
    </>
  );
}
