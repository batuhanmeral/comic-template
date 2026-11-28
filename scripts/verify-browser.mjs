import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { effectiveCsp } from './pages-headers.mjs';
const base=process.env.TEST_URL||'http://127.0.0.1:4322';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
const context=await browser.newContext();
const headers = await readFile('dist/_headers', 'utf8');
await context.route(`${base}/**`, async route => {
  const { pathname } = new URL(route.request().url());
  const policies = effectiveCsp(headers, pathname);
  const response = await route.fetch();
  // Keep loopback HTTP usable while exercising the rest of the production policy.
  const csp = policies.map(policy => policy.replace('; upgrade-insecure-requests', '')).join(', ');
  await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': csp } });
});
const page=await context.newPage();
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
let destination;
const unexpectedSearchRequests = [];
const workerRequests = [];
page.on('request', request => {
  const { pathname } = new URL(request.url());
  if (pathname === '/pagefind/pagefind-worker.js') workerRequests.push(pathname);
  if (pathname.startsWith('/pagefind/') && /^(?:\/en)?\/(?:$|post\/)/.test(destination ?? '')) {
    unexpectedSearchRequests.push(pathname);
  }
});
const go = path => {
  destination = new URL(path, base).pathname;
  return page.goto(`${base}${path}`);
};
try{
  for(const width of (process.env.QUICK?[]:[360,768,1024,1392,1440])){
    await page.setViewportSize({width,height:900});
    for(const route of ['/','/archive/','/about/','/category/notes/','/post/template-guide/','/post/field-notes/','/post/customize-the-template/','/404.html'].flatMap(path=>[path,`/en${path}`])){
      await go(route);await page.waitForLoadState('networkidle');
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),`Horizontal overflow at ${width}: ${route}`);
      if (route === '/' || route === '/en/') {
        const logos = await page.locator('.navbar .logo, .footer .logo').evaluateAll(elements =>
          elements.map(element => {
            const style = window.getComputedStyle(element);
            const range = document.createRange();
            range.selectNodeContents(element);
            const text = range.getBoundingClientRect();
            return {
              transform: style.transform,
              slab: style.fontFamily.includes('Alfa Slab One'),
              fill: style.color,
              stroke: style.webkitTextStrokeWidth,
              depth: style.textShadow.includes('rgb(230, 59, 46) 3px 3px'),
              shadow: style.textShadow.includes('rgb(14, 11, 26) 5px 5px'),
              fits: text.left >= 1 && text.right + 6 <= window.innerWidth,
            };
          }),
        );
        assert.equal(logos.length, 2, 'Navbar and footer render the same logo');
        for (const logo of logos) {
          assert.deepEqual(logo, {
            transform: 'none', slab: true, fill: 'rgb(255, 210, 63)',
            stroke: '2px', depth: true, shadow: true, fits: true,
          }, `Logo appearance or fit at ${width}px`);
        }
      }

      const overflowingPanels = await page.locator('.comic-strip .comic-panel').evaluateAll(panels =>
        panels.flatMap((panel, index) => {
          const frame = panel.getBoundingClientRect();
          const codeClips = [...panel.querySelectorAll('.comic-center code')].some(code => {
            const box = code.getBoundingClientRect();
            const range = document.createRange();
            range.selectNodeContents(code);
            const text = range.getBoundingClientRect();
            return box.left < frame.left - 1 || box.right > frame.right + 1 ||
              text.left < box.left - 1 || text.right > box.right + 1;
          });
          return panel.scrollWidth > panel.clientWidth + 1 || codeClips ? [index + 1] : [];
        }),
      );
      assert.deepEqual(overflowingPanels, [], `Comic panel clips horizontally at ${width}px: ${route}`);

      if (/^(?:\/en)?\/(?:archive|post\/template-guide)\/$/.test(route)) {
        const tags = page.locator('aside section').filter({
          has: page.getByRole('heading', { name: route.startsWith('/en/') ? 'Tags' : 'Etiketler', exact: true }),
        });
        const boxes = await tags.getByRole('link').evaluateAll(links =>
          links.map(link => {
            const { top, bottom, left, right, height } = link.getBoundingClientRect();
            return { top, bottom, left, right, height };
          }),
        );
        assert(boxes.length > 1, `Expected sidebar tags at ${width}px: ${route}`);
        for (const [index, box] of boxes.entries()) {
          assert(box.height >= 44, `Tag ${index + 1} is under 44px at ${width}px: ${route}`);
          const previous = boxes[index - 1];
          if (!previous) continue;
          const sameRow = box.top < previous.bottom && box.bottom > previous.top;
          const gap = sameRow ? box.left - previous.right : box.top - previous.bottom;
          assert(gap >= 7.5, `Tags ${index} and ${index + 1} have only ${gap}px gap at ${width}px: ${route}`);
        }
        assert.equal(await tags.getByRole('listitem').count(), boxes.length, 'Each tag has a list item');
      }

      if(width>=768){const rects=await page.locator('.nav-links>.button,.nav-links>details').evaluateAll(nodes=>nodes.map(node=>node.getBoundingClientRect().y));assert(Math.max(...rects)-Math.min(...rects)<2,`Navbar wraps at ${width}`);}
    }
  }
  await page.setViewportSize({width:1440,height:900});await go('/');
  const license = page.locator('.footer-bottom').getByRole('link', { name: 'MIT', exact: true });
  assert.equal(await license.count(), 1, 'The footer shows the MIT license');

  assert.equal(await page.locator('[data-card]:visible').count(), 3, 'Home shows three published issues');
  assert.equal(await page.locator('a[href="/post/draft-example/"]').count(), 0);
  const feed = await (await context.request.get(`${base}/rss.xml`)).text();
  assert(!feed.includes('draft-example'), 'Draft is excluded from RSS');
  assert.equal((feed.match(/<item>/g) ?? []).length, 3, 'RSS contains all three published posts');
  const sitemap = await (await context.request.get(`${base}/sitemap-0.xml`)).text();
  assert(!sitemap.includes('draft-example'), 'Draft is excluded from sitemap');
  assert.equal((sitemap.match(/<loc>[^<]+\/post\//g) ?? []).length, 6, 'Sitemap contains three published post routes per locale');
  assert.equal((sitemap.match(/<loc>[^<]+\/en\/post\//g) ?? []).length, 3, 'Sitemap contains three English post routes');
  const enFeed = await (await context.request.get(`${base}/en/rss.xml`)).text();
  assert.equal((enFeed.match(/<item>/g) ?? []).length, 3, 'English RSS contains three posts');
  assert.equal((enFeed.match(/<link>[^<]+\/en\/post\//g) ?? []).length, 3, 'English RSS links to English posts');
  assert.equal((await context.request.get(`${base}/en/post/draft-example/`)).status(), 404, 'English draft has no public route');
  const switcher = page.locator('[data-lang-switch]');
  assert.deepEqual(
    [await switcher.getAttribute('href'), await switcher.getAttribute('hreflang'), await switcher.getAttribute('aria-label')],
    ['/en/', 'en', 'Read this page in English'],
  );
  await switcher.click();
  await page.waitForURL(`${base}/en/`);
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  assert.equal(await page.locator('[data-card]:visible').count(), 3, 'English home shows three issues');
  assert.equal(await page.locator('.weekly').getByRole('link').getAttribute('href'), '/en/post/customize-the-template/');
  await go('/en/post/template-guide/');
  assert.equal(await page.locator('[data-lang-switch]').getAttribute('href'), '/post/template-guide/');
  assert.equal(await page.locator('.issue-details time').innerText(), 'November 26, 2026');
  await go('/en/archive/?level=orta');
  assert.equal(await page.locator('[data-row]:visible').count(), 1);
  assert.equal(await page.locator('[data-result-count]').innerText(), '1 issue');
  await page.getByRole('searchbox').fill('build');
  await page.waitForFunction(() => /search match/.test(document.querySelector('[data-search-status]').textContent), {}, { timeout: 10000 });
  const enResults = await page.locator('.search-result').evaluateAll(links => links.map(link => link.getAttribute('href')));
  assert(enResults.length > 0 && enResults.every(href => href.startsWith('/en/post/')), `English search returns English posts only: ${enResults}`);
  await go('/');
  const draft = await context.request.get(`${base}/post/draft-example/`);
  assert.equal(draft.status(), 404, 'Draft has no public route');
  const weekly = page.locator('.weekly');
  const weeklyLink = weekly.getByRole('link');
  assert.equal(await weeklyLink.getAttribute('href'), '/post/customize-the-template/', 'Latest issue is featured');
  assert.equal(await weekly.locator('.comic-panel').count(), 3);
  assert((await weekly.locator('.comic-strip').getAttribute('aria-label'))?.includes(await weekly.locator('h2').innerText()));
  await page.keyboard.press('Tab');
  await weeklyLink.focus();
  const focusRing = await weeklyLink.evaluate(element => {
    const style = window.getComputedStyle(element);
    return [style.outlineColor, style.outlineWidth];
  });
  assert.deepEqual(focusRing, ['rgb(14, 11, 26)', '3px']);

  await page.getByRole('button',{name:'Notlar',exact:true}).click();
  assert.equal(await page.locator('[data-card]:visible').count(),2);
  await page.getByText('Bloglar',{exact:false}).first().click();
  assert(await page.locator('[data-dropdown]').getAttribute('open')!==null);
  await page.keyboard.press('Escape');assert.equal(await page.locator('[data-dropdown]').getAttribute('open'),null);
  assert.equal(await page.getByRole('link', { name: 'Sitede ara' }).getAttribute('href'), '/archive/#arama');
  await go('/archive/?category=guides&level=orta');
  assert.equal(await page.locator('[data-row]:visible').count(),1);
  assert.equal(await page.locator('[data-row]:visible').getAttribute('href'), '/post/template-guide/');
  await page.getByRole('button',{name:'İleri',exact:true}).click();
  assert(new URL(page.url()).searchParams.get('level')==='ileri');
  assert.equal(await page.locator('[data-row]:visible').count(),0);
  await page.getByRole('button',{name:'Filtreleri temizle'}).click();
  assert.equal(await page.locator('[data-row]:visible').count(),3);
  await page.getByRole('searchbox').fill('derleme');
  await page.waitForFunction(()=>document.querySelector('[data-search-status]').textContent.includes('eşleşmesi'),{},{timeout:10000});
  assert(await page.locator('.search-result').count()>0,'Pagefind returns results');
  assert(new URL(page.url()).searchParams.get('q')==='derleme');
  const trResults = await page.locator('.search-result').evaluateAll(links => links.map(link => link.getAttribute('href')));
  assert(trResults.every(href => href.startsWith('/post/')), `Turkish search returns Turkish posts only: ${trResults}`);
  await page.getByRole('searchbox').fill('palet');
  await page.locator('.search-result[href="/post/customize-the-template/"]').waitFor();
  await go(`/archive/?q=${'a'.repeat(500)}&category=%3Cimg%20src%3Dx%3E`);
  assert.equal((await page.getByRole('searchbox').inputValue()).length, 200, 'The q parameter is capped like the input');
  assert.equal(await page.locator('[data-row]:visible').count(), 0, 'Unknown category values only filter rows');
  assert.equal(await page.locator('[data-archive] img').count(), 0, 'URL parameters are never parsed as HTML');
  await go('/category/notes/');assert.equal(await page.locator('[data-row]:visible').count(),2);
  await page.locator('[data-dropdown] summary').click();
  const activeCategory = page.locator('[data-dropdown] a[aria-current=page]');
  assert.equal(await activeCategory.getAttribute('href'), '/category/notes/');
  assert.equal(await activeCategory.evaluate(element => window.getComputedStyle(element).backgroundColor), 'rgb(255, 210, 63)');
  await page.keyboard.press('Escape');

  await page.getByRole('searchbox').fill('fikir');
  await page.waitForFunction(() => document.querySelector('[data-search-status]').textContent.includes('eşleşmesi'), {}, { timeout: 10000 });
  assert(await page.locator('.search-result').count() > 0, 'Pagefind returns category search results');
  await page.setViewportSize({width:360,height:800});await go('/');
  await page.getByRole('button',{name:'Menü',exact:true}).click();
  assert.equal(await page.getByRole('button',{name:'Menü',exact:true}).getAttribute('aria-expanded'),'true');
  assert(await page.locator('#main-navigation [data-lang-switch]').isVisible(), 'Mobile menu contains the language switcher');
  await page.keyboard.press('Escape');assert.equal(await page.getByRole('button',{name:'Menü',exact:true}).getAttribute('aria-expanded'),'false');
  assert(!(await page.locator('[data-lang-switch]').isVisible()), 'Language switcher is hidden with the closed mobile menu');
  await go('/post/template-guide/');
  const tag = await page.locator('.article-heading .tag').boundingBox();
  assert(tag && tag.height >= 44, 'Article category link meets the 44px touch target');

  const diagram = page.locator('[data-article-body] svg[id^="mermaid-"]');
  assert.equal(await diagram.count(), 1, 'Mermaid is rendered as a static SVG');
  const diagramStyle = await diagram.evaluate(svg => {
    const node = window.getComputedStyle(svg.querySelector('.node .label-container'));
    const label = window.getComputedStyle(svg.querySelector('.node .label'));
    const edge = window.getComputedStyle(svg.querySelector('.flowchart-link'));
    const arrow = window.getComputedStyle(svg.querySelector('marker path'));
    return {
      fill: node.fill,
      border: node.stroke,
      borderWidth: node.strokeWidth,
      text: window.getComputedStyle(svg.querySelector('.node .label text')).fill,
      lexend: label.fontFamily.includes('Lexend'),
      edge: edge.stroke,
      arrow: arrow.fill,
    };
  });
  const panel = page.locator('.code-panel');
  const panelTitles = await panel.locator('header:visible, figcaption:visible').allTextContents();
  assert.deepEqual({diagramStyle, panelTitles}, {
    diagramStyle: {
      fill: 'rgb(255, 253, 246)',
      border: 'rgb(14, 11, 26)',
      borderWidth: '3px',
      text: 'rgb(14, 11, 26)',
      lexend: true,
      edge: 'rgb(14, 11, 26)',
      arrow: 'rgb(14, 11, 26)',
    },
    panelTitles: ['terminal'],
  });
  assert(await panel.locator('.expressive-code .copy button').count(), 'The panel retains the copy control');
  assert.deepEqual(await page.locator('.prose > .expressive-code .header:visible').allTextContents(), ['preview.sh']);

  await page.getByRole('button',{name:'Kaydet',exact:true}).click();
  assert.equal(await page.locator('[data-save]').getAttribute('aria-pressed'),'true');
  await page.reload();assert.equal(await page.locator('[data-save]').getAttribute('aria-pressed'),'true');
  assert.deepEqual(workerRequests, [], 'Pagefind runs under the search page CSP without a worker');
  assert.deepEqual(unexpectedSearchRequests, [], 'Home and post pages do not request Pagefind assets');
  assert.deepEqual(errors,[],'No browser errors or CSP violations');
  console.log('Browser checks passed: 80 responsive route checks in two locales, language switcher, per-locale search and feeds, straight logos, comic panel containment, sidebar tag targets and gaps, navbar, home filter, URL filters, Pagefind, mobile Escape, Mermaid, saved state, production CSP.');
}catch(error){console.error('Browser diagnostic:',await page.locator('[data-search-status]').allTextContents(),errors);throw error;}finally{await browser.close();}
