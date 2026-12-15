import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import {
  hashTwoFactorCode,
  signTwoFactorToken,
  TWO_FA_CHALLENGE_COOKIE,
  TWO_FA_VERIFIED_COOKIE,
  verifyTwoFactorToken,
} from "@/lib/two-factor";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Tu sesión expiró. Volvé a ingresar." },
      { status: 401 },
    );
  }

  const body = await request.json().catch(() => ({}));
  const code = String(body.code ?? "").replace(/\D/g, "");
  if (code.length !== 6) {
    return NextResponse.json(
      { error: "Ingresá el código de 6 dígitos." },
      { status: 400 },
    );
  }

  const cookieStore = await cookies();
  const challengeToken = cookieStore.get(TWO_FA_CHALLENGE_COOKIE)?.value;
  const challenge = await verifyTwoFactorToken<{
    uid: string;
    codeHash: string;
    exp: number;
  }>(challengeToken);

  if (!challenge || challenge.uid !== user.id) {
    return NextResponse.json(
      { error: "El código venció o no es válido. Pedí uno nuevo." },
      { status: 400 },
    );
  }

  const expectedHash = await hashTwoFactorCode(user.id, code);
  if (expectedHash !== challenge.codeHash) {
    return NextResponse.json(
      { error: "El código ingresado es incorrecto." },
      { status: 400 },
    );
  }

  const verifiedToken = await signTwoFactorToken({
    uid: user.id,
    exp: Date.now() + 12 * 60 * 60 * 1000,
  });

  const res = NextResponse.json({ ok: true });
  res.cookies.delete(TWO_FA_CHALLENGE_COOKIE);
  res.cookies.set(TWO_FA_VERIFIED_COOKIE, verifiedToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return res;
}
