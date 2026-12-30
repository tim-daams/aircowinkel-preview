module.exports = async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  if (!q) return res.status(400).json({ error: 'Query parameter q is required' });
  if (q.length > 160) return res.status(400).json({ error: 'Search query is too long' });
  try {
    const upstream = await fetch('https://aircowinkel.vercel.app/api/search?q=' + encodeURIComponent(q));
    const body = await upstream.text();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=120');
    return res.status(upstream.status).send(body);
  } catch {
    return res.status(502).json({ error: 'Catalog search temporarily unavailable' });
  }
};
