import { effectiveCsp } from '../scripts/pages-headers.mjs';
import { categories } from '../src/lib/categories';
import {describe,expect,it} from 'vitest';
import {securityHeaders,securityText} from '../src/lib/security';
import {NEWSLETTER_ACTION,CONTACT,SITE_URL} from '../src/config/site';
it('limits form submissions to the configured provider origin',()=>{expect(securityHeaders()).toContain(`form-action ${new URL(NEWSLETTER_ACTION).origin};`);expect(securityHeaders()).toContain("script-src 'self' 'wasm-unsafe-eval';");expect(securityHeaders()).toContain("frame-ancestors 'none'");});
it('generates RFC 9116 contact and canonical from the shared config',()=>{expect(securityText()).toContain(`Contact: mailto:${CONTACT.securityEmail}`);expect(securityText()).toContain(`Canonical: ${SITE_URL}/.well-known/security.txt`);expect(securityText()).toMatch(/Expires: \d{4}-\d{2}-\d{2}T/);});


it('replaces the global CSP exactly once on each search page', () => {
  const headers = securityHeaders();
  const strict = effectiveCsp(headers, '/');
  expect(strict).toHaveLength(1);
  expect(strict[0]).toContain("script-src 'self';");

  const search = strict[0].replace("script-src 'self';", "script-src 'self' 'wasm-unsafe-eval';");
  const searchPaths = ['', '/en'].flatMap(prefix => [`${prefix}/archive/`, ...categories.map(({ urlSlug }) => `${prefix}/category/${urlSlug}/`)]);
  for (const path of searchPaths) {
    expect(effectiveCsp(headers, path), path).toEqual([search]);
  }

  for (const path of ['/', '/about/', '/404.html', '/pagefind/pagefind.js', '/archive-notes/', '/en/', '/en/about/', '/en/404.html', '/en/archive-notes/', '/en/rss.xml', '/english/archive/', '/en/en/archive/']) {
    expect(effectiveCsp(headers, path), path).toEqual(strict);
  }
});

it('allows inline styles only on post pages, which carry Mermaid and code highlighting styles', () => {
  const headers = securityHeaders();
  const strictStyle = "style-src 'self';";
  const inlineStyle = "style-src 'self' 'unsafe-inline';";
  for (const path of ['/', '/archive/', '/category/notes/', '/about/', '/404.html', '/en/', '/en/archive/', '/en/category/guides/', '/en/about/', '/en/404.html', '/postscript/']) {
    const [policy] = effectiveCsp(headers, path);
    expect(policy, path).toContain(strictStyle);
    expect(policy, path).not.toContain("'unsafe-inline'");
  }
  for (const path of ['/post/template-guide/', '/en/post/template-guide/']) {
    const policies = effectiveCsp(headers, path);
    expect(policies, path).toHaveLength(1);
    expect(policies[0], path).toContain(inlineStyle);
    expect(policies[0], path).toContain("script-src 'self';");
  }
});

it('locks down workers, form targets and DOM script sinks on every page', () => {
  const headers = securityHeaders();
  const provider = new URL(NEWSLETTER_ACTION).origin;
  for (const path of ['/', '/archive/', '/en/category/notes/', '/post/template-guide/', '/en/404.html']) {
    const [policy] = effectiveCsp(headers, path);
    expect(policy, path).toContain("worker-src 'none'");
    expect(policy, path).toContain(`form-action ${provider};`);
    expect(policy, path).toContain("require-trusted-types-for 'script'; trusted-types 'none'");
    expect(policy, path).not.toContain('blob:');
  }
  expect(headers).toContain('  Cross-Origin-Opener-Policy: same-origin');
});

describe('security.txt expiry', () => {
  const now = new Date('2026-11-29T00:00:00Z');
  it('accepts an expiry within the next year', () => {
    expect(securityText(now, '2027-11-26T00:00:00Z')).toContain('Expires: 2027-11-26T00:00:00Z');
  });
  it.each(['2026-11-28T00:00:00Z', '2028-01-01T00:00:00Z', 'soon'])('fails the build for %s', expires => {
    expect(() => securityText(now, expires)).toThrow(/Expires/);
  });
  it('lists the English disclosure policy too', () => {
    expect(securityText(now, '2027-11-26T00:00:00Z')).toContain(`Policy: ${SITE_URL}/en/about/#bildirim`);
  });
});
