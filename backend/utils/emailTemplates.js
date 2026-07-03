const BRAND_HEADER = `
  <div style="background:#1B2255;padding:18px 24px;border-radius:8px 8px 0 0;">
    <span style="color:#fff;font-size:18px;font-weight:700;letter-spacing:0.5px;">
      VAAP ENERGY <span style="color:#FF5A36;">|</span> Grievance Portal
    </span>
  </div>
`;

function wrap(bodyHtml) {
  return `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
    ${BRAND_HEADER}
    <div style="padding:24px;color:#1f2937;">
      ${bodyHtml}
    </div>
    <div style="padding:16px 24px;background:#f8fafc;color:#6b7280;font-size:12px;">
      This is an automated message from the VAAP Energy Grievance Management System. Please do not reply directly to this email.
    </div>
  </div>`;
}

const grievanceSubmittedTemplate = (ticketId, title) =>
  wrap(`
    <h2 style="margin-top:0;color:#1B2255;">Grievance received</h2>
    <p>Your grievance has been logged successfully and assigned ticket ID:</p>
    <p style="font-size:20px;font-weight:700;color:#FF5A36;">${ticketId}</p>
    <p><strong>Subject:</strong> ${title}</p>
    <p>HR will review your submission and update its status. You can track progress anytime from the "Track Grievance" section of the portal.</p>
  `);

const newGrievanceAlertTemplate = (ticketId, title, category, priority, isAnonymous) =>
  wrap(`
    <h2 style="margin-top:0;color:#1B2255;">New grievance submitted</h2>
    <p><strong>Ticket:</strong> ${ticketId}</p>
    <p><strong>Subject:</strong> ${title}</p>
    <p><strong>Category:</strong> ${category} &nbsp;|&nbsp; <strong>Priority:</strong> ${priority}</p>
    <p><strong>Submitted anonymously:</strong> ${isAnonymous ? "Yes" : "No"}</p>
    <p>Please log in to the HR dashboard to review and assign this case.</p>
  `);

const statusUpdateTemplate = (ticketId, title, newStatus, note) =>
  wrap(`
    <h2 style="margin-top:0;color:#1B2255;">Grievance status updated</h2>
    <p><strong>Ticket:</strong> ${ticketId}</p>
    <p><strong>Subject:</strong> ${title}</p>
    <p>New status: <strong style="color:#FF5A36;">${newStatus}</strong></p>
    ${note ? `<p><strong>Note from HR:</strong> ${note}</p>` : ""}
  `);

const registrationPendingTemplate = (name) =>
  wrap(`
    <h2 style="margin-top:0;color:#1B2255;">Account created — pending approval</h2>
    <p>Hi ${name},</p>
    <p>Your account has been created successfully. An administrator needs to review and approve it before you can log in.</p>
    <p>You'll receive another email as soon as your account is approved.</p>
  `);

const newRegistrationAlertTemplate = (name, email, department) =>
  wrap(`
    <h2 style="margin-top:0;color:#1B2255;">New account pending approval</h2>
    <p>A new employee has registered and is waiting for approval:</p>
    <p><strong>Name:</strong> ${name}<br/>
       <strong>Email:</strong> ${email}<br/>
       <strong>Department:</strong> ${department || "—"}</p>
    <p>Please log in to the Admin panel to approve or reject this account.</p>
  `);

const accountApprovedTemplate = (name) =>
  wrap(`
    <h2 style="margin-top:0;color:#1B2255;">You're approved!</h2>
    <p>Hi ${name},</p>
    <p>Your account has been approved. You can now log in to the Grievance Portal and submit or track grievances.</p>
  `);

const passwordResetByAdminTemplate = (name, tempPassword) =>
  wrap(`
    <h2 style="margin-top:0;color:#1B2255;">Your password has been reset</h2>
    <p>Hi ${name},</p>
    <p>An administrator has reset your password for the VAAP Energy Grievance Portal. Your new temporary password is:</p>
    <p style="font-size:20px;font-weight:700;color:#FF5A36;letter-spacing:0.5px;">${tempPassword}</p>
    <p>Please log in with this password and change it as soon as possible from your account settings.</p>
    <p>If you did not expect this change, contact an administrator immediately.</p>
  `);

module.exports = {
  grievanceSubmittedTemplate,
  newGrievanceAlertTemplate,
  statusUpdateTemplate,
  registrationPendingTemplate,
  newRegistrationAlertTemplate,
  accountApprovedTemplate,
  passwordResetByAdminTemplate,
};
