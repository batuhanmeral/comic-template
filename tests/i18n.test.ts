import { describe, expect, it } from 'vitest';
import { ASTRO_I18N, DEFAULT_LOCALE, LOCALES, localizePath, splitLocale } from '../src/i18n/locales';
import { hreflangLinks, localeAlternates, switcherTarget } from '../src/i18n/links';
import { fill, plural, ui } from '../src/i18n/ui';
import { formatDate, formatDayMonth, formatMonth, lower, upper } from '../src/lib/text';
import { parsePostId, postAlternates } from '../src/lib/post-ids';
import { CATEGORIES, COPY, MASCOT, SITE_DESCRIPTION, SITE_NAME } from '../src/config/site';
import { assertAsciiRoute } from '../scripts/route-audit.mjs';

type Tree = { [key: string]: string | Tree | readonly unknown[] };
function leaves(tree: Tree, prefix = ''): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out.set(path, value);
    else if (Array.isArray(value)) value.forEach((item, index) => {
      if (typeof item === 'string') out.set(`${path}.${index}`, item);
      else leaves(item as Tree, `${path}.${index}`).forEach((v, k) => out.set(k, v));
    });
    else leaves(value as Tree, path).forEach((v, k) => out.set(k, v));
  }
  return out;
}
const placeholders = (value: string) => [...value.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort();

describe('locale routing', () => {
  it('keeps Turkish unprefixed and puts English under /en/', () => {
    expect(DEFAULT_LOCALE).toBe('tr');
    expect([...LOCALES]).toEqual(['tr', 'en']);
    expect(ASTRO_I18N).toEqual({ defaultLocale: 'tr', locales: ['tr', 'en'], routing: { prefixDefaultLocale: false } });
    expect(localizePath('tr', '/archive/')).toBe('/archive/');
    expect(localizePath('en', '/archive/')).toBe('/en/archive/');
    expect(localizePath('en', '/')).toBe('/en/');
    expect(() => localizePath('en', 'archive/')).toThrow();
  });
  it.each([
    ['/', 'tr', '/'],
    ['/archive/', 'tr', '/archive/'],
    ['/en/', 'en', '/'],
    ['/en', 'en', '/'],
    ['/en/post/template-guide/', 'en', '/post/template-guide/'],
    ['/english-notes/', 'tr', '/english-notes/'],
    ['/tr/archive/', 'tr', '/tr/archive/'],
  ])('splits %s into locale %s and path %s', (pathname, locale, path) => {
    expect(splitLocale(pathname)).toEqual({ locale, path });
  });
  it.each(['/en/', '/en/archive/', '/en/about/', '/en/category/guides/', '/en/post/template-guide/', '/en/rss.xml', '/en/og/site.png'])('produces an ASCII English route %s', route => {
    expect(() => assertAsciiRoute(route)).not.toThrow();
  });
});

describe('dictionaries', () => {
  const tr = leaves(ui.tr as unknown as Tree);
  const en = leaves(ui.en as unknown as Tree);
  it('defines every key in both locales', () => {
    expect([...en.keys()].sort()).toEqual([...tr.keys()].sort());
    expect(tr.size).toBeGreaterThan(80);
  });
  it('has no empty strings and the same placeholders in both locales', () => {
    for (const [key, value] of tr) {
      expect(value.trim(), `tr.${key}`).not.toBe('');
      expect(en.get(key)!.trim(), `en.${key}`).not.toBe('');
      expect(placeholders(en.get(key)!), key).toEqual(placeholders(value));
    }
  });
  it('uses Comic Template as the default site name in both locales', () => {
    expect(SITE_NAME).toEqual({ tr: 'Comic Template', en: 'Comic Template' });
  });
  it('localizes per-locale config texts in both locales', () => {
    for (const locale of LOCALES) {
      expect(SITE_DESCRIPTION[locale]).toBeTruthy();
      expect(MASCOT.name[locale]).toBeTruthy();
      expect(MASCOT.alt[locale]).toBeTruthy();
      for (const category of CATEGORIES) expect(category.name[locale], category.key).toBeTruthy();
    }
    expect([...leaves(COPY.en as unknown as Tree).keys()].sort()).toEqual([...leaves(COPY.tr as unknown as Tree).keys()].sort());
  });
  it('fills placeholders and chooses plural forms', () => {
    expect(fill('{n} dakika', { n: 3 })).toBe('3 dakika');
    expect(() => fill('{n} min', {})).toThrow(/n/);
    expect(plural('en', ui.en.archive.count, 1)).toBe('1 issue');
    expect(plural('en', ui.en.archive.count, 3)).toBe('3 issues');
    expect(plural('tr', ui.tr.archive.count, 3)).toBe('3 sayı');
  });
  it('translates level names', () => {
    expect(ui.tr.levels.ileri).toBe('İleri');
    expect(ui.en.levels).toEqual({ baslangic: 'Beginner', orta: 'Intermediate', ileri: 'Advanced' });
  });
});

describe('dates and casing per locale', () => {
  const date = new Date('2026-11-24T23:00:00Z');
  it('formats full dates without timezone drift', () => {
    expect(formatDate(date, 'tr')).toBe('24 Kasım 2026');
    expect(formatDate(date, 'en')).toBe('November 24, 2026');
  });
  it('formats archive days and months', () => {
    expect(formatDayMonth(date, 'tr')).toBe('24 Kasım');
    expect(formatDayMonth(date, 'en')).toBe('November 24');
    expect(formatMonth(date, 'tr')).toBe('Kasım 2026');
    expect(formatMonth(date, 'en')).toBe('November 2026');
  });
  it('uses locale-specific casing', () => {
    expect(upper('iz', 'tr')).toBe('İZ');
    expect(upper('iz', 'en')).toBe('IZ');
    expect(lower('IŞIK', 'tr')).toBe('ışık');
    expect(lower('ISLAND', 'en')).toBe('island');
  });
});

describe('language switcher and alternates', () => {
  const both = localeAlternates('/archive/');
  it('links to the equivalent page in the other locale', () => {
    expect(both).toEqual({ tr: '/archive/', en: '/en/archive/' });
    expect(switcherTarget('tr', both)).toEqual({ locale: 'en', href: '/en/archive/', translated: true });
    expect(switcherTarget('en', both)).toEqual({ locale: 'tr', href: '/archive/', translated: true });
  });
  it('falls back to the other home page when no translation exists', () => {
    expect(switcherTarget('tr', { tr: '/post/only-tr/' })).toEqual({ locale: 'en', href: '/en/', translated: false });
    expect(switcherTarget('en', { en: '/en/post/only-en/' })).toEqual({ locale: 'tr', href: '/', translated: false });
  });
  it('emits absolute hreflang links with x-default for translated pages only', () => {
    expect(hreflangLinks(both, 'https://example.com')).toEqual([
      { hreflang: 'tr', href: 'https://example.com/archive/' },
      { hreflang: 'en', href: 'https://example.com/en/archive/' },
      { hreflang: 'x-default', href: 'https://example.com/archive/' },
    ]);
    expect(hreflangLinks({ en: '/en/post/only-en/' }, 'https://example.com')).toEqual([]);
  });
});

describe('post ids', () => {
  it('reads the locale from the content folder', () => {
    expect(parsePostId('tr/template-guide')).toEqual({ locale: 'tr', slug: 'template-guide' });
    expect(parsePostId('en/template-guide')).toEqual({ locale: 'en', slug: 'template-guide' });
    expect(() => parsePostId('template-guide')).toThrow(/locale folder/);
    expect(() => parsePostId('de/template-guide')).toThrow(/locale folder/);
  });
  it('pairs translations by file name', () => {
    const ids = ['tr/a', 'en/a', 'tr/b'];
    expect(postAlternates('a', ids)).toEqual({ tr: '/post/a/', en: '/en/post/a/' });
    expect(postAlternates('b', ids)).toEqual({ tr: '/post/b/' });
  });
});
