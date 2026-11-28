import { expect, it, vi } from 'vitest';
import { MASCOT } from '../src/config/site';
import { GET } from '../src/pages/rss.xml';
import { GET as GET_EN } from '../src/pages/en/rss.xml';
import { SITE_URL } from '../src/config/site';
import { assertAsciiRoute } from '../scripts/route-audit.mjs';
import { comicPanels } from '../src/lib/comic';

vi.mock('../src/lib/posts', () => ({
  getPosts: async (locale: string) => [{
    id: `${locale}/example`,
    data: locale === 'en'
      ? { title: 'Permission & safety', summary: 'Short summary', date: new Date('2026-11-26T00:00:00Z') }
      : { title: 'İzin & güvenlik', summary: 'Kısa açıklama', date: new Date('2026-11-26T00:00:00Z') },
  }],
}));

it('generates an RSS item with a post URL and no invalid author element', async () => {
  const xml = await (await GET()).text();
  const item = xml.match(/<item>([\s\S]*?)<\/item>/)?.[1];
  expect(item).toContain('<title>İzin &amp; güvenlik</title>');
  expect(item).toMatch(/<link>https:\/\/[^/]+\/post\/example\/<\/link>/);
  expect(xml).toContain('xmlns:dc="http://purl.org/dc/elements/1.1/"');
  expect(item).toContain(`<dc:creator>${MASCOT.name.tr.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</dc:creator>`);
  expect(item).not.toMatch(/<author(?:\s|>)/);
  expect(xml).toContain('<language>tr-tr</language>');
  expect(xml).toContain('<title>Comic Template</title>');
  expect(xml).toContain(`<link>${SITE_URL}/</link>`);
});

it('generates a separate English feed under /en/', async () => {
  const xml = await (await GET_EN()).text();
  const item = xml.match(/<item>([\s\S]*?)<\/item>/)?.[1];
  expect(item).toContain('<title>Permission &amp; safety</title>');
  expect(item).toContain(`<link>${SITE_URL}/en/post/example/</link>`);
  expect(item).toContain(`<dc:creator>${MASCOT.name.en}</dc:creator>`);
  expect(xml).toContain('<language>en-us</language>');
  expect(xml).toContain('<title>Comic Template</title>');
  expect(xml).toContain(`<link>${SITE_URL}/en/</link>`);
  expect(xml).not.toContain('İzin');
});

it.each(['/archive/', '/category/guides/', '/post/template-guide/index.html'])('accepts an ASCII route %s', route => {
  expect(() => assertAsciiRoute(route)).not.toThrow();
});

it.each(['/hakkında/', '/hakk%C4%B1nda/'])('rejects a non-ASCII route %s', route => {
  expect(() => assertAsciiRoute(route)).toThrow(/Non-ASCII route/);
});

it('builds a fallback strip from the newly featured issue', () => {
  const featured = { issue: 99, title: 'Yetki sınırları', summary: 'İzinleri nasıl sınırlarız?' };
  const panels = comicPanels(featured, 'tr');
  expect(panels).toHaveLength(3);
  expect(panels.map(panel => panel.caption)).toEqual(expect.arrayContaining([featured.title, featured.summary]));
  expect(panels.map(panel => panel.caption).join(' ')).toContain('#99');
  expect(comicPanels(featured, 'en')[0]).toEqual({ caption: 'Issue #99', effect: 'NEW ISSUE!' });
});

it('uses only the featured issue’s custom captions when available', () => {
  const strip = [{ caption: 'Birinci kare' }, { caption: 'İkinci kare' }, { caption: 'Üçüncü kare' }] as const;
  expect(comicPanels({ issue: 42, title: 'Başlık', summary: 'Özet', strip }, 'tr')).toEqual(strip);
});
