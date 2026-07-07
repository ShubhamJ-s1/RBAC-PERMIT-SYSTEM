import nodemailer from 'nodemailer';

/**
 * backend/services/emailService.js
 * -----------------------------------------------------------------------
 * Real Nodemailer-backed email service (section 10 of the spec).
 * Configure SMTP_* and ADMIN_NOTIFICATION_EMAIL in .env — see .env.example.
 *
 * All three emails required by the spec are implemented:
 *   1. notifyAdminOfNewRegistration - sent to ADMIN_NOTIFICATION_EMAIL
 *      whenever someone submits the public registration form.
 *   2. sendApprovalEmail            - sent to the user when an Admin
 *      approves their pending request.
 *   3. sendRejectionEmail           - sent to the user when an Admin
 *      rejects their pending request, with an optional reason.
 *
 * If SMTP env vars are not set (e.g. local dev without a mail server),
 * the transporter falls back to "jsonTransport", which does not send
 * anything but resolves successfully and logs the message payload — so
 * the rest of the app (approve/reject flows) keeps working without a
 * mail server configured.
 * -----------------------------------------------------------------------
 */

function buildTransporter() {
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    });
  }
  // Dev fallback: doesn't actually send mail, just logs it.
  return nodemailer.createTransport({ jsonTransport: true });
}

const transporter = buildTransporter();
const FROM = process.env.SMTP_FROM || 'PermitFlow <no-reply@permitflow.com>';

async function send(mailOptions) {
  try {
    const info = await transporter.sendMail({ from: FROM, ...mailOptions });
    if (info.message) {
      // jsonTransport fallback - useful during local development.
      console.info('[emailService] (no SMTP configured) would send:', info.message);
    }
    return info;
  } catch (err) {
    // Email failures should never crash the request that triggered them
    // (e.g. registration should still succeed even if the admin mailbox
    // is temporarily unreachable) - log and move on.
    console.error('[emailService] Failed to send email:', err.message);
    return null;
  }
}

export async function notifyAdminOfNewRegistration(user) {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  if (!adminEmail) {
    console.warn('[emailService] ADMIN_NOTIFICATION_EMAIL is not set - skipping admin notification.');
    return null;
  }
  return send({
    to: adminEmail,
    subject: 'New User Registration Request',
    text: [
      'A new registration request has been submitted.',
      '',
      `Username: ${user.username}`,
      `Email: ${user.email}`,
      `Phone: ${user.phone}`,
      `Requested Role: ${user.role}`,
      `Registration Date: ${new Date(user.registrationDate).toLocaleString()}`,
      '',
      'Please review this request in the Admin Dashboard (Pending Registration Requests).',
    ].join('\n'),
  });
}

export async function sendApprovalEmail(user) {
  return send({
    to: user.email,
    subject: 'Account Approved',
    text: 'Your account has been approved.\n\nYou may now log in.',
  });
}

export async function sendRejectionEmail(user, reason) {
  return send({
    to: user.email,
    subject: 'Registration Rejected',
    text: [
      'Your registration request has been rejected.',
      reason ? `\nReason: ${reason}` : '',
    ].join('\n'),
  });
}
