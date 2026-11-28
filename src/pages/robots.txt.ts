import { SITE_URL } from '../config/site';
export function GET(){return new Response(`User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap-index.xml\n`);}
