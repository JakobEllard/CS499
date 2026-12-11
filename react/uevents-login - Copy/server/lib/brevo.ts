// Sends transactional email through Brevo's REST API (no SDK needed).
// Docs: https://developers.brevo.com/reference/sendtransacemail

export async function sendVerificationEmail(to: string, verifyUrl: string) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME ?? "My App";

  if (!apiKey || !senderEmail) {
    throw new Error("BREVO_API_KEY and BREVO_SENDER_EMAIL must be set");
  }

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to }],
      subject: "Verify your email address",
      htmlContent: `
        <div style="font-family:sans-serif;max-width:480px;margin:auto">
          <h2>Confirm your email</h2>
          <p>Click the button below to verify your address and activate your account. This link expires in 24 hours.</p>
          <p>
            <a href="${verifyUrl}"
               style="display:inline-block;padding:10px 18px;background:#111;color:#fff;border-radius:8px;text-decoration:none">
              Verify email
            </a>
          </p>
          <p style="color:#666;font-size:13px">Or paste this link into your browser:<br>${verifyUrl}</p>
          <p style="color:#666;font-size:13px">If you didn't create an account, you can ignore this email.</p>
        </div>`,
      textContent: `Verify your email: ${verifyUrl}\n\nThis link expires in 24 hours.`,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Brevo error ${res.status}: ${body}`);
  }
}
