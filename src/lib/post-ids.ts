import { LOCALES, isLocale, localizePath, type Locale } from '../i18n/locales';
import type { Alternates } from '../i18n/links';

/**
 * Posts live in one folder per locale: `src/content/posts/<locale>/<slug>.mdx`.
 * Translations share the same file name.
 */
export function parsePostId(id: string): { locale: Locale; slug: string } {
  const [locale, ...rest] = id.split('/');
  if (!isLocale(locale) || !rest.length) {
    throw new Error(`Post "${id}" must be inside a locale folder: ${LOCALES.map(l => `posts/${l}/`).join(', ')}`);
  }
  return { locale, slug: rest.join('/') };
}

export const postPath = (locale: Locale, slug: string) => localizePath(locale, `/post/${slug}/`);

/** Paths of every published translation of a post. */
export function postAlternates(slug: string, ids: readonly string[]): Alternates {
  const alternates: Alternates = {};
  for (const id of ids) {
    const post = parsePostId(id);
    if (post.slug === slug) alternates[post.locale] = postPath(post.locale, slug);
  }
  return Object.fromEntries(LOCALES.filter(l => alternates[l]).map(l => [l, alternates[l]]));
}
