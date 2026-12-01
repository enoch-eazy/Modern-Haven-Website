// Transactional email carrying a one-time code (sign-up verification, password reset).
import { BRAND, escapeHtml, h1, layout, p, textFooter } from "./layout.js";

const COPY = {
  "verify-email": {
    subject: (code) => `${code} is your Modern Haven verification code`,
    preheader: "Confirm your email to finish creating your account.",
    heading: "Confirm your email",
    intro: "Thanks for signing up! Enter this code to verify your email address and finish creating your account.",
    ignore: "If you didn't create a Modern Haven account, you can safely ignore this email.",
  },
  "reset-password": {
    subject: (code) => `${code} is your Modern Haven password reset code`,
    preheader: "Use this code to choose a new password.",
    heading: "Reset your password",
    intro: "We received a request to reset your password. Enter this code to choose a new one.",
    ignore: "If you didn't ask to reset your password, ignore this email. Your password won't change.",
  },
};

/**
 * @param {{ purpose: "verify-email" | "reset-password", code: string, firstName?: string, expiresInMinutes: number, appUrl: string }} options
 * @returns {{ subject: string, html: string, text: string }}
 */
export function otpEmail({ purpose, code, firstName, expiresInMinutes, appUrl }) {
  const copy = COPY[purpose];
  const spacedCode = code.split("").join(" ");

  const body = `
${h1(copy.heading)}
${p(`Hi ${firstName || "there"},`)}
${p(copy.intro)}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:20px auto 8px;background:${BRAND.blueTint};border:1px dashed ${BRAND.blue};border-radius:12px;">
  <tr>
    <td style="padding:18px 28px;font-family:'Courier New',Courier,monospace;font-size:32px;font-weight:700;letter-spacing:6px;color:${BRAND.black};text-align:center;" aria-label="Your code is ${escapeHtml(code)}">${escapeHtml(spacedCode)}</td>
  </tr>
</table>
<p style="margin:0 0 24px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:${BRAND.muted};">This code expires in ${expiresInMinutes} minutes.</p>
${p(copy.ignore, { muted: true, size: 13 })}
${p("For your security, never share this code with anyone. Modern Haven will never ask you for it.", { muted: true, size: 13 })}`;

  const text = [
    `Hi ${firstName || "there"},`,
    "",
    copy.intro,
    "",
    `Your code: ${code}`,
    `It expires in ${expiresInMinutes} minutes.`,
    "",
    copy.ignore,
    "Never share this code with anyone.",
    "",
    textFooter(appUrl),
  ].join("\n");

  return {
    subject: copy.subject(code),
    html: layout({ title: copy.heading, preheader: copy.preheader, body, appUrl }),
    text,
  };
}
