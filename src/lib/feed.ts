import rss from '@astrojs/rss';
import { getPosts } from './posts';
import { parsePostId, postPath } from './post-ids';
import { MASCOT, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '../config/site';
import { LOCALE_INFO, localizePath, type Locale } from '../i18n/locales';

const escapeXml = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** RSS feed with the published posts of one locale. */
export async function feed(locale: Locale) {
  const creator = escapeXml(MASCOT.name[locale]);
  return rss({
    title: SITE_NAME[locale],
    description: SITE_DESCRIPTION[locale],
    site: new URL(localizePath(locale, '/'), SITE_URL).href,
    xmlns: { dc: 'http://purl.org/dc/elements/1.1/' },
    items: (await getPosts(locale)).map(post => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.summary,
      link: postPath(locale, parsePostId(post.id).slug),
      customData: `<dc:creator>${creator}</dc:creator>`,
    })),
    customData: `<language>${LOCALE_INFO[locale].rss}</language>`,
  });
}
