import { ogPostPaths, ogPostResponse } from '../../lib/og-routes';

export const getStaticPaths = () => ogPostPaths('tr');
export const GET = ogPostResponse('tr');
