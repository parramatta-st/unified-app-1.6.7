
import type { NextApiRequest, NextApiResponse } from 'next';
export default function handler(_req:NextApiRequest, res:NextApiResponse) {
  res.json({
    campus: process.env.NEXT_PUBLIC_CAMPUS_NAME || 'Success Tutoring',
    refreshMs: Number(process.env.NEXT_PUBLIC_SHEET_REFRESH_MS || '300000') || 300000
  });
}
