import nodemailer from 'nodemailer';
import { AppConfig } from '../config.js';

export async function sendMagicLink(params: {
  config: AppConfig;
  toEmail: string;
  link: string;
}): Promise<void> {
  const { config, toEmail, link } = params;

  if (!config.SMTP_HOST || !config.SMTP_PORT || !config.SMTP_USER || !config.SMTP_PASS) {
    // Dev-friendly fallback: print link.
    // eslint-disable-next-line no-console
    console.log(`[MAGIC_LINK] to=${toEmail} link=${link}`);
    return;
  }

  const transporter = nodemailer.createTransport({
    host: config.SMTP_HOST,
    port: config.SMTP_PORT,
    secure: config.SMTP_PORT === 465,
    auth: {
      user: config.SMTP_USER,
      pass: config.SMTP_PASS
    }
  });

  await transporter.sendMail({
    from: config.SMTP_FROM || 'AERA <no-reply@aera.local>',
    to: toEmail,
    subject: 'Your AERA login link',
    text: `Click to sign in: ${link}`
  });
}
