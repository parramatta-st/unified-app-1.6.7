
import type { NextApiRequest, NextApiResponse } from 'next';
import nodemailer from 'nodemailer';

export default async function handler(req:NextApiRequest, res:NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();
  const { toName, toEmail, subject, text } = req.body || {};

  if (!toEmail || typeof toEmail !== 'string') {
    return res.status(400).json({ ok:false, error: 'Missing recipient email' });
  }
  const fromUser = process.env.MAIL_USER || '';
  const appPass = process.env.MAIL_PASS || '';
  if (!fromUser || !appPass) {
    return res.status(500).json({ ok:false, error:'MAIL_USER/MAIL_PASS not configured' });
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: fromUser, pass: appPass }
  });

  try {
    const info = await transporter.sendMail({
      from: `${process.env.NEXT_PUBLIC_CAMPUS_NAME || 'Success Tutoring'} <${fromUser}>`,
      to: toEmail,
      replyTo: process.env.REPLY_TO || fromUser,
      subject: subject || `${process.env.NEXT_PUBLIC_CAMPUS_NAME || 'Success Tutoring'} Feedback`,
      text: text || '',
    });
    res.json({ ok:true, id: info.messageId });
  } catch (e:any) {
    res.status(500).json({ ok:false, error: e?.message || 'Send failed' });
  }
}
