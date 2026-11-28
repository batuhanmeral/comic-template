import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import expressiveCode from 'astro-expressive-code';
import rehypeMermaid from 'rehype-mermaid';
import { SITE_URL } from './src/config/site.ts';
import { securityHeaders } from './src/lib/security.ts';
import { ASTRO_I18N, LOCALES, DEFAULT_LOCALE } from './src/i18n/locales.ts';
import { readFile, rename, rmdir, writeFile } from 'node:fs/promises';

const tokens = await readFile(new URL('./src/styles/tokens.css', import.meta.url), 'utf8');
function themeColor(token) {
  // Mermaid derives additional colors from hex values.
  const value = new RegExp(String.raw`--${token}:\s*(#[\da-fA-F]{6})\s*(?:;|})`).exec(tokens)?.[1];
  if (!value) throw new Error(`Mermaid requires a hex value for --${token} in tokens.css`);
  return value;
}

const paper = themeColor('paper');
const ink = themeColor('ink');
const mermaidOptions = {
  strategy: 'inline-svg',
  launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  css: [
    import.meta.resolve('@fontsource/lexend/latin-400.css'),
    import.meta.resolve('@fontsource/lexend/latin-ext-400.css'),
  ],
  mermaidConfig: {
    theme: 'base',
    securityLevel: 'strict',
    htmlLabels: false,
    fontFamily: 'Lexend, sans-serif',
    themeVariables: {
      background: paper,
      primaryColor: paper,
      primaryTextColor: ink,
      primaryBorderColor: ink,
      lineColor: ink,
      textColor: ink,
      edgeLabelBackground: paper,
    },
    themeCSS: `
      .node .label-container { stroke-width: 3px; }
      .flowchart-link { stroke: ${ink}; }
      .marker { fill: ${ink}; stroke: ${ink}; }
    `,
  },
};
export default defineConfig({
  site:SITE_URL, output:'static', trailingSlash:'always',
  i18n:ASTRO_I18N,
  build:{inlineStylesheets:'never'},
  vite:{build:{assetsInlineLimit:0}},
  integrations:[{name:'security-headers',hooks:{'astro:build:done':async({dir})=>{
    await writeFile(new URL('_headers',dir),securityHeaders());
    // Cloudflare Pages serves the nearest 404.html, so each locale needs one in its own folder.
    for(const locale of LOCALES.filter(locale=>locale!==DEFAULT_LOCALE)){
      await rename(new URL(`${locale}/404/index.html`,dir),new URL(`${locale}/404.html`,dir));
      await rmdir(new URL(`${locale}/404/`,dir));
    }
  }}},expressiveCode({themes:['github-dark'], shiki:{langs:['python','bash','json','yaml','javascript','text']}, emitExternalStylesheet:true}),mdx(),sitemap({
    i18n:{defaultLocale:DEFAULT_LOCALE,locales:Object.fromEntries(LOCALES.map(locale=>[locale,locale]))},
    filter:page=>!/\/404(?:\.html|\/)?$/.test(new URL(page).pathname),
  })],
  markdown: { processor: unified({ rehypePlugins: [[rehypeMermaid, mermaidOptions]] }) },
});
