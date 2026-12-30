// Count the currently published products in this catalog directly.
// The products table is protected by RLS; the public role can only count rows
// that are visible in the published catalog.
const SUPABASE_URL = 'https://nqfxqkjumlxgjtaynuho.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXAiLCJyZWYiOiJucWZ4cWtqdW1seGdqdGF5bnVobyIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzk4NjA2NzUxLCJleHAiOjIxMTQxODI3NTF9.yTlIqsW5bsnfE9Yqu38Xb0PcEOMBnRGJa4I7_MbpFF8';

module.exports = async (_req, res) => {
  try {
    const upstream = await fetch(
      SUPABASE_URL + '/rest/v1/products?select=id&status=eq.published',
      {
        method: 'HEAD',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: 'Bearer ' + SUPABASE_ANON_KEY,
          Prefer: 'count=exact',
          Range: '0-0'
        }
      }
    );
    if (!upstream.ok) throw new Error('Catalog count unavailable');
    const contentRange = upstream.headers.get('content-range') || '';
    const match = contentRange.match(/\\/(\\d+)$/);
    if (!match) throw new Error('Catalog count missing from response');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    return res.status(200).json({count:Number(match[1])});
  } catch {
    return res.status(502).json({error:'Catalog count temporarily unavailable'});
  }
};
