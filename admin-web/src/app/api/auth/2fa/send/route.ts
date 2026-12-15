import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";
import { createClient } from "@/lib/supabase/server";
import {
  hashTwoFactorCode,
  signTwoFactorToken,
  TWO_FA_CHALLENGE_COOKIE,
} from "@/lib/two-factor";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) {
    return NextResponse.json(
      { error: "Sesión no válida. Volvé a ingresar tu email y contraseña." },
      { status: 401 },
    );
  }

  const code = String(randomInt(100000, 1000000));
  const codeHash = await hashTwoFactorCode(user.id, code);
  const exp = Date.now() + 10 * 60 * 1000;
  const challengeToken = await signTwoFactorToken({ uid: user.id, codeHash, exp });

  const emailRes = await sendEmail({
    to: user.email,
    subject: `${code} es tu código de verificación de ObraMap`,
    text: `Tu código de verificación de ObraMap es: ${code}. Vence en 10 minutos. Si no intentaste iniciar sesión, ignorá este correo.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;color:#0f2942;">
        <h2 style="margin:0 0 8px;font-size:20px;">Código de verificación</h2>
        <p style="margin:0 0 18px;font-size:14px;color:#475569;">
          Ingresá este código de 6 dígitos para completar tu acceso a <strong>ObraMap</strong>:
        </p>
        <div style="font-size:32px;font-weight:700;letter-spacing:8px;text-align:center;background:#f1f5f9;padding:16px;border-radius:12px;color:#0f2942;margin-bottom:18px;">
          ${code}
        </div>
        <p style="margin:0;font-size:12px;color:#64748b;">
          El código vence en 10 minutos. Si no fuiste vos quien intentó ingresar, podés ignorar este mensaje.
        </p>
      </div>
    `,
  });

  if (!emailRes.ok) {
    return NextResponse.json(
      { error: `No pudimos enviar el código al correo: ${emailRes.error}` },
      { status: 500 },
    );
  }

  const res = NextResponse.json({ ok: true, email: user.email });
  res.cookies.set(TWO_FA_CHALLENGE_COOKIE, challengeToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  });
  return res;
}
