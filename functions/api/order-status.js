const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  });

export async function onRequestPost({ request, env }) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return json({ error: 'Server database is not configured' }, 500);
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Invalid request' }, 400);
  }
  const codes = (Array.isArray(body.codes) ? body.codes : [])
    .map(c => String(c))
    .filter(c => /^[A-Za-z0-9_-]{3,40}$/.test(c))
    .slice(0, 20);
  if (!codes.length) return json({ orders: [] });

  const headers = {
    apikey: env.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`
  };
  const list = codes.map(c => `"${c}"`).join(',');
  const base = `${env.SUPABASE_URL}/rest/v1/orders?order_code=in.(${encodeURIComponent(list)})&select=`;
  const cols = 'order_code,status,total,created_at,courier,tracking_id,tracking_url,delivery_address,order_items(*)';
  // expected_delivery needs a SQL step; if the column is missing, retry without it.
  let res = await fetch(base + cols + ',expected_delivery', { headers });
  if (!res.ok) res = await fetch(base + cols, { headers });
  if (!res.ok) return json({ error: 'Could not load order status' }, 502);
  const orders = await res.json();

  const ids = [...new Set(orders.flatMap(o => (o.order_items || []).map(i => String(i.product_id))))]
    .filter(id => /^[A-Za-z0-9_-]{1,64}$/.test(id));
  const pmap = {};
  if (ids.length) {
    const pr = await fetch(`${env.SUPABASE_URL}/rest/v1/products?select=id,name,image_url,images&id=in.(${ids.join(',')})`, { headers });
    if (pr.ok) (await pr.json()).forEach(p => { pmap[String(p.id)] = p; });
  }
  const out = orders.map(({ order_items, ...o }) => ({
    ...o,
    items: (order_items || []).map(i => {
      const p = pmap[String(i.product_id)] || {};
      const img = p.image_url || (Array.isArray(p.images) && p.images[0]) || '';
      return { product_id: i.product_id, name: p.name || i.product_name || 'Product', image_url: img, quantity: i.quantity, unit_price: i.unit_price, line_total: i.line_total };
    })
  }));
  return json({ orders: out });
}
