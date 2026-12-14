import nodemailer from "nodemailer";

export type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

export type SendEmailResult =
  | { ok: true; provider: "smtp" | "resend" }
  | { ok: false; error: string };

export function hasCustomEmailConfig() {
  return Boolean(
    process.env.RESEND_API_KEY ||
      (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
  );
}

/**
 * Envía un email transaccional usando Resend (RESEND_API_KEY) o SMTP (nodemailer).
 */
export async function sendEmail({ to, subject, html, text }: SendEmailInput): Promise<SendEmailResult> {
  const from = process.env.EMAIL_FROM || process.env.SMTP_USER || "ObraMap <no-reply@obramap.com>";

  if (process.env.RESEND_API_KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ from, to, subject, html, text }),
      });
      if (!res.ok) {
        const errText = await res.text();
        return { ok: false, error: `Error Resend (${res.status}): ${errText}` };
      }
      return { ok: true, provider: "resend" };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Error al enviar con Resend" };
    }
  }

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const port = Number(process.env.SMTP_PORT || 587);
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({ from, to, subject, html, text });
      return { ok: true, provider: "smtp" };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "Error al enviar por SMTP" };
    }
  }

  return {
    ok: false,
    error: "No hay ningún proveedor de email configurado (SMTP_HOST/SMTP_USER/SMTP_PASS o RESEND_API_KEY).",
  };
}
