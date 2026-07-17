/**
 * services/emailService.js (frontend / mock)
 * -----------------------------------------------------------------------
 * In mock mode there is no real mail server, so these functions simply log
 * to the console what WOULD be sent — useful for demoing the workflow and
 * for QA to eyeball the copy. The real implementation (Nodemailer) lives
 * in backend/services/emailService.js and is triggered server-side by
 * routes/auth.js (registration) and routes/users.js (approve/reject).
 * -----------------------------------------------------------------------
 */

export async function notifyAdminOfNewRegistration(user) {
  console.info('[mock email -> Admin] New User Registration Request', {
    username: user.username,
    email: user.email,
    phone: user.phone,
    role: user.role,
    registrationDate: user.registrationDate,
  });
  return true;
}

export async function sendApprovalEmail(user) {
  console.info(`[mock email -> ${user.email}] Account Approved: "Your account has been approved. You may now log in."`);
  return true;
}

export async function sendRejectionEmail(user, reason) {
  console.info(
    `[mock email -> ${user.email}] Registration Rejected${reason ? `: ${reason}` : ''}`
  );
  return true;
}
