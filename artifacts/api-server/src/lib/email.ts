import nodemailer from "nodemailer";

function getTransporter() {
  const host = process.env["SMTP_HOST"];
  const port = parseInt(process.env["SMTP_PORT"] ?? "587");
  const user = process.env["SMTP_USER"];
  const pass = process.env["SMTP_PASS"];
  if (!host || !user || !pass) return null;
  return nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } });
}

export async function sendStaffInviteEmail(opts: {
  to: string;
  staffName: string;
  schoolName: string;
  setupUrl: string;
}): Promise<{ sent: boolean; previewUrl?: string }> {
  const transporter = getTransporter();
  const from = process.env["EMAIL_FROM"] ?? `MySchoolspace <noreply@myschoolspace.app>`;

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:Arial,sans-serif;background:#f8fafc;margin:0;padding:24px">
  <div style="max-width:480px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0">
    <div style="background:#1e3a8a;padding:24px 28px">
      <h1 style="color:#fff;margin:0;font-size:20px">MySchoolspace</h1>
      <p style="color:#93c5fd;margin:6px 0 0;font-size:14px">Teacher Portal Invitation</p>
    </div>
    <div style="padding:28px">
      <p style="margin:0 0 16px;color:#1e293b;font-size:15px">Hi <strong>${opts.staffName}</strong>,</p>
      <p style="margin:0 0 16px;color:#475569;font-size:14px;line-height:1.6">
        You've been added as a staff member at <strong>${opts.schoolName}</strong> on MySchoolspace.
        Please set up your account password by clicking the button below.
      </p>
      <p style="margin:0 0 24px;color:#475569;font-size:14px;line-height:1.6">
        This link expires in <strong>48 hours</strong>.
      </p>
      <a href="${opts.setupUrl}"
         style="display:inline-block;background:#1d4ed8;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px">
        Set Up My Account
      </a>
      <p style="margin:24px 0 0;color:#94a3b8;font-size:12px">
        If you didn't expect this email, you can safely ignore it.
        <br>Link: <a href="${opts.setupUrl}" style="color:#60a5fa">${opts.setupUrl}</a>
      </p>
    </div>
  </div>
</body>
</html>`;

  if (!transporter) {
    console.info(`[EMAIL] SMTP not configured — setup link for ${opts.to}: ${opts.setupUrl}`);
    return { sent: false };
  }

  await transporter.sendMail({
    from,
    to: opts.to,
    subject: `Set up your MySchoolspace account — ${opts.schoolName}`,
    html,
  });
  return { sent: true };
}
