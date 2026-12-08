function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function handler(event: { httpMethod: string; body: string | null }) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method Not Allowed' }) };
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const ownerEmail = process.env.STUDIO_OWNER_EMAIL;

  if (!resendApiKey || !fromEmail || !ownerEmail) {
    return {
      statusCode: 503,
      body: JSON.stringify({
        status: 'unconfigured',
        error: 'Email environment variables are not configured.',
      }),
    };
  }

  try {
    const { name, email, subject, message } = JSON.parse(event.body || '{}');
    if (!name || !email || !subject || !message) {
      return { statusCode: 400, body: JSON.stringify({ error: 'All contact fields are required.' }) };
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [ownerEmail],
        subject: `[DREAM WEB Studio Inquiry] ${subject}`,
        html: `<div style="font-family: Arial, sans-serif; padding: 24px; color: #0B291F;">
          <h2>New Studio Inquiry</h2>
          <p><strong>Name:</strong> ${escapeHtml(String(name))}</p>
          <p><strong>Email:</strong> ${escapeHtml(String(email))}</p>
          <p><strong>Subject:</strong> ${escapeHtml(String(subject))}</p>
          <p style="white-space: pre-wrap;">${escapeHtml(String(message))}</p>
        </div>`,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return { statusCode: 502, body: JSON.stringify({ status: 'failed', error: errText }) };
    }

    return { statusCode: 200, body: JSON.stringify({ status: 'sent' }) };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        status: 'failed',
        error: error instanceof Error ? error.message : 'Unexpected server error',
      }),
    };
  }
}
