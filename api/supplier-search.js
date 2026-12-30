// Public catalog search endpoint. The Supabase anon key is intentionally public;
// Row Level Security limits this endpoint to published catalog data.
const SUPABASE_URL = 'https://nqfxqkjumlxgjtaynuho.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xZnhxa2p1bWx4Z2p0YXludWhvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg2MDY3NTEsImV4cCI6MjExNDE4Mjc1MX0.yTlIqsW5bsnfE9Yqu38Xb0PcEOMBnRGJa4I7_MbpFF8';

module.exports = async (req, res) => {
  const mode = typeof req.query.mode === 'string' ? req.query.mode : 'directory';
  let rpc;
  let payload = {};

  if (mode === 'directory') {
    rpc = 'supplier_directory';
  } else if (mode === 'products') {
    const supplier = typeof req.query.supplier === 'string' ? req.query.supplier.trim() : '';
    const query = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : null;

    if (!supplier) return res.status(400).json({ error: 'Supplier is required' });
    if (supplier.length > 120 || query.length > 160) {
      return res.status(400).json({ error: 'Search parameter is too long' });
    }
    if (category && !/^[0-9a-f-]{36}$/i.test(category)) {
      return res.status(400).json({ error: 'Invalid category' });
    }

    rpc = 'search_supplier_products';
    payload = {
      p_supplier_slug: supplier,
      p_category_id: category || null,
      p_query: query || null,
      p_limit: Math.min(100, Math.max(1, Number(req.query.limit) || 50)),
      p_offset: Math.max(0, Number(req.query.offset) || 0)
    };
  } else {
    return res.status(400).json({ error: 'Unknown search mode' });
  }

  try {
    const upstream = await fetch(SUPABASE_URL + '/rest/v1/rpc/' + rpc, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: 'Bearer ' + SUPABASE_ANON_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    const body = await upstream.text();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader(
      'Cache-Control',
      mode === 'directory'
        ? 's-maxage=60, stale-while-revalidate=300'
        : 's-maxage=20, stale-while-revalidate=60'
    );
    return res.status(upstream.status).send(body);
  } catch {
    return res.status(502).json({ error: 'Supplier catalog temporarily unavailable' });
  }
};
