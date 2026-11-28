import type { APIRoute } from 'astro';
import { COPY, SITE_DESCRIPTION } from '../config/site';
import type { Locale } from '../i18n/locales';
import { categoryFor } from './categories';
import { renderOg } from './og';
import { getPosts, postSlug, type Post } from './posts';

const png = (data: Uint8Array) => new Response(new Uint8Array(data), { headers: { 'Content-Type': 'image/png' } });

export const ogPostPaths = async (locale: Locale) =>
  (await getPosts(locale)).map(post => ({ params: { id: postSlug(post) }, props: { post } }));

export const ogPostResponse = (locale: Locale): APIRoute => async ({ props }) => {
  const { post } = props as { post: Post };
  const category = categoryFor(post.data.category);
  return png(await renderOg(post.data.title, post.data.issue, category.name[locale], category.color, locale));
};

export const ogSiteResponse = (locale: Locale): APIRoute => async () =>
  png(await renderOg(COPY[locale].hero.headline, 0, SITE_DESCRIPTION[locale], '#F26B2A', locale));
