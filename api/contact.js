/**
 * POST /api/contact
 *
 * Receives the enquiry form and emails it to the Full Volume inbox via Resend
 * (https://resend.com). No dependencies; runs as a Vercel Node function.
 *
 * Required environment variables (Vercel → Project → Settings → Environment Variables):
 *   RESEND_API_KEY  API key from Resend
 *   CONTACT_TO      Inbox that receives enquiries (comma-separate for several)
 *   CONTACT_FROM    Verified sender, e.g. "Full Volume <hello@yourdomain.com>"
 *
 * Until all three are set the endpoint answers 503 and the form shows its
 * "couldn't send" message, so nothing is silently dropped.
 */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SERVICES = new Set(['Brand Marketing', 'Events & Experiences', 'Talent Management', 'Not sure yet', '']);

const clean = (value, max) =>
  String(value == null ? '' : value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim()
    .slice(0, max);

const escapeHtml = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch (err) {
      return res.status(400).json({ error: 'invalid_json' });
    }
  }
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'invalid_body' });
  }

  // Honeypot: real visitors never fill this in. Pretend it worked.
  if (clean(body.website, 200)) {
    return res.status(200).json({ ok: true });
  }

  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const company = clean(body.company, 160);
  const service = clean(body.service, 60);
  const message = clean(body.message, 5000);

  const invalid = [];
  if (name.length < 2) invalid.push('name');
  if (!EMAIL_RE.test(email)) invalid.push('email');
  if (message.length < 10) invalid.push('message');
  if (!SERVICES.has(service)) invalid.push('service');
  if (invalid.length) {
    return res.status(422).json({ error: 'invalid_fields', fields: invalid });
  }

  const { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO || !CONTACT_FROM) {
    console.error('[contact] Missing RESEND_API_KEY, CONTACT_TO or CONTACT_FROM.');
    return res.status(503).json({ error: 'not_configured' });
  }

  const rows = [
    ['Name', name],
    ['Email', email],
    ['Company or brand', company || 'Not provided'],
    ['Interested in', service || 'Not selected'],
  ];

  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${message}\n`;
  const html = `
    <table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">
      ${rows
        .map(([k, v]) => `<tr><td style="color:#7a4a2f"><b>${escapeHtml(k)}</b></td><td>${escapeHtml(v)}</td></tr>`)
        .join('')}
    </table>
    <p style="font-family:Arial,sans-serif;font-size:14px;white-space:pre-wrap;max-width:640px">${escapeHtml(message)}</p>`;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: CONTACT_TO.split(',').map((s) => s.trim()).filter(Boolean),
        reply_to: email,
        subject: `New enquiry: ${name}${company ? ` (${company})` : ''}`,
        text,
        html,
      }),
    });

    if (!response.ok) {
      console.error('[contact] Resend rejected the message:', response.status, await response.text());
      return res.status(502).json({ error: 'send_failed' });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('[contact] Could not reach Resend:', err);
    return res.status(502).json({ error: 'send_failed' });
  }
};
