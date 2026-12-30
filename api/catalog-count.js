module.exports = async (_req, res) => {
  try {
    const upstream = await fetch('https://aircowinkel.vercel.app/api/catalog-count');
    const body = await upstream.text();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    return res.status(upstream.status).send(body);
  } catch {
    return res.status(502).json({ error: 'Catalog count temporarily unavailable' });
  }
};
