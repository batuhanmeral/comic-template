/** Supported interface languages. The first entry is the default and has no URL prefix. */
export const LOCALES = ['tr', 'en'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = LOCALES[0];

/** Language tags for HTML, Open Graph, JSON-LD, RSS and Intl formatting. */
export const LOCALE_INFO: Record<Locale, { name: string; tag: string; og: string; rss: string }> = {
  tr: { name: 'Türkçe', tag: 'tr-TR', og: 'tr_TR', rss: 'tr-tr' },
  en: { name: 'English', tag: 'en-US', og: 'en_US', rss: 'en-us' },
};

/** Passed to Astro's built-in i18n routing in astro.config.mjs. */
export const ASTRO_I18N = {
  defaultLocale: DEFAULT_LOCALE,
  locales: [...LOCALES],
  routing: { prefixDefaultLocale: false },
};

export const isLocale = (value: unknown): value is Locale => LOCALES.includes(value as Locale);

/** Turns a locale-neutral path such as `/archive/` into the URL path for a locale. */
export function localizePath(locale: Locale, path: string): string {
  if (!path.startsWith('/')) throw new Error(`Paths must start with "/": ${path}`);
  return locale === DEFAULT_LOCALE ? path : `/${locale}${path}`;
}

/** Splits a URL path into its locale and the locale-neutral path. */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const [, first, ...rest] = pathname.split('/');
  if (first !== DEFAULT_LOCALE && isLocale(first)) return { locale: first, path: `/${rest.join('/')}` };
  return { locale: DEFAULT_LOCALE, path: pathname };
}

/** Reads the locale Astro computed for the current page. */
export const pageLocale = (current: string | undefined): Locale => (isLocale(current) ? current : DEFAULT_LOCALE);
