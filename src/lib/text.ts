import { MASCOT, type MascotReaction } from '../config/site';
import { LOCALE_INFO, type Locale } from '../i18n/locales';

export const upper = (value: string, locale: Locale) => value.toLocaleUpperCase(locale);
export const lower = (value: string, locale: Locale) => value.toLocaleLowerCase(locale);
const format = (locale: Locale, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(LOCALE_INFO[locale].tag, { ...options, timeZone: 'UTC' });
/** tr: 24 Kasım 2026, en: November 24, 2026 */
export const formatDate = (date: Date, locale: Locale) => format(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(date);
/** tr: 24 Kasım, en: November 24 */
export const formatDayMonth = (date: Date, locale: Locale) => format(locale, { day: 'numeric', month: 'long' }).format(date);
/** tr: Kasım 2026, en: November 2026 */
export const formatMonth = (date: Date, locale: Locale) => format(locale, { month: 'long', year: 'numeric' }).format(date);
export function readingTime(body: string): number {
  const text = body.replace(/^import .*$/gm, '').replace(/```[\s\S]*?```/g, '').replace(/<[^>]+>/g, '').replace(/[#*_`{}[\]()]/g, ' ');
  return Math.max(1, Math.ceil((text.match(/\S+/g)?.length ?? 0) / 200));
}
export function selectMascot(reaction: MascotReaction | undefined, files: readonly string[]): string {
  const name = reaction && MASCOT.images.reactions[reaction];
  return name && files.includes(name) ? name : MASCOT.images.base;
}
export function validateReactions(body: string): void {
  if ((body.match(/<MaskotTepki\b/g)?.length ?? 0) > 2) throw new Error('Each article may contain at most two MaskotTepki components.');
}
