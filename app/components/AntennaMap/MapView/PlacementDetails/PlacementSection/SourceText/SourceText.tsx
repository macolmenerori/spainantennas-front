import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { linkify } from '@/lib/format';

const CLAMP_LINES = 3;

interface SourceTextProps {
  text: string;
}

/**
 * Where a placement's data comes from: free text, clamped to 3 lines with a Show more
 * toggle when it overflows. http(s) URLs in it become links that open in a new tab.
 */
export function SourceText({ text }: SourceTextProps): React.JSX.Element {
  const { t } = useTranslation();
  const theme = useTheme();
  const textId = useId();
  const textRef = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);

  // Measure while clamped: the toggle is only needed when the text is cut. Re-measure
  // when the width changes (rotation, the sheet vs. the popup).
  useLayoutEffect(() => {
    const element = textRef.current;
    if (!element || expanded) return;

    function measure(): void {
      if (element) setOverflows(element.scrollHeight > element.clientHeight + 1);
    }

    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [text, expanded]);

  return (
    <Box>
      <Typography
        variant="fine"
        component="h3"
        sx={{
          display: 'block',
          mb: 1,
          fontWeight: 500,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: 'text.secondary'
        }}
      >
        {t('details.source')}
      </Typography>
      <Typography
        ref={textRef}
        id={textId}
        variant="fine"
        component="p"
        sx={{
          m: 0,
          color: 'text.secondary',
          overflowWrap: 'anywhere',
          ...(!expanded && {
            display: '-webkit-box',
            WebkitLineClamp: CLAMP_LINES,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          })
        }}
      >
        {linkify(text).map((segment) =>
          segment.type === 'link' ? (
            <Box
              component="a"
              key={segment.start}
              href={segment.text}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ color: 'primary.main' }}
            >
              {segment.text}
            </Box>
          ) : (
            <React.Fragment key={segment.start}>{segment.text}</React.Fragment>
          )
        )}
      </Typography>
      {(overflows || expanded) && (
        <ButtonBase
          onClick={() => setExpanded((wasExpanded) => !wasExpanded)}
          aria-expanded={expanded}
          aria-controls={textId}
          sx={{
            ...theme.typography.fine,
            mt: 1,
            color: 'primary.main',
            fontWeight: 500,
            '&:hover': { textDecoration: 'underline' },
            '&.Mui-focusVisible': {
              outline: `2px solid ${theme.palette.primary.main}`,
              outlineOffset: 2
            }
          }}
        >
          {expanded ? t('details.showLess') : t('details.showMore')}
        </ButtonBase>
      )}
    </Box>
  );
}
