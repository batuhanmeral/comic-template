import { z } from 'zod';
import type { Locale } from '../i18n/locales';
import { fill, t } from '../i18n/ui';

const panelSchema = z.object({
  caption: z.string().min(1),
  code: z.string().min(1).optional(),
  dialogue: z.string().min(1).optional(),
  effect: z.string().min(1).optional(),
}).strict();

export const stripSchema = z.tuple([panelSchema, panelSchema, panelSchema]);

type ComicPanel = z.infer<typeof panelSchema>;
interface FeaturedPost {
  issue: number;
  title: string;
  summary: string;
  strip?: readonly [ComicPanel, ComicPanel, ComicPanel];
}

export function comicPanels(post: FeaturedPost, locale: Locale): readonly [ComicPanel, ComicPanel, ComicPanel] {
  const copy = t(locale).comic;
  return post.strip ?? [
    { caption: fill(copy.issue, { n: post.issue }), effect: copy.newIssue },
    { caption: post.title },
    { caption: post.summary, effect: copy.end },
  ];
}
