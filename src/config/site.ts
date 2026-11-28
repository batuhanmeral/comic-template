import type { Locale } from '../i18n/locales';

export const SITE_NAME: Record<Locale, string> = { tr: 'Comic Template', en: 'Comic Template' };
export const SITE_URL = 'https://example.com';
export const SITE_DESCRIPTION: Record<Locale, string> = {
  tr: 'Çizgi roman tadında yazılar, notlar ve örnekler.',
  en: 'Comic-style posts, notes and examples.',
};

export type MascotReaction = 'saskin' | 'dusunceli' | 'alarm' | 'mutlu' | 'uykulu' | 'zafer' | 'yaziyor' | 'facepalm';
export const MASCOT = {
  name: { tr: 'Maskot', en: 'Mascot' } satisfies Record<Locale, string>,
  alt: {
    tr: 'Çizgi roman tarzında çizilmiş kırmızı panda',
    en: 'A red panda drawn in comic-book style',
  } satisfies Record<Locale, string>,
  images: {
    base: 'mascot.png',
    reactions: {
      saskin: 'mascot-saskin.png',
      dusunceli: 'mascot-dusunceli.png',
      alarm: 'mascot-alarm.png',
      mutlu: 'mascot-mutlu.png',
      uykulu: 'mascot-uykulu.png',
      zafer: 'mascot-zafer.png',
      yaziyor: 'mascot-yaziyor.png',
      facepalm: 'mascot-facepalm.png',
    } satisfies Record<MascotReaction, string>,
  },
};

/** Persona texts. Interface labels live in src/i18n/ui.ts. */
export const COPY = {
  tr: {
    aboutLabel: `${MASCOT.name.tr} kim?`,
    hero: {
      headline: 'Her fikir yeni bir sayı.',
      intro: 'Notları, örnekleri ve öğrenme hikâyelerini çizgi roman tadında bir araya getiriyorum.',
      caption: `Merhaba, ben ${MASCOT.name.tr}. Bu blogun sayfalarına hoş geldin!`,
    },
    about: {
      eyebrow: 'SAYFANIN ARKASINDA',
      title: `Merhaba, ben ${MASCOT.name.tr}.`,
      intro: 'Bu blogda notları, kısa örnekleri ve öğrendiklerimi paylaşıyorum.',
      principles: [
        { title: 'Sade anlatım', text: 'Her yazıyı tek bir ana fikir etrafında kurarım.' },
        { title: 'Somut örnekler', text: 'Okurun kendi başına deneyebileceği örnekler eklerim.' },
        { title: 'Açık bağlam', text: 'Varsayımları ve bilinen sınırlamaları belirtirim.' },
        { title: 'Kaynaklar', text: 'İleri okumalar için ilgili kaynakları paylaşırım.' },
      ],
    },
    author: { heading: 'Yazar hakkında', intro: 'Bu blogun yazılarını ve örneklerini hazırlıyor.' },
    footerNotice: 'Bir sorun mu buldun? Sorumlu bildirim',
  },
  en: {
    aboutLabel: `Who is ${MASCOT.name.en}?`,
    hero: {
      headline: 'Every idea is a new issue.',
      intro: 'I collect notes, examples and learning stories in comic-book form.',
      caption: `Hi, I am ${MASCOT.name.en}. Welcome to the pages of this blog!`,
    },
    about: {
      eyebrow: 'BEHIND THE PAGES',
      title: `Hi, I am ${MASCOT.name.en}.`,
      intro: 'On this blog I share notes, short examples and what I learn.',
      principles: [
        { title: 'Plain language', text: 'I build every post around one main idea.' },
        { title: 'Concrete examples', text: 'I add examples that readers can try on their own.' },
        { title: 'Clear context', text: 'I state assumptions and known limitations.' },
        { title: 'Sources', text: 'I share related sources for further reading.' },
      ],
    },
    author: { heading: 'About the author', intro: 'Writes the posts and examples on this blog.' },
    footerNotice: 'Found a problem? Responsible disclosure',
  },
} satisfies Record<Locale, unknown>;

export const CONTACT = {
  email: 'hello@example.com',
  securityEmail: 'security@example.com',
  github: 'https://example.com/github',
  linkedin: 'https://example.com/linkedin',
  pgp: 'https://example.com/PLACEHOLDER-pgp.asc',
  fingerprint: 'PLACEHOLDER: configure a verified PGP fingerprint before publishing',
};
export const NEWSLETTER_ACTION = 'https://example.com/newsletter/PLACEHOLDER';
export const SECURITY_EXPIRES = '2027-11-26T00:00:00Z';

/** `key` is used in post frontmatter, `urlSlug` in URLs, `name` is shown per locale. */
export const CATEGORIES = [
  { key: 'rehber', name: { tr: 'Rehber', en: 'Guides' }, urlSlug: 'guides', color: '#F26B2A' },
  { key: 'notlar', name: { tr: 'Notlar', en: 'Notes' }, urlSlug: 'notes', color: '#5EE6B5' },
] as const;
