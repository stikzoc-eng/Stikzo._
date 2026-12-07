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

  const list = codes.map(c => `"${c}"`).join(',');
  const url = `${env.SUPABASE_URL}/rest/v1/orders?select=order_code,status,total,created_at,courier,tracking_id,tracking_url&order_code=in.(${encodeURIComponent(list)})`;
  const res = await fetch(url, {
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`
    }
  });
  if (!res.ok) return json({ error: 'Could not load order status' }, 502);
  const orders = await res.json();
  return json({ orders });
}
