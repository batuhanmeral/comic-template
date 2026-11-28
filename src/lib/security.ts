import { NEWSLETTER_ACTION,CONTACT,SITE_URL,SECURITY_EXPIRES } from '../config/site';
import { LOCALES, localizePath } from '../i18n/locales';

/** Pages that run Pagefind. Only these may compile WebAssembly. */
export const SEARCH_PATHS = LOCALES.flatMap(locale => ['/archive/', '/category/*'].map(path => localizePath(locale, path)));
/** Post pages. Mermaid SVGs and Expressive Code use inline styles, so only these allow them. */
export const POST_PATHS = LOCALES.map(locale => localizePath(locale, '/post/*'));

export function securityHeaders(){
  const action=new URL(NEWSLETTER_ACTION);
  if(action.protocol!=='https:')throw new Error('Newsletter action must use HTTPS.');
  const csp = (scriptSources: string, styleSources = "'self'") => [
    "default-src 'self'",
    `script-src ${scriptSources}`,
    `style-src ${styleSources}`,
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    // Pagefind runs with noWorker, so no page starts a worker.
    "worker-src 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    `form-action ${action.origin}`,
    "require-trusted-types-for 'script'",
    "trusted-types 'none'",
    "upgrade-insecure-requests",
  ].join('; ');
  const searchPolicy = csp("'self' 'wasm-unsafe-eval'");
  const postPolicy = csp("'self'", "'self' 'unsafe-inline'");
  // Each rule detaches the global CSP first, so every path gets exactly one policy.
  const override = (paths: string[], policy: string) => paths.flatMap(path => [
    path,
    '  ! Content-Security-Policy',
    `  Content-Security-Policy: ${policy}`,
  ]);

  return [
    '/*',
    `  Content-Security-Policy: ${csp("'self'")}`,
    '  Strict-Transport-Security: max-age=31536000; includeSubDomains',
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
    '  Cross-Origin-Opener-Policy: same-origin',
    ...override(SEARCH_PATHS, searchPolicy),
    ...override(POST_PATHS, postPolicy),
    '',
  ].join('\n');
}

const YEAR_MS = 366 * 24 * 60 * 60 * 1000;

/** RFC 9116 file. The build fails when Expires has passed or is more than a year away. */
export function securityText(now = new Date(), expires = SECURITY_EXPIRES){
  const expiry = Date.parse(expires);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(expires) || Number.isNaN(expiry)) throw new Error(`Invalid security.txt Expires: ${expires}`);
  if (expiry <= now.valueOf()) throw new Error(`security.txt Expires has passed: ${expires}. Update SECURITY_EXPIRES in src/config/site.ts.`);
  if (expiry - now.valueOf() > YEAR_MS) throw new Error(`security.txt Expires should be less than a year away: ${expires}`);
  return [
    `Contact: mailto:${CONTACT.securityEmail}`,
    `Expires: ${expires}`,
    `Encryption: ${CONTACT.pgp}`,
    'Preferred-Languages: tr, en',
    `Canonical: ${SITE_URL}/.well-known/security.txt`,
    ...LOCALES.map(locale => `Policy: ${new URL(localizePath(locale, '/about/#bildirim'), SITE_URL).href}`),
    '',
  ].join('\n');
}
