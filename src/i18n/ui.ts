import type { Locale } from './locales';

/**
 * Interface strings for every locale. `{name}` style placeholders are filled with `fill()`.
 * Keep the same keys and placeholders in every locale; tests/i18n.test.ts checks this.
 */
const tr = {
  meta: { skip: 'İçeriğe geç', rssTitle: '{site} RSS beslemesi' },
  nav: {
    label: 'Ana menü',
    menu: 'Menü',
    blogs: 'Bloglar',
    allPosts: 'Tüm yazılar',
    archive: 'Arşiv',
    search: 'Sitede ara',
    newsletter: 'Bülten',
    switchTo: 'Bu sayfayı Türkçe oku',
    switchHome: 'Türkçe ana sayfaya git',
    home: '{site}, ana sayfa',
  },
  footer: { categories: 'Kategoriler', site: 'Site', siteLinks: 'Site bağlantıları', rss: 'RSS beslemesi', license: 'Lisans:' },
  home: {
    readLatest: 'Son sayıyı oku',
    browseArchive: 'Arşive göz at',
    weekly: 'HAFTANIN SAYISI',
    readFull: 'Sayının tamamını oku',
    latest: 'Son sayılar',
    filterLabel: 'Kategoriye göre süz',
    all: 'Tümü',
    empty: 'Henüz yayımlanmış bir sayı yok.',
    fullArchive: 'Arşivin tamamı',
  },
  archive: {
    title: 'Arşiv',
    description: 'Bütün sayılar. Konuya, seviyeye ve etikete göre yazıları keşfet.',
    eyebrow: 'BÜTÜN SAYILAR, TEK RAFTA',
    intro: 'Merak ettiğin konuyu seç. Bir sayı aç, birlikte kurcalayalım.',
    searchLabel: 'Yazılarda ara',
    searchPlaceholder: 'Bir konu, komut ya da fikir...',
    topic: 'Konu',
    level: 'Seviye',
    allLevels: 'Her seviye',
    count: { one: '{n} sayı', other: '{n} sayı' },
    searching: 'Dizin aranıyor...',
    matches: { one: '{n} arama eşleşmesi. Konu ve seviye süzgeçleri uygulanıyor.', other: '{n} arama eşleşmesi. Konu ve seviye süzgeçleri uygulanıyor.' },
    searchError: 'Arama dizini yüklenemedi. Aşağıdaki konu ve seviye süzgeçlerini kullanabilirsin.',
    emptyTitle: 'Bu rafta henüz bir sayı yok.',
    emptyText: 'Başka bir konu ya da seviye dene.',
    reset: 'Filtreleri temizle',
    series: 'Seriler',
    followRss: 'RSS ile takip et',
  },
  category: {
    description: '{name} üzerine çizgi roman tadında yazılar.',
    eyebrow: 'KONU DOSYASI',
    intro: 'Bu konudaki yazıları, notları ve örnekleri keşfet.',
  },
  post: {
    issue: 'SAYI #{n}',
    progress: 'Okuma ilerlemesi',
    details: 'Sayı künyesi',
    author: 'Yazan',
    date: 'Tarih',
    reading: 'Okuma',
    minutes: '{n} dakika',
    level: 'Seviye',
    prerequisites: 'Gerekenler',
    noPrerequisites: 'Merak yeterli.',
    contents: 'Bu sayıda',
    series: 'Seri',
    seriesOrder: '{name} · {n}. sayı',
    standalone: 'Bu sayı bağımsız okunabilir.',
    copy: 'Bağlantıyı kopyala',
    copied: 'Bağlantı kopyalandı',
    copyFallback: 'Adres çubuğundan kopyala',
    save: 'Kaydet',
    saved: 'Kaydedildi',
    saveFallback: 'Kaydetmek için yer imlerini kullan',
    next: 'Sıradaki sayılar',
  },
  card: { issue: 'Sayı #{n}', readingTime: '{n} dk okuma' },
  tags: { title: 'Etiketler' },
  comic: { strip: 'Sayı #{n}: {title}', issue: 'Sayı #{n}', newIssue: 'YENİ SAYI!', end: 'SAYI SONU!' },
  og: { issue: 'Sayı #{n}', by: 'Yazan: {name}' },
  notFound: {
    title: 'Sayı bulunamadı',
    eyebrow: '404 · ALARM!',
    heading: 'Bu sayı kayıp.',
    text: 'Bağlantı değişmiş olabilir. Bir sonraki macerayı arşivde bulabilirsin.',
    archive: 'Arşive dön',
    home: 'Ana sayfa',
  },
  newsletter: {
    burst: 'YENİ SAYI!',
    title: 'Yeni sayılar e-postana gelsin.',
    intro: 'Yeni bir yazı çıktığında e-posta al. Dilediğin zaman abonelikten ayrılabilirsin.',
    emailLabel: 'E-posta adresin',
    submit: 'Abone ol',
  },
  about: {
    topics: 'Yazdığım konular',
    contact: 'İletişime geç',
    principles: 'Nasıl yazıyorum?',
    disclosureTitle: 'Bir açık mı buldun?',
    disclosureText: 'Önce özel olarak haber ver. Kişisel veri toplamadan, erişimi genişletmeden ve hizmeti aksatmadan bulgunu paylaş.',
    email: 'E-posta:',
    pgpKey: 'PGP açık anahtarı',
    pgpFingerprint: 'PGP parmak izi:',
  },
  mdx: { short: 'Kısacası', checklist: 'Kontrol listesi' },
  levels: { baslangic: 'Başlangıç', orta: 'Orta', ileri: 'İleri' },
};

type Shape<T> = { [K in keyof T]: T[K] extends string ? string : Shape<T[K]> };
export type Dictionary = Shape<typeof tr>;
export type PluralForms = Dictionary['archive']['count'];

const en: Dictionary = {
  meta: { skip: 'Skip to content', rssTitle: '{site} RSS feed' },
  nav: {
    label: 'Main menu',
    menu: 'Menu',
    blogs: 'Blogs',
    allPosts: 'All posts',
    archive: 'Archive',
    search: 'Search the site',
    newsletter: 'Newsletter',
    switchTo: 'Read this page in English',
    switchHome: 'Go to the English home page',
    home: '{site}, home',
  },
  footer: { categories: 'Categories', site: 'Site', siteLinks: 'Site links', rss: 'RSS feed', license: 'License:' },
  home: {
    readLatest: 'Read the latest issue',
    browseArchive: 'Browse the archive',
    weekly: 'ISSUE OF THE WEEK',
    readFull: 'Read the full issue',
    latest: 'Latest issues',
    filterLabel: 'Filter by category',
    all: 'All',
    empty: 'No issues have been published yet.',
    fullArchive: 'Full archive',
  },
  archive: {
    title: 'Archive',
    description: 'Every issue. Explore posts by topic, level and tag.',
    eyebrow: 'EVERY ISSUE, ONE SHELF',
    intro: 'Pick a topic you are curious about. Open an issue and let us dig in together.',
    searchLabel: 'Search posts',
    searchPlaceholder: 'A topic, a command or an idea...',
    topic: 'Topic',
    level: 'Level',
    allLevels: 'Every level',
    count: { one: '{n} issue', other: '{n} issues' },
    searching: 'Searching the index...',
    matches: { one: '{n} search match. Topic and level filters apply.', other: '{n} search matches. Topic and level filters apply.' },
    searchError: 'The search index could not be loaded. You can still use the topic and level filters below.',
    emptyTitle: 'No issues on this shelf yet.',
    emptyText: 'Try another topic or level.',
    reset: 'Clear filters',
    series: 'Series',
    followRss: 'Follow with RSS',
  },
  category: {
    description: 'Comic-style posts about {name}.',
    eyebrow: 'TOPIC FILE',
    intro: 'Explore the posts, notes and examples on this topic.',
  },
  post: {
    issue: 'ISSUE #{n}',
    progress: 'Reading progress',
    details: 'Issue details',
    author: 'Written by',
    date: 'Date',
    reading: 'Reading time',
    minutes: '{n} min',
    level: 'Level',
    prerequisites: 'Prerequisites',
    noPrerequisites: 'Curiosity is enough.',
    contents: 'In this issue',
    series: 'Series',
    seriesOrder: '{name} · issue {n}',
    standalone: 'This issue stands on its own.',
    copy: 'Copy link',
    copied: 'Link copied',
    copyFallback: 'Copy it from the address bar',
    save: 'Save',
    saved: 'Saved',
    saveFallback: 'Use bookmarks to save',
    next: 'Next issues',
  },
  card: { issue: 'Issue #{n}', readingTime: '{n} min read' },
  tags: { title: 'Tags' },
  comic: { strip: 'Issue #{n}: {title}', issue: 'Issue #{n}', newIssue: 'NEW ISSUE!', end: 'THE END!' },
  og: { issue: 'Issue #{n}', by: 'By {name}' },
  notFound: {
    title: 'Issue not found',
    eyebrow: '404 · ALERT!',
    heading: 'This issue is missing.',
    text: 'The link may have changed. You can find the next adventure in the archive.',
    archive: 'Back to the archive',
    home: 'Home page',
  },
  newsletter: {
    burst: 'NEW ISSUE!',
    title: 'Get new issues by email.',
    intro: 'Receive an email when a new post is out. You can unsubscribe at any time.',
    emailLabel: 'Your email address',
    submit: 'Subscribe',
  },
  about: {
    topics: 'What I write about',
    contact: 'Get in touch',
    principles: 'How I write',
    disclosureTitle: 'Found a vulnerability?',
    disclosureText: 'Tell me privately first. Share your finding without collecting personal data, widening access or disrupting the service.',
    email: 'Email:',
    pgpKey: 'PGP public key',
    pgpFingerprint: 'PGP fingerprint:',
  },
  mdx: { short: 'In short', checklist: 'Checklist' },
  levels: { baslangic: 'Beginner', orta: 'Intermediate', ileri: 'Advanced' },
};

export const ui: Record<Locale, Dictionary> = { tr, en };
export const t = (locale: Locale): Dictionary => ui[locale];

/** Replaces `{key}` placeholders. A missing value is a template bug, so it throws. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    if (!(key in values)) throw new Error(`Missing value for {${key}} in "${template}"`);
    return String(values[key]);
  });
}

export function plural(locale: Locale, forms: PluralForms, n: number): string {
  const form = new Intl.PluralRules(locale).select(n) === 'one' ? forms.one : forms.other;
  return fill(form, { n });
}
