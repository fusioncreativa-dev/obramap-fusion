import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { hasCustomEmailConfig, sendEmail } from "@/lib/email";
import type { Database } from "@/lib/supabase/database.types";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email ?? "").trim().toLowerCase();
  if (!email.includes("@")) {
    return NextResponse.json({ error: "Ingresá un email válido." }, { status: 400 });
  }

  const origin = new URL(request.url).origin;
  const redirectTo = `${origin}/auth/callback?next=/restablecer-clave`;

  // Opción 1: si hay SERVICE_ROLE_KEY + proveedor propio (SMTP o Resend),
  // generamos el enlace en Supabase Admin y lo enviamos con nuestro servidor de email
  // para evitar el límite de 2 emails/hora del servicio gratuito de Supabase.
  if (process.env.SUPABASE_SERVICE_ROLE_KEY && hasCustomEmailConfig()) {
    const adminClient = createSupabaseClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );

    const { data, error: linkErr } = await adminClient.auth.admin.generateLink({
      type: "recovery",
      email,
      options: { redirectTo },
    });

    if (linkErr) {
      return NextResponse.json({ error: linkErr.message }, { status: 400 });
    }

    const actionLink = data.properties?.action_link;
    if (!actionLink) {
      return NextResponse.json({ error: "No se pudo generar el enlace de recuperación." }, { status: 500 });
    }

    const mailRes = await sendEmail({
      to: email,
      subject: "Restablecer tu contraseña · ObraMap",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; color: #002955;">
          <h2 style="margin-bottom: 12px;">Restablecer contraseña</h2>
          <p style="color: #4b5563; line-height: 1.5;">
            Recibimos un pedido para cambiar la contraseña de tu cuenta en <strong>ObraMap</strong>.
          </p>
          <p style="margin: 24px 0;">
            <a href="${actionLink}" style="display: inline-block; background: #07b231; color: #ffffff; text-decoration: none; font-weight: 700; padding: 12px 24px; border-radius: 999px;">
              Crear nueva contraseña
            </a>
          </p>
          <p style="color: #6b7280; font-size: 13px;">
            Si no pediste este cambio, podés ignorar este mensaje.
          </p>
        </div>
      `,
      text: `Restablecer contraseña en ObraMap: ${actionLink}`,
    });

    if (!mailRes.ok) {
      return NextResponse.json({ error: mailRes.error }, { status: 500 });
    }

    return NextResponse.json({ ok: true, provider: mailRes.provider });
  }

  // Opción 2: usar el flujo estándar de Supabase Auth (usa Custom SMTP si está configurado en el Dashboard,
  // o el mailer por defecto con límite de 2 emails/hora).
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });

  if (error) {
    const isRateLimit =
      error.status === 429 ||
      error.code === "over_email_send_rate_limit" ||
      error.message.toLowerCase().includes("rate limit");
    return NextResponse.json(
      {
        error: isRateLimit
          ? "Supabase alcanzó el límite gratuito de envíos (2 emails por hora). Configurá SMTP en .env.local (con SUPABASE_SERVICE_ROLE_KEY) o en Authentication › SMTP Settings de Supabase."
          : error.message,
      },
      { status: error.status ?? 400 },
    );
  }

  return NextResponse.json({ ok: true, provider: "supabase" });
}
