import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '../i18n/locales';
import { validateReactions } from './text';
import { parsePostId, postAlternates } from './post-ids';

export type Post = CollectionEntry<'posts'>;
export const postSlug = (post: Post) => parsePostId(post.id).slug;

/** Published posts of every locale. */
export async function getAllPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  const issues = new Set<string>();
  for (const post of posts) {
    const { locale } = parsePostId(post.id);
    validateReactions(post.body ?? '');
    const key = `${locale}:${post.data.issue}`;
    if (issues.has(key)) throw new Error(`Duplicate issue in ${locale}: ${post.data.issue}`);
    issues.add(key);
  }
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Published posts of one locale, newest first. */
export async function getPosts(locale: Locale): Promise<Post[]> {
  return (await getAllPosts()).filter(post => parsePostId(post.id).locale === locale);
}

export async function translationsOf(post: Post) {
  return postAlternates(postSlug(post), (await getAllPosts()).map(entry => entry.id));
}

export async function postStaticPaths(locale: Locale) {
  return (await getPosts(locale)).map(post => ({ params: { id: postSlug(post) }, props: { post } }));
}
