# Comic Template

A static Astro starter for blogs that read like comic books, with Turkish and English interfaces and full-text search. Edit one configuration file, write posts in MDX and deploy plain HTML to any static host.

![English home page with the featured strip, three issues, newsletter and footer](assets/readme/home.webp)

## Features

- Comic strips, speech bubbles and a mascot with optional reactions.
- Turkish and English pages, each with its own feed, search index and social images.
- Categories, tags, series, an archive and drafts.
- Code blocks and Mermaid diagrams.
- Security headers and `security.txt` written at build time.

![English post with the issue details, mascot reaction and author box](assets/readme/post-reaction.webp)

## Tech stack

| Category      | Technology                                                                              |
| ------------- | --------------------------------------------------------------------------------------- |
| Framework     | [Astro 7](https://astro.build)                                                          |
| Language      | [TypeScript](https://www.typescriptlang.org) and [MDX](https://mdxjs.com)               |
| Search        | [Pagefind](https://pagefind.app)                                                        |
| Code blocks   | [Expressive Code](https://expressive-code.com)                                          |
| Diagrams      | [Mermaid](https://mermaid.js.org)                                                       |
| Social images | [Satori](https://github.com/vercel/satori) and [resvg](https://github.com/thx/resvg-js) |
| Fonts         | [Fontsource](https://fontsource.org)                                                    |
| Tests         | [Vitest](https://vitest.dev) and [Playwright](https://playwright.dev)                   |

## Getting started

Use this repository as a GitHub template or clone it. The Node.js version is in `.node-version`.

```sh
npm ci
npx --no-install playwright install --with-deps chromium  # once, the build draws Mermaid with it
npm run dev      # http://localhost:4321
npm run check    # type check, lint and unit tests
npm run build    # static site in dist/
npm run preview  # serve dist/ locally
```

## Customize

- `src/config/site.ts`: blog name, URL, texts, contact details, newsletter address and categories. Replace every `example.com` and `PLACEHOLDER` value.
- `src/assets/mascot/`: the main PNG and optional reaction PNGs. Missing reactions use the main image.
- `src/styles/tokens.css`: colours. Keep `--paper` and `--ink` in six-digit hex.
- `src/i18n/ui.ts`: interface labels. Both languages need the same keys.
- `SECURITY_EXPIRES` in `src/config/site.ts`: move it forward at least once a year. The build fails when it has passed.

## Write posts

Posts are `src/content/posts/tr/<slug>.mdx` and `src/content/posts/en/<slug>.mdx`. The demo posts show the frontmatter, drafts and components.

Turkish is the default language and has no prefix (`/archive/`), English lives under `/en/`. To translate a post, add a file with the same name in the other folder. Category and level keys (`rehber`, `baslangic`) stay the same in both languages.

## Deploy to Cloudflare Pages

1. Connect your repository and use the Node.js version from `.node-version`.
2. Set the build command to `npx --no-install playwright install chromium && npm run build`.
3. Set the output directory to `dist`.

On another host, set the headers from `dist/_headers` yourself.

## License

[MIT](LICENSE) covers the code, demo content and mascot artwork.
