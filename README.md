# comic-template

Comic Template is a static Astro starter for blogs that read like comic books, with Turkish and English interfaces and full-text search built in. Configure one file, write MDX, and deploy plain HTML to any static host.

## Screenshots

### Desktop home

![Full desktop English home page with the featured strip, three issues, newsletter, and footer](assets/readme/home.webp)

### Desktop post

![Full desktop view of the English issue 3, including the issue details, mascot reaction, and author box](assets/readme/post-reaction.webp)

## Tech stack

Astro, TypeScript, MDX, Pagefind, Expressive Code, Mermaid, Satori + resvg, Fontsource, Vitest, Playwright, ESLint, Cloudflare Pages.

## Quick start

Use this repository as a GitHub template or clone it. Use the Node version in `.node-version`.

```sh
npm ci
npx playwright install --with-deps chromium
npm run dev
npm run check
npm run build
```

## Customize

- Set the blog name, URL, persona copy per language, mascot alt text, and contact details in `src/config/site.ts`.
- Edit `CATEGORIES` there and use the matching category keys in your posts.
- Put the transparent main PNG and any optional reaction PNGs in `src/assets/mascot/`. Missing reactions use the main image.
- Adjust colours in `src/styles/tokens.css`. Keep Mermaid's `--paper` and `--ink` colours in six-digit hex.
- Replace the demo MDX posts in `src/content/posts/`. Use them as examples for frontmatter, drafts, and components.
- Move `SECURITY_EXPIRES` forward at least once a year. The build fails when it has passed.

## Languages

Turkish is the default and has unprefixed URLs (`/archive/`). English lives under `/en/` (`/en/archive/`). Each language gets its own feed (`/rss.xml`, `/en/rss.xml`), search index, and social images.

- Interface labels are in `src/i18n/ui.ts`. Every language must define the same keys; `npm run check` fails otherwise.
- Persona texts and category names are per language in `src/config/site.ts`.
- Write a post in `src/content/posts/tr/<slug>.mdx` or `src/content/posts/en/<slug>.mdx`. To translate a post, add a file with the same name in the other folder. The language switcher and hreflang links then point to it. Without a translation, the switcher goes to the other language's home page.
- Keep the category and level keys (`rehber`, `baslangic`, ...) in English posts too; the pages show translated names.

## Cloudflare Pages

- Connect your repository and use the Node version from `.node-version`.
- Build with `npx playwright install chromium && npm run build`. Mermaid needs Chromium and its Linux libraries.
- Set the output directory to `dist`. The build writes security headers to `dist/_headers`.

## License

[MIT](LICENSE) covers the code, demo content, and mascot artwork.
