
import type { NextApiRequest, NextApiResponse } from 'next';

const BASE = process.env.PRINT_API_URL || '';
const TOKEN = process.env.PRINT_API_TOKEN || '';
const TIMEOUT = Number(process.env.PRINT_PROXY_TIMEOUT_MS || '15000');

async function fwd(path:string, init?: RequestInit) {
  const controller = new AbortController();
  const t = setTimeout(()=>controller.abort(), TIMEOUT);
  try {
    const res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        'X-PRINT-TOKEN': TOKEN,
        ...(init?.headers||{}),
      },
      signal: controller.signal
    });
    return res;
  } finally {
    clearTimeout(t);
  }
}

export default async function handler(req:NextApiRequest, res:NextApiResponse) {
  const action = (req.query.action as string) || 'health';
  if (!BASE) return res.status(500).json({ ok:false, error: 'PRINT_API_URL not set' });

  try {
    if (action === 'health') {
      const r = await fwd('/api/health');
      const j = await r.json().catch(()=>({}));
      return res.status(200).json(j);
    }
    if (action === 'catalog') {
      const r = await fwd('/api/catalog');
      const j = await r.json().catch(()=>({items:[]}));
      return res.status(200).json(j);
    }
    if (action === 'print') {
      const r = await fwd('/api/print', { method:'POST', body: JSON.stringify(req.body || {}) });
      const j = await r.json().catch(()=>({}));
      return res.status(r.status).json(j);
    }
    if (action === 'print-topic') {
      const r = await fwd('/api/print-topic', { method:'POST', body: JSON.stringify(req.body || {}) });
      if (r.status === 404) return res.status(404).json({ ok:false, error:'Not supported' });
      const j = await r.json().catch(()=>({}));
      return res.status(r.status).json(j);
    }
    return res.status(400).json({ ok:false, error:'Unknown action' });
  } catch (e:any) {
    return res.status(502).json({ ok:false, error: e?.message || 'Proxy error' });
  }
}
