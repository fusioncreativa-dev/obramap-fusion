import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { hasCustomEmailConfig, sendEmail } from "@/lib/email";
import type { Database } from "@/lib/supabase/database.types";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email ?? "").trim().toLowerCase();
  const origen = body.origen === "admin" ? "admin" : "portal";
  if (!email.includes("@")) {
    return NextResponse.json({ error: "Ingresá un email válido." }, { status: 400 });
  }

  const origin = new URL(request.url).origin;
  const nextPath =
    origen === "admin" ? "/restablecer-clave?origen=admin" : "/restablecer-clave";
  const redirectTo = `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;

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
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; color: #0f2942;">
          <h2 style="margin: 0 0 8px; font-size: 20px;">Restablecer contraseña</h2>
          <p style="margin: 0 0 18px; font-size: 14px; color: #475569; line-height: 1.5;">
            Recibimos un pedido para cambiar la contraseña de tu cuenta en <strong>ObraMap</strong>. Tocá el botón de abajo para crear una nueva:
          </p>
          <p style="margin: 24px 0; text-align: center;">
            <a href="${actionLink}" style="display: inline-block; background: #07b231; color: #ffffff; text-decoration: none; font-weight: 700; padding: 12px 28px; border-radius: 999px; font-size: 14px;">
              Crear nueva contraseña
            </a>
          </p>
          <p style="margin: 0; color: #64748b; font-size: 12px;">
            Si no pediste este cambio, podés ignorar este mensaje. Tu contraseña actual no se modificará.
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
