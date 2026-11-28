import { ogPostPaths, ogPostResponse } from '../../../lib/og-routes';

export const getStaticPaths = () => ogPostPaths('en');
export const GET = ogPostResponse('en');
