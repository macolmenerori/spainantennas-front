import i18n, { setLanguage } from '@/i18n';

import en from './locales/en.json';
import es from './locales/es.json';

const STORAGE_KEY = 'spainantennas:lang';

/** Flattens nested translation objects into dot-separated keys. */
function flattenKeys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) =>
    typeof value === 'object' && value !== null
      ? flattenKeys(value as object, `${prefix}${key}.`)
      : [`${prefix}${key}`]
  );
}

function stubNavigatorLanguage(lng: string): void {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue([lng]);
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(lng);
}

describe('i18n', () => {
  afterEach(async () => {
    vi.restoreAllMocks();
    await i18n.changeLanguage('en');
  });

  it('has the same keys in es.json as in en.json', () => {
    expect(flattenKeys(es).sort()).toEqual(flattenKeys(en).sort());
  });

  describe('setLanguage', () => {
    it('switches the language and persists the choice', async () => {
      await setLanguage('es');

      expect(i18n.resolvedLanguage).toBe('es');
      expect(localStorage.getItem(STORAGE_KEY)).toBe('es');
    });
  });

  it('does not persist languages that were not explicitly chosen', async () => {
    await i18n.changeLanguage('es');
    stubNavigatorLanguage('es-ES');
    await i18n.changeLanguage();

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  describe('detection (changeLanguage without argument)', () => {
    it('prefers the stored choice over the browser language', async () => {
      localStorage.setItem(STORAGE_KEY, 'es');
      stubNavigatorLanguage('en-US');

      await i18n.changeLanguage();

      expect(i18n.resolvedLanguage).toBe('es');
    });

    it('uses the browser language when nothing is stored', async () => {
      stubNavigatorLanguage('es-ES');

      await i18n.changeLanguage();

      expect(i18n.resolvedLanguage).toBe('es');
    });

    it('falls back to English for an unsupported browser language', async () => {
      await i18n.changeLanguage('es');
      stubNavigatorLanguage('fr-FR');

      await i18n.changeLanguage();

      expect(i18n.resolvedLanguage).toBe('en');
    });
  });
});
