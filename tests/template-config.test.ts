import { expect, it, vi } from 'vitest';
import { categories, categoryFor } from '../src/lib/categories';
import { postSchema } from '../src/lib/schema';
import { selectMascot } from '../src/lib/text';

vi.mock('../src/config/site', () => ({
  CATEGORIES: [{ key: 'notes', name: { tr: 'Notlar', en: 'Notes' }, urlSlug: 'field-notes', color: '#112233' }],
  MASCOT: { images: { base: 'new.png', reactions: { alarm: 'surprise.png' } } },
}));

it('uses the configured category for lookup and frontmatter validation', () => {
  expect(categories).toHaveLength(1);
  expect(categoryFor('notes' as Parameters<typeof categoryFor>[0])).toEqual({
    key: 'notes', name: { tr: 'Notlar', en: 'Notes' }, urlSlug: 'field-notes', color: '#112233',
  });
  expect(postSchema.shape.category.safeParse('notes').success).toBe(true);
  expect(postSchema.shape.category.safeParse('linux').success).toBe(false);
});

it('selects the configured reaction or falls back to the configured main image', () => {
  expect(selectMascot('alarm', ['new.png', 'surprise.png'])).toBe('surprise.png');
  expect(selectMascot('alarm', ['new.png'])).toBe('new.png');
});

it('generates category colour classes and rejects unsafe values', async () => {
  const { categoryCss } = await import('../src/lib/categories');
  expect(categoryCss()).toBe('.category-field-notes{--category:#112233}\n');
  expect(() => categoryCss([{ urlSlug: 'x', color: 'red;}body{display:none' }])).toThrow(/colour/);
  expect(() => categoryCss([{ urlSlug: 'a b', color: '#112233' }])).toThrow(/slug/);
});
