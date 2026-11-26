import { initReactI18next } from 'react-i18next';

import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';
import es from './locales/es.json';

/** Supported languages, in the order the selector shows them (DESIGN.md §6.5). */
export const LANGUAGES = ['es', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];

const STORAGE_KEY = 'spainantennas:lang';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      es: { translation: es }
    },
    // Fixed initial language so prerendered HTML and the first client render match.
    // The real language is detected after hydration (see root.tsx Layout), by calling
    // `i18n.changeLanguage()` with no argument, which runs the detector.
    lng: 'es',
    fallbackLng: 'en',
    supportedLngs: ['en', 'es'],
    load: 'languageOnly',
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: STORAGE_KEY,
      // No automatic caching: every changeLanguage call would persist, including the
      // fixed initial 'es', overwriting the user's stored choice. Only explicit choices
      // are persisted, via setLanguage.
      caches: []
    },
    interpolation: {
      escapeValue: false
    },
    react: {
      useSuspense: false
    }
  });

/** Switches the language and persists it as the user's explicit choice. */
export async function setLanguage(lng: Language): Promise<void> {
  // Persist first, so any detection that runs during the change already sees the choice.
  try {
    localStorage.setItem(STORAGE_KEY, lng);
  } catch {
    // Storage can be unavailable (private mode, blocked site data). The choice then
    // lasts only for this session.
  }
  await i18n.changeLanguage(lng);
}

export default i18n;
