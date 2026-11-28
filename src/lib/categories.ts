import { CATEGORIES } from '../config/site';

export const categories = CATEGORIES;
export type Category = typeof categories[number]['key'];
export const levelKeys = ['baslangic', 'orta', 'ileri'] as const;
export type Level = typeof levelKeys[number];
export const categoryFor = (key: Category) => categories.find(category => category.key === key)!;
export const categoryStaticPaths = () => categories.map(category => ({ params: { slug: category.urlSlug }, props: { category } }));

/** Category colours as classes, so pages need no inline style attributes. */
export function categoryCss(list: readonly { urlSlug: string; color: string }[] = categories): string {
  return list.map(({ urlSlug, color }) => {
    if (!/^[a-z0-9-]+$/.test(urlSlug)) throw new Error(`Invalid category slug: ${urlSlug}`);
    if (!/^#[\da-fA-F]{6}$/.test(color)) throw new Error(`Category colour must be a six-digit hex value: ${color}`);
    return `.category-${urlSlug}{--category:${color}}\n`;
  }).join('');
}
