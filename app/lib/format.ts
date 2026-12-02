import type { TFunction } from 'i18next';

import type { TransmitterTechnology } from '@/lib/types';

// Non-breaking space between a number and its unit, so "107.5 MHz" never wraps.
const NBSP = '\u00A0';

/** Shown for a missing value, such as the frequency of every DAB+ transmitter. */
export const NO_VALUE = '—';

/** UHF channel of a TV frequency: channel 21 is 474 MHz, and each channel is 8 MHz wide. */
export function tvChannel(frequencykHz: number): number {
  return Math.round((frequencykHz - 474000) / 8000 + 21);
}

function formatNumber(value: number, lng: string, maximumFractionDigits: number): string {
  return new Intl.NumberFormat(lng, { maximumFractionDigits, useGrouping: false }).format(value);
}

/**
 * Frequency as listeners know it: TV as its channel, FM and DAB+ in MHz, AM in kHz.
 * The API always sends kHz. Numbers follow the language (107.5 in EN, 107,5 in ES).
 */
export function formatFrequency(
  technology: TransmitterTechnology,
  frequencykHz: number | null,
  t: TFunction,
  lng: string
): string {
  if (frequencykHz === null) return NO_VALUE;

  switch (technology) {
    case 'TDT':
      return t('details.tvChannel', { channel: tvChannel(frequencykHz) });
    case 'FM':
      return `${formatNumber(frequencykHz / 1000, lng, 2)}${NBSP}MHz`;
    case 'DAB+':
      return `${formatNumber(frequencykHz / 1000, lng, 3)}${NBSP}MHz`;
    case 'AM-MW':
    case 'AM-LW':
      return `${formatNumber(frequencykHz, lng, 0)}${NBSP}kHz`;
  }
}

/**
 * Decimal degrees, 5 decimals (about 1 m), always with a dot, so the text can be pasted
 * into any map whatever the language.
 */
export function formatCoordinates(lat: number, lon: number): string {
  return `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
}

/** Altitude in whole meters, formatted for the language. */
export function formatAltitude(altM: number, lng: string): string {
  return `${new Intl.NumberFormat(lng, { maximumFractionDigits: 0 }).format(altM)}${NBSP}m`;
}

/**
 * Whether a text field holds the backend's "unknown" marker. Variants with a note, such
 * as "unknown (not stated by source)", count too.
 */
export function isUnknown(value: string): boolean {
  return /^unknown\b/i.test(value.trim());
}

/** A run of free text; `start` is its offset in the text (a stable React key). */
export interface TextSegment {
  type: 'text' | 'link';
  text: string;
  start: number;
}

const URL_PATTERN = /https?:\/\/[^\s<>"]+/g;
// Punctuation that ends a sentence rather than the URL.
const TRAILING_PUNCTUATION = /[.,;:!?)\]}'"]+$/;

/** Split free text into plain runs and http(s) URLs, so the URLs can become links. */
export function linkify(text: string): TextSegment[] {
  const segments: TextSegment[] = [];
  let last = 0;

  for (const match of text.matchAll(URL_PATTERN)) {
    const trailing = TRAILING_PUNCTUATION.exec(match[0])?.[0] ?? '';
    const url = match[0].slice(0, match[0].length - trailing.length);
    if (match.index > last) {
      segments.push({ type: 'text', text: text.slice(last, match.index), start: last });
    }
    segments.push({ type: 'link', text: url, start: match.index });
    last = match.index + url.length;
  }

  if (last < text.length) segments.push({ type: 'text', text: text.slice(last), start: last });
  return segments;
}
