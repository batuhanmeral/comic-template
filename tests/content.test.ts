import { describe, expect, it } from 'vitest';
import { readingTime, formatDate, upper, lower, selectMascot, validateReactions } from '../src/lib/text';
import { categories } from '../src/lib/categories';
import { MASCOT } from '../src/config/site';
import { postSchema } from '../src/lib/schema';
const valid = { title:'İzinli test', issue:42, date:'2026-11-24', category:categories[0].key, level:'baslangic', prerequisites:[], summary:'Yerel ortamda güvenli bir test.', tags:['linux'], draft:false };
describe('Turkish text', () => {
  it('calculates reading time with a minimum of one minute', () => { expect(readingTime('')).toBe(1); expect(readingTime('kelime '.repeat(401))).toBe(3); });
  it('ignores MDX imports, markup and fenced code', () => { expect(readingTime('import X from "x";\n```js\n'+'code '.repeat(900)+'\n```\n<MaskotTepki yazi="merhaba" />\nMerhaba.')).toBe(1); });
  it('formats dates without timezone drift', () => { expect(formatDate(new Date('2026-11-24T23:00:00Z'), 'tr')).toBe('24 Kasım 2026'); });
  it('uses dotted and dotless Turkish casing', () => { expect(upper('siber güvenliği', 'tr')).toBe('SİBER GÜVENLİĞİ'); expect(lower('IŞIK İZİ', 'tr')).toBe('ışık izi'); });
});
describe('Mascot build-time fallback', () => {
  it('uses the main image for every missing reaction', () => { for(const name of ['saskin','dusunceli','alarm','mutlu','uykulu','zafer','yaziyor','facepalm'] as const) expect(selectMascot(name, [MASCOT.images.base])).toBe(MASCOT.images.base); });
  it('uses an existing reaction', () => expect(selectMascot('alarm',[MASCOT.images.base,MASCOT.images.reactions.alarm])).toBe(MASCOT.images.reactions.alarm));
  it('rejects more than two reactions per article', () => { expect(()=>validateReactions('<MaskotTepki />'.repeat(3))).toThrow(); expect(()=>validateReactions('<MaskotTepki />'.repeat(2))).not.toThrow(); });
});
describe('post schema and metadata', () => {
  it('has unique category keys and URL slugs', () => {
    expect(new Set(categories.map(category => category.key)).size).toBe(categories.length);
    expect(new Set(categories.map(category => category.urlSlug)).size).toBe(categories.length);
  });
  it('parses valid posts and coerces dates', () => expect(postSchema.parse(valid).date).toBeInstanceOf(Date));
  it.each([{category:'unknown'},{level:'expert'},{issue:0},{date:'bad'},{author:'a person'},{draft:'false'},{series:{name:'Test',order:0}}])('rejects invalid fields: %j', patch => expect(postSchema.safeParse({...valid,...patch}).success).toBe(false));
});
