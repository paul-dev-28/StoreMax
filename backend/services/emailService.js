const nodemailer = require("nodemailer");

// ── Transporter ───────────────────────────────────────────────
// A single reusable transporter instance is created at module load
// time so the SMTP connection pool is shared across all email calls
// rather than reopened on every request.
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ── Shared HTML helpers ───────────────────────────────────────
// Returns the outer wrapper used by both email templates.
// Keeps branding consistent and eliminates duplication.
const emailWrapper = (bodyContent) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>StoreMax</title>
</head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#4f46e5 0%,#6366f1 100%);border-radius:16px 16px 0 0;padding:32px 40px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;letter-spacing:-0.02em;">
                StoreMax
              </h1>
              <p style="margin:6px 0 0;color:rgba(255,255,255,0.8);font-size:13px;">
                Inventory &amp; Sales Management System
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="background:#ffffff;padding:40px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 16px 16px;">
              ${bodyContent}

              <!-- Footer -->
              <p style="margin:28px 0 0;color:#94a3b8;font-size:12px;text-align:center;line-height:1.6;">
                This is an automated message from StoreMax.<br/>
                Please do not reply to this email.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

// Returns a styled OTP display box used in both templates.
const otpBox = (otp) => `
  <div style="text-align:center;margin:28px 0;">
    <div style="display:inline-block;background:#f1f0ff;border:2px dashed #4f46e5;border-radius:12px;padding:20px 40px;">
      <span style="font-size:36px;font-weight:700;color:#4f46e5;letter-spacing:10px;font-family:'Courier New',monospace;">
        ${otp}
      </span>
    </div>
    <p style="margin:12px 0 0;color:#64748b;font-size:13px;">
      This code expires in <strong style="color:#0f172a;">10 minutes</strong>.
    </p>
  </div>
`;

// ── sendVerificationOTP ───────────────────────────────────────
// Sends the email-verification OTP to a newly registered user.
// Throws on SMTP failure so the controller can handle the error.
const sendVerificationOTP = async (email, otp) => {
  const html = emailWrapper(`
    <h2 style="margin:0 0 8px;color:#0f172a;font-size:20px;font-weight:700;">
      Verify your account
    </h2>
    <p style="margin:0 0 4px;color:#374151;font-size:15px;line-height:1.6;">
      Welcome to StoreMax! Use the code below to verify your email address and activate your account.
    </p>

    ${otpBox(otp)}

    <p style="margin:0;color:#64748b;font-size:13px;line-height:1.6;text-align:center;">
      If you did not create a StoreMax account, you can safely ignore this email.
    </p>
  `);

  await transporter.sendMail({
    from:    `"StoreMax" <${process.env.EMAIL_FROM}>`,
    to:      email,
    subject: "Verify your StoreMax Account",
    html,
  });
};

// ── sendPasswordResetOTP ──────────────────────────────────────
// Sends the password-reset OTP to a user who requested it.
// Throws on SMTP failure so the controller can handle the error.
const sendPasswordResetOTP = async (email, otp) => {
  const html = emailWrapper(`
    <h2 style="margin:0 0 8px;color:#0f172a;font-size:20px;font-weight:700;">
      Reset your password
    </h2>
    <p style="margin:0 0 4px;color:#374151;font-size:15px;line-height:1.6;">
      We received a request to reset the password for your StoreMax account. Use the code below to proceed.
    </p>

    ${otpBox(otp)}

    <p style="margin:0;color:#64748b;font-size:13px;line-height:1.6;text-align:center;">
      If you did not request a password reset, you can safely ignore this email.<br/>
      Your password will not be changed.
    </p>
  `);

  await transporter.sendMail({
    from:    `"StoreMax" <${process.env.EMAIL_FROM}>`,
    to:      email,
    subject: "StoreMax Password Reset",
    html,
  });
};

module.exports = { sendVerificationOTP, sendPasswordResetOTP };
