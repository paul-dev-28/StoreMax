const nodemailer = require("nodemailer");

let transporter = null;

const getTransporter = () => {
  if (!transporter) {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      throw new Error("Missing EMAIL_USER or EMAIL_PASS in environment variables");
    }
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return transporter;
};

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
          <tr>
            <td style="background:#ffffff;padding:40px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 16px 16px;">
              ${bodyContent}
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

const sendVerificationOTP = async (email, otp) => {
  const fromAddress = process.env.EMAIL_FROM || process.env.EMAIL_USER;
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

  await getTransporter().sendMail({
    from: `"StoreMax" <${fromAddress}>`,
    to: email,
    subject: "Verify your StoreMax Account",
    html,
  });
};

const sendPasswordResetOTP = async (email, otp) => {
  const fromAddress = process.env.EMAIL_FROM || process.env.EMAIL_USER;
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

  await getTransporter().sendMail({
    from: `"StoreMax" <${fromAddress}>`,
    to: email,
    subject: "StoreMax Password Reset",
    html,
  });
};

module.exports = { sendVerificationOTP, sendPasswordResetOTP };