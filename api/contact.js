const nodemailer = require('nodemailer');

// Very small in-memory throttle (per warm serverless instance).
const hits = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 3;

// Hard daily ceiling so a bot can never flood the inbox (default 10 / day).
const DAILY_LIMIT = Math.max(1, Number(process.env.DAILY_EMAIL_LIMIT || 10));
let dailyUsage = { day: '', count: 0 };

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function rollDailyUsage() {
  const day = todayKey();
  if (dailyUsage.day !== day) {
    dailyUsage = { day: day, count: 0 };
  }
}

function isDailyLimitReached() {
  rollDailyUsage();
  return dailyUsage.count >= DAILY_LIMIT;
}

function recordDailySend() {
  rollDailyUsage();
  dailyUsage.count += 1;
}

function isRateLimited(ip) {
  const now = Date.now();
  const record = hits.get(ip);
  if (!record || now - record.start > WINDOW_MS) {
    hits.set(ip, { start: now, count: 1 });
    return false;
  }
  record.count += 1;
  return record.count > MAX_PER_WINDOW;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clean(value, maxLength) {
  return String(value == null ? '' : value).trim().slice(0, maxLength);
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  let payload = req.body;
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload);
    } catch (err) {
      payload = {};
    }
  }
  if (!payload || typeof payload !== 'object') payload = {};

  // Honeypot field: silently accept bot submissions without sending mail.
  if (clean(payload.website, 200)) {
    return res.status(200).json({ ok: true });
  }

  const name = clean(payload.name, 80);
  const email = clean(payload.email, 160);
  const subject = clean(payload.subject, 140);
  const message = clean(payload.message, 5000);

  if (name.length < 2) {
    return res.status(400).json({ ok: false, error: 'Please enter your name.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  }
  if (subject.length < 2) {
    return res.status(400).json({ ok: false, error: 'Please add a subject.' });
  }
  if (message.length < 10) {
    return res.status(400).json({ ok: false, error: 'Please write a slightly longer message.' });
  }

  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const ip = forwarded || (req.socket && req.socket.remoteAddress) || 'unknown';
  if (isRateLimited(ip)) {
    return res.status(429).json({ ok: false, error: 'Too many messages. Please try again in a few minutes.' });
  }

  if (isDailyLimitReached()) {
    return res.status(429).json({
      ok: false,
      error: 'Today\'s limit of ' + DAILY_LIMIT + ' messages has been reached. Please try again tomorrow.'
    });
  }

  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const to = process.env.CONTACT_TO || user;

  if (!user || !pass || !to) {
    return res.status(503).json({
      ok: false,
      error: 'The contact form is not configured yet. Please email us directly.'
    });
  }

  const port = Number(process.env.SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: port,
    secure: String(process.env.SMTP_SECURE || 'true') === 'true',
    auth: { user: user, pass: pass }
  });

  const textBody = [
    'New message from the Pix2PDF contact form',
    '',
    'Name: ' + name,
    'Email: ' + email,
    'Subject: ' + subject,
    'IP: ' + ip,
    '',
    message
  ].join('\n');

  const htmlBody =
    '<div style="font-family:Segoe UI,Arial,sans-serif;font-size:14px;line-height:1.6;color:#0f172a">' +
      '<h2 style="margin:0 0 12px;font-size:17px">New Pix2PDF contact message</h2>' +
      '<p style="margin:0 0 6px"><strong>Name:</strong> ' + escapeHtml(name) + '</p>' +
      '<p style="margin:0 0 6px"><strong>Email:</strong> ' + escapeHtml(email) + '</p>' +
      '<p style="margin:0 0 6px"><strong>Subject:</strong> ' + escapeHtml(subject) + '</p>' +
      '<hr style="border:none;border-top:1px solid #e2e8f0;margin:14px 0" />' +
      '<p style="white-space:pre-wrap;margin:0">' + escapeHtml(message) + '</p>' +
    '</div>';

  try {
    await transporter.sendMail({
      from: '"Pix2PDF Contact" <' + user + '>',
      to: to,
      replyTo: '"' + name.replace(/"/g, '') + '" <' + email + '>',
      subject: '[Pix2PDF] ' + subject,
      text: textBody,
      html: htmlBody
    });
    recordDailySend();
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Contact email failed:', err && err.message);
    return res.status(502).json({
      ok: false,
      error: 'Mail service is temporarily unavailable. Please email us directly.'
    });
  }
};
