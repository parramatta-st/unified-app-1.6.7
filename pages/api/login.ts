
import type { NextApiRequest, NextApiResponse } from 'next';
import { serialize } from 'cookie';

export default function handler(req:NextApiRequest, res:NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  const { password, tutor, campus } = req.body || {};
  const ok = typeof password === 'string' && password === process.env.TUTOR_PASSWORD;
  if (!ok) return res.status(401).json({ ok:false, error:'Invalid password' });

  const cookie = serialize('st_auth', '1', { path:'/', httpOnly:true, sameSite:'lax', maxAge: 60*60*24*14 });
  res.setHeader('Set-Cookie', cookie);
  return res.json({ ok:true });
}
