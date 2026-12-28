import "server-only";
import nodemailer from "nodemailer";
import { getEnv } from "@/server/env";

type Mail = { to: string; subject: string; text: string; html: string };

/** The trusted base URL for links in emails. Never built from request headers. */
export function getAppUrl() {
  const env = getEnv();
  if (env.APP_URL) return env.APP_URL.replace(/\/+$/, "");
  if (env.NODE_ENV !== "production") return "http://localhost:3000";
  throw new Error("APP_URL is not set");
}

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ESCAPES[c]);

async function sendMail(mail: Mail) {
  const env = getEnv();

  if (!env.SMTP_USER || !env.SMTP_PASSWORD) {
    if (env.NODE_ENV === "production")
      throw new Error("SMTP is not configured");
    // Local development: print the email instead of sending it
    console.log(
      `\n--- EMAIL (dev mode, not sent) ---\nTo: ${mail.to}\nSubject: ${mail.subject}\n\n${mail.text}\n----------------------------------\n`,
    );
    return;
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465, // 465 = TLS from the start, 587 = upgrades with STARTTLS
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASSWORD.replace(/\s+/g, ""), // Google shows app passwords with spaces
    },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });

  await transporter.sendMail({
    from: env.EMAIL_FROM ?? `WatchVault <${env.SMTP_USER}>`,
    to: mail.to,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
  });
}

const wrap = (inner: string) =>
  `<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#171717">${inner}<p style="margin-top:32px;font-size:12px;color:#737373">WatchVault, your personal cinema diary.</p></div>`;

export async function sendPasswordResetEmail(
  to: string,
  displayName: string,
  url: string,
  minutes: number,
) {
  const name = escapeHtml(displayName);
  await sendMail({
    to,
    subject: "Reset your WatchVault password",
    text: `Hi ${displayName},

We received a request to reset your WatchVault password. Open this link to choose a new one. It works once and expires in ${minutes} minutes:

${url}

If you didn't ask for this, you can ignore this email. Your password won't change.`,
    html: wrap(`
      <p>Hi ${name},</p>
      <p>We received a request to reset your WatchVault password. The link works once and expires in ${minutes} minutes.</p>
      <p><a href="${url}" style="display:inline-block;background:#f59e0b;color:#000;padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:bold">Choose a new password</a></p>
      <p style="font-size:13px;color:#525252">Or paste this link into your browser:<br>${escapeHtml(url)}</p>
      <p>If you didn't ask for this, you can ignore this email. Your password won't change.</p>`),
  });
}

export async function sendPasswordChangedEmail(
  to: string,
  displayName: string,
) {
  const name = escapeHtml(displayName);
  const help = `${getAppUrl()}/forgot-password`;
  await sendMail({
    to,
    subject: "Your WatchVault password was changed",
    text: `Hi ${displayName},

The password for your WatchVault account was just changed, and you were signed out on all devices.

If this was you, there's nothing more to do. If it wasn't, reset your password again right away: ${help}`,
    html: wrap(`
      <p>Hi ${name},</p>
      <p>The password for your WatchVault account was just changed, and you were signed out on all devices.</p>
      <p>If this was you, there's nothing more to do. If it wasn't, <a href="${help}">reset your password again</a> right away.</p>`),
  });
}
