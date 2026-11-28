import { categoryCss } from '../lib/categories';

export const GET = () => new Response(categoryCss(), { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
