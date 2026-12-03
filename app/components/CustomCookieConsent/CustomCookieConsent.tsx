import React from 'react';
import { CookieConsent } from 'react-cookie-consent';
import { useTranslation } from 'react-i18next';

import Button from '@mui/material/Button';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

/** Name of the cookie that stores the user's choice (`true` = accepted, `false` = declined). */
export const COOKIE_CONSENT_NAME = 'spainantennasCookieConsent';

/**
 * Bottom cookie banner: message on the left, Decline and Accept on the right (below `md`
 * the buttons drop to their own row). Both buttons only hide the banner and store the
 * choice in a cookie; nothing else depends on it.
 *
 * The library shows the banner only after mount (it reads the cookie in
 * `componentDidMount`), so it never reaches the prerendered HTML and `useMediaQuery` is safe.
 */
export function CustomCookieConsent(): React.JSX.Element {
  const { t } = useTranslation();
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  const sidePadding = isDesktop ? 24 : 16;

  const buttonSx = {
    ...theme.typography.label,
    minHeight: 44,
    px: 4,
    borderRadius: `${theme.sa.radii.md}px`
  };

  return (
    <CookieConsent
      location="bottom"
      cookieName={COOKIE_CONSENT_NAME}
      expires={150}
      enableDeclineButton
      disableButtonStyles
      ButtonComponent={Button}
      buttonText={t('cookies.accept')}
      declineButtonText={t('cookies.decline')}
      ariaAcceptLabel={t('cookies.accept')}
      ariaDeclineLabel={t('cookies.decline')}
      customButtonProps={{
        variant: 'contained',
        color: 'primary',
        disableElevation: true,
        sx: buttonSx
      }}
      customDeclineButtonProps={{
        variant: 'outlined',
        sx: {
          ...buttonSx,
          color: 'text.secondary',
          borderColor: 'divider',
          '&:hover': { borderColor: 'divider', bgcolor: 'action.hover' }
        }
      }}
      customButtonWrapperAttributes={{
        style: { display: 'flex', gap: theme.spacing(2), marginLeft: 'auto' }
      }}
      style={{
        boxSizing: 'border-box',
        flexWrap: isDesktop ? 'nowrap' : 'wrap',
        alignItems: 'center',
        gap: theme.spacing(isDesktop ? 4 : 3),
        background: theme.palette.background.paper,
        color: theme.palette.text.primary,
        boxShadow: theme.sa.shadowFloat,
        zIndex: theme.sa.z.popover,
        paddingTop: theme.spacing(4),
        paddingBottom: `calc(${theme.spacing(4)} + env(safe-area-inset-bottom))`,
        paddingLeft: `calc(${sidePadding}px + env(safe-area-inset-left))`,
        paddingRight: `calc(${sidePadding}px + env(safe-area-inset-right))`
      }}
      contentStyle={{
        ...theme.typography.bodySm,
        color: theme.palette.text.secondary,
        flex: isDesktop ? '1 1 0' : '1 1 100%',
        minWidth: 0,
        margin: 0
      }}
    >
      {t('cookies.message')}
    </CookieConsent>
  );
}
