import { fetchTickerFromSources } from '@/lib/api/ticker';
import { handle } from '@/server/http';

/** GET /api/ticker → TickerItem[]. Upstream calls are cached 60s in the data cache; CDNs may cache 30s. */
export const GET = () => handle(fetchTickerFromSources, { 'cache-control': 'public, s-maxage=30, stale-while-revalidate=60' });
