import { readdir,readFile,stat } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { effectiveCsp } from './pages-headers.mjs';
import { assertAsciiRoute } from './route-audit.mjs';
const walk=async directory=>(await Promise.all((await readdir(directory,{withFileTypes:true})).map(entry=>entry.isDirectory()?walk(join(directory,entry.name)):join(directory,entry.name)))).flat();
const files=await walk('dist');
const license = await readFile('LICENSE', 'utf8');
const holder = /^Copyright \(c\) \d{4} (.+)$/m.exec(license)?.[1].trim().toLowerCase();
assert(holder, 'Missing copyright holder in LICENSE');
for (const file of files) {
  const route = file.slice('dist'.length);
  assertAsciiRoute(route);
  assert(!route.toLowerCase().includes(holder), 'License attribution in output path');
  const content = await readFile(file, 'utf8');
  assert(!content.toLowerCase().includes(holder), `License attribution in output file: ${file}`);
}

for(const target of ['dist/_headers','dist/.well-known/security.txt','dist/pagefind/pagefind.js','dist/404.html','dist/en/404.html','dist/rss.xml','dist/en/rss.xml','dist/og/site.png','dist/en/og/site.png'])assert(files.includes(target),`Missing ${target}`);
const headers = await readFile('dist/_headers', 'utf8');
const sitemap = await readFile('dist/sitemap-0.xml', 'utf8');
assert(sitemap.includes('/archive/'), 'Missing archive route in sitemap');
assert(!/\/(?:arsiv|hakk%C4%B1nda|kategori|yazi)\//i.test(sitemap), 'Legacy route in sitemap');
assert(!/\/404/.test(sitemap), 'Error page in sitemap');
assert(sitemap.includes('hreflang="en"') && sitemap.includes('/en/archive/'), 'Missing English alternates in sitemap');
const rows=[];
for(const file of files.filter(file=>file.endsWith('.html'))){
  const path = new URL('/' + file.slice('dist/'.length).replace(/index\.html$/, ''), 'https://example.com').pathname;
  // Pagefind pages in every locale: /archive/, /category/*, /en/archive/, /en/category/*.
  const searchPage = /^(?:\/en)?\/(?:archive\/$|category\/)/.test(path);
  const lang = /^<!doctype html>\s*<html\b[^>]*\blang="([a-z]+)"/i.exec(await readFile(file, 'utf8'))?.[1];
  assert.equal(lang, path.startsWith('/en/') ? 'en' : 'tr', `Unexpected html lang for ${path}`);
  const policies = effectiveCsp(headers, path);
  assert.equal(policies.length, 1, `Expected exactly one CSP for ${path}`);
  assert.deepEqual(
    policies[0].split(';').map(directive => directive.trim()).filter(directive => directive.startsWith('script-src ')),
    [searchPage ? "script-src 'self' 'wasm-unsafe-eval'" : "script-src 'self'"],
    `Unexpected script-src for ${path}`,
  );
  const html=await readFile(file,'utf8');
  const postPage = /^(?:\/en)?\/post\//.test(path);
  assert.equal(policies[0].includes("'unsafe-inline'"), postPage, `Unexpected style-src for ${path}`);
  if (!postPage) assert(!/<style\b|\sstyle=/i.test(html), `Inline style outside post pages: ${file}`);
  assert(/^<!doctype html>\s*<html\b[^>]*>\s*<head>/i.test(html), `Invalid document start in ${file}`);
  assert(!/fonts\.(googleapis|gstatic)\.com/.test(html),`Remote font in ${file}`);
  assert(!/\son\w+=/i.test(html),`Inline handler in ${file}`);
  assert(!/href=["']\s*javascript:/i.test(html), `javascript: URL in ${file}`);
  for (const [anchor] of html.matchAll(/<a\b[^>]*target=["']?_blank[^>]*>/gi)) {
    assert(/rel=["'][^"']*noopener/i.test(anchor), `target=_blank without rel=noopener in ${file}`);
  }
  let bytes=0;
  for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
    const [,attrs,body]=match;
    if(/type=["']application\/ld\+json["']/.test(attrs))continue;
    assert(!body.trim(),`Executable inline script in ${file}`);
    const src=attrs.match(/src="([^"]+)"/)?.[1];
    if(src){assert(src.startsWith('/'),`External script in ${file}`);bytes+=(await stat(join('dist',src))).size;}
  }
  assert(bytes<10_240,`${file} exceeds the 10 KB initial client JS budget: ${bytes}`);
  rows.push({page:file.replace('dist/',''),initialJsBytes:bytes});
}
console.table(rows);
console.log('Build audit passed: no license attribution, no inline executable scripts, no remote fonts, Pagefind and security files present. Search assets are lazy-loaded separately.');
