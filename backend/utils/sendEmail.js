const nodemailer = require("nodemailer");

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

/**
 * Sends an email if SMTP is configured. Otherwise just logs to the console
 * so local development / demos don't require a real mail server.
 */
async function sendEmail({ to, subject, html }) {
  const t = getTransporter();

  if (!t) {
    console.log("\n----- EMAIL (SMTP not configured, logging only) -----");
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(html.replace(/<[^>]+>/g, " "));
    console.log("-------------------------------------------------------\n");
    return { simulated: true };
  }

  try {
    const info = await t.sendMail({
      from: process.env.EMAIL_FROM || '"VAAP Grievance Portal" <no-reply@vaapenergy.com>',
      to,
      subject,
      html,
    });
    return info;
  } catch (err) {
    console.error("Email send failed:", err.message);
    return { error: err.message };
  }
}

function parseList(envVal) {
  return (envVal || "")
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean);
}

function hrNotificationList() {
  return parseList(process.env.HR_NOTIFICATION_EMAILS);
}

function adminNotificationList() {
  return parseList(process.env.ADMIN_NOTIFICATION_EMAILS);
}

function managerNotificationList() {
  return parseList(process.env.MANAGER_NOTIFICATION_EMAILS);
}

// Combined HR + Admin + Manager distribution list used whenever a new
// grievance/ticket is raised, deduplicated and case-insensitive.
function ticketNotificationList() {
  const all = [
    ...hrNotificationList(),
    ...adminNotificationList(),
    ...managerNotificationList(),
  ];
  const seen = new Set();
  return all.filter((email) => {
    const key = email.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

module.exports = {
  sendEmail,
  hrNotificationList,
  adminNotificationList,
  managerNotificationList,
  ticketNotificationList,
};
