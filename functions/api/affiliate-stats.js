const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  });

const IST = 330 * 60 * 1000;
const dayKey = t => { const d = new Date(new Date(t).getTime() + IST); return d.toISOString().slice(0, 10); };

export async function onRequestPost({ request, env }) {
  try {
    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return json({ error: 'Server database is not configured' }, 500);
    const token = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    if (!token) return json({ error: 'Please login again' }, 401);
    const base = env.SUPABASE_URL.replace(/\/$/, '');
    const key = env.SUPABASE_SERVICE_ROLE_KEY;
    const H = { apikey: key, Authorization: `Bearer ${key}` };

    // Who is calling? Verify the login token with Supabase Auth.
    const ur = await fetch(`${base}/auth/v1/user`, { headers: { apikey: key, Authorization: `Bearer ${token}` } });
    if (!ur.ok) return json({ error: 'Please login again' }, 401);
    const user = await ur.json();
    if (!user?.id || !/^[0-9a-f-]{36}$/i.test(user.id)) return json({ error: 'Please login again' }, 401);

    const ar = await fetch(`${base}/rest/v1/affiliates?user_id=eq.${user.id}&select=code,first_name,payout_method&limit=1`, { headers: H });
    const aff = ar.ok ? (await ar.json())[0] : null;
    if (!aff || !aff.payout_method) return json({ error: 'You are not an affiliate partner' }, 403);
    const code = String(aff.code || '');
    if (!/^[A-Za-z0-9_-]{1,40}$/.test(code)) return json({ error: 'Affiliate code problem' }, 500);

    const body = await request.json().catch(() => ({}));
    const wanted = new Set((Array.isArray(body.product_ids) ? body.product_ids : []).map(String).filter(x => /^[0-9a-f-]{36}$/i.test(x)).slice(0, 200));
    const when = {};
    const apr = await fetch(`${base}/rest/v1/affiliate_products?user_id=eq.${user.id}&select=product_id,created_at`, { headers: H });
    if (apr.ok) (await apr.json()).forEach(r => { wanted.add(String(r.product_id)); when[String(r.product_id)] = r.created_at; });

    const sr = await fetch(`${base}/rest/v1/affiliate_sales?affiliate_code=eq.${encodeURIComponent(code)}&select=order_code&limit=2000`, { headers: H });
    const codes = [...new Set((sr.ok ? await sr.json() : []).map(s => String(s.order_code)))].filter(c => /^[A-Za-z0-9_-]{3,40}$/.test(c));

    let orders = [];
    for (let i = 0; i < codes.length; i += 50) {
      const list = codes.slice(i, i + 50).map(c => `"${c}"`).join(',');
      const r = await fetch(`${base}/rest/v1/orders?order_code=in.(${encodeURIComponent(list)})&select=order_code,status,created_at,order_items(product_id,quantity)`, { headers: H });
      if (r.ok) orders = orders.concat(await r.json());
    }
    orders.forEach(o => (o.order_items || []).forEach(i => wanted.add(String(i.product_id))));

    const ids = [...wanted];
    const pmap = {};
    if (ids.length) {
      const pr = await fetch(`${base}/rest/v1/products?id=in.(${ids.join(',')})&select=id,name,mrp,price,affiliate_commission`, { headers: H });
      if (pr.ok) (await pr.json()).forEach(p => { pmap[String(p.id)] = p; });
    }

    const today = dayKey(Date.now());
    const month = today.slice(0, 7);
    const rows = {};
    ids.forEach(id => {
      const p = pmap[id]; if (!p) return;
      rows[id] = { product_id: id, name: p.name, mrp: Number(p.mrp) || Number(p.price) || 0, commission: Number(p.affiliate_commission) || 0, affiliated_at: when[id] || null, first_sale: null, sales: 0, today: 0, month: 0 };
    });
    orders.forEach(o => {
      if (o.status === 'Cancelled') return;
      const d = dayKey(o.created_at);
      (o.order_items || []).forEach(i => {
        const r = rows[String(i.product_id)]; if (!r) return;
        const q = Number(i.quantity) || 1;
        r.sales += q;
        if (!r.first_sale || o.created_at < r.first_sale) r.first_sale = o.created_at;
        if (o.status === 'Delivered') {
          const e = r.commission * q;
          if (d === today) r.today += e;
          if (d.slice(0, 7) === month) r.month += e;
        }
      });
    });
    const list = Object.values(rows).sort((a, b) => String(b.affiliated_at || b.first_sale || '').localeCompare(String(a.affiliated_at || a.first_sale || '')));
    return json({
      name: aff.first_name || '',
      code,
      rows: list,
      totals: { today: list.reduce((s, r) => s + r.today, 0), month: list.reduce((s, r) => s + r.month, 0), sales: list.reduce((s, r) => s + r.sales, 0) }
    });
  } catch (e) {
    return json({ error: 'Unexpected server error' }, 500);
  }
}
