async function sendPasswordResetEmail(email, resetURL) {
  const { RESEND_API_KEY, RESEND_FROM_EMAIL } = process.env;

  if (!RESEND_API_KEY || !RESEND_FROM_EMAIL) {
    throw new Error("Missing RESEND_API_KEY or RESEND_FROM_EMAIL");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "User-Agent": "InterviewPal/1.0",
    },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      from: RESEND_FROM_EMAIL,
      to: [email],
      subject: "Reset Your InterviewPal Password",
      html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
          <h2>Reset Your Password</h2>
          <p>We received a request to reset your InterviewPal password.</p>
          <p>Click the button below to create a new password.</p>
          <a href="${resetURL}"
             style="display: inline-block; padding: 12px 20px;
             background-color: #d20d3d; color: white;
             text-decoration: none; border-radius: 6px;">
            Reset Password
          </a>
          <p>This link expires in 15 minutes.</p>
          <p>If you did not request this, you can safely ignore this email.</p>
        </div>
      `,
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend rejected the email (HTTP ${response.status})`);
  }

  return response.json();
}

module.exports = { sendPasswordResetEmail };
