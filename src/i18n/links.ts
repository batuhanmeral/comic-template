import { DEFAULT_LOCALE, LOCALES, localizePath, type Locale } from './locales';

/** URL paths of the same page in each locale that has it. */
export type Alternates = Partial<Record<Locale, string>>;

/** Alternates for a page that exists in every locale. */
export const localeAlternates = (path: string): Alternates =>
  Object.fromEntries(LOCALES.map(locale => [locale, localizePath(locale, path)]));

/** Where the language switcher points: the translation, or the other locale's home page. */
export function switcherTarget(current: Locale, alternates: Alternates) {
  const locale = LOCALES.find(candidate => candidate !== current)!;
  const translation = alternates[locale];
  return { locale, href: translation ?? localizePath(locale, '/'), translated: Boolean(translation) };
}

/** hreflang links for translated pages, with x-default pointing at the default locale. */
export function hreflangLinks(alternates: Alternates, site: string) {
  const present = LOCALES.filter(locale => alternates[locale]);
  if (present.length < 2) return [];
  const links = present.map(locale => ({ hreflang: locale as string, href: new URL(alternates[locale]!, site).href }));
  if (alternates[DEFAULT_LOCALE]) links.push({ hreflang: 'x-default', href: new URL(alternates[DEFAULT_LOCALE], site).href });
  return links;
}
