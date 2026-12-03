import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const hits = new Map<string, { start: number; count: number }>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 3;
const DAILY_LIMIT = Math.max(1, Number(process.env.DAILY_EMAIL_LIMIT || 10));
let daily = { day: '', count: 0 };

function clean(value: unknown, max: number): string {
  return String(value ?? '').trim().slice(0, max);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const record = hits.get(ip);
  if (!record || now - record.start > WINDOW_MS) {
    hits.set(ip, { start: now, count: 1 });
    return false;
  }
  record.count += 1;
  return record.count > MAX_PER_WINDOW;
}

function overDailyLimit(): boolean {
  const day = new Date().toISOString().slice(0, 10);
  if (daily.day !== day) daily = { day, count: 0 };
  return daily.count >= DAILY_LIMIT;
}

export async function POST(request: Request) {
  let payload: Record<string, unknown> = {};
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    payload = {};
  }

  // Honeypot: accept silently so bots think they succeeded.
  if (clean(payload.website, 200)) return NextResponse.json({ ok: true });

  const name = clean(payload.name, 80);
  const email = clean(payload.email, 160);
  const subject = clean(payload.subject, 140);
  const message = clean(payload.message, 5000);

  if (name.length < 2) {
    return NextResponse.json({ ok: false, error: 'Please enter your name.' }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ ok: false, error: 'Please enter a valid email address.' }, { status: 400 });
  }
  if (subject.length < 2) {
    return NextResponse.json({ ok: false, error: 'Please add a subject.' }, { status: 400 });
  }
  if (message.length < 10) {
    return NextResponse.json({ ok: false, error: 'Please write a slightly longer message.' }, { status: 400 });
  }

  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';

  if (rateLimited(ip)) {
    return NextResponse.json(
      { ok: false, error: 'Too many messages. Please try again in a few minutes.' },
      { status: 429 },
    );
  }
  if (overDailyLimit()) {
    return NextResponse.json(
      { ok: false, error: `Today's limit of ${DAILY_LIMIT} messages has been reached.` },
      { status: 429 },
    );
  }

  const user = (process.env.SMTP_USER || '').trim();
  // Google shows app passwords in groups of four; the spaces are not part of the password.
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  const to = (process.env.CONTACT_TO || user).trim();

  if (!user || !pass || !to) {
    return NextResponse.json(
      { ok: false, error: 'The contact form is not configured yet. Please email us directly.' },
      { status: 503 },
    );
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE || 'true') === 'true',
    auth: { user, pass },
  });

  try {
    await transporter.sendMail({
      from: `"MultiWork Contact" <${user}>`,
      to,
      replyTo: `"${name.replace(/"/g, '')}" <${email}>`,
      subject: `[MultiWork] ${subject}`,
      text: [
        'New message from the MultiWork contact form',
        '',
        `Name: ${name}`,
        `Email: ${email}`,
        `Subject: ${subject}`,
        `IP: ${ip}`,
        '',
        message,
      ].join('\n'),
      html:
        '<div style="font-family:Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.6;color:#14161a">' +
        '<h2 style="margin:0 0 12px;font-size:17px">New MultiWork contact message</h2>' +
        `<p style="margin:0 0 6px"><strong>Name:</strong> ${escapeHtml(name)}</p>` +
        `<p style="margin:0 0 6px"><strong>Email:</strong> ${escapeHtml(email)}</p>` +
        `<p style="margin:0 0 6px"><strong>Subject:</strong> ${escapeHtml(subject)}</p>` +
        '<hr style="border:none;border-top:1px solid #e2e8f0;margin:14px 0" />' +
        `<p style="white-space:pre-wrap;margin:0">${escapeHtml(message)}</p>` +
        '</div>',
    });

    const day = new Date().toISOString().slice(0, 10);
    if (daily.day !== day) daily = { day, count: 1 };
    else daily.count += 1;

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Contact email failed:', error instanceof Error ? error.message : error);
    return NextResponse.json(
      { ok: false, error: 'Mail service is temporarily unavailable. Please try again later.' },
      { status: 502 },
    );
  }
}
