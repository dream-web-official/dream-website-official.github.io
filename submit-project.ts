interface ProjectPayload {
  projectId: string;
  customerName: string;
  customerEmail: string;
  projectName: string;
  projectType: string;
  selectedPackage: string;
  budget: string;
  description: string;
  createdAt?: string;
}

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
        error: 'RESEND_API_KEY, RESEND_FROM_EMAIL, or STUDIO_OWNER_EMAIL environment variable is missing.',
      }),
    };
  }

  try {
    const payload = JSON.parse(event.body || '{}') as Partial<ProjectPayload>;
    if (
      !payload.projectId ||
      !payload.customerName ||
      !payload.customerEmail ||
      !payload.projectName ||
      !payload.projectType ||
      !payload.selectedPackage ||
      !payload.budget ||
      !payload.description
    ) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Missing required project notification fields.' }) };
    }

    const html = `
      <div style="font-family: Georgia, serif; background: #F8F9F5; padding: 32px; color: #0B291F;">
        <div style="max-width: 620px; margin: 0 auto; background: #FFFFFF; border: 1px solid #C6A15B;">
          <div style="background: #0B291F; padding: 28px 32px; border-bottom: 2px solid #C6A15B;">
            <div style="color: #D8B56C; font-size: 12px; letter-spacing: 3px;">DREAM WEB STUDIO</div>
            <h1 style="color: #F8F9F5; margin: 8px 0 0; font-size: 22px;">New Project Brief Received</h1>
          </div>
          <div style="padding: 28px 32px; font-family: Arial, sans-serif; font-size: 14px; line-height: 1.6;">
            <p><strong>Project ID:</strong> ${escapeHtml(payload.projectId)}</p>
            <p><strong>Customer:</strong> ${escapeHtml(payload.customerName)} (${escapeHtml(payload.customerEmail)})</p>
            <p><strong>Project Name:</strong> ${escapeHtml(payload.projectName)}</p>
            <p><strong>Type / Package:</strong> ${escapeHtml(payload.projectType)} — ${escapeHtml(payload.selectedPackage)}</p>
            <p><strong>Budget:</strong> ${escapeHtml(payload.budget)}</p>
            <p><strong>Submitted:</strong> ${escapeHtml(payload.createdAt || new Date().toISOString())}</p>
            <div style="background: #F2F0E8; padding: 16px; margin-top: 16px;">
              <strong>Description:</strong>
              <p style="white-space: pre-wrap;">${escapeHtml(payload.description)}</p>
            </div>
          </div>
        </div>
      </div>`;

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [ownerEmail],
        subject: `[DREAM WEB Studio] New Project ${payload.projectId} — ${payload.projectName}`,
        html,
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
