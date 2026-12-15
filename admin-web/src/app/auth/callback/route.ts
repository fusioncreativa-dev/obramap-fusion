import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { signTwoFactorToken, TWO_FA_VERIFIED_COOKIE } from "@/lib/two-factor";

const TIPOS_VALIDOS = new Set(["publico", "profesional", "empresa", "organismo"]);

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/mi-cuenta";
  const tipoParam = searchParams.get("tipo");
  const safeNext = next.startsWith("/") ? next : "/mi-cuenta";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: existing } = await supabase
          .from("perfiles")
          .select("id")
          .eq("id", user.id)
          .maybeSingle();

        if (!existing) {
          const nombre =
            (user.user_metadata?.full_name as string | undefined) ||
            (user.user_metadata?.name as string | undefined) ||
            user.email?.split("@")[0] ||
            "Usuario";
          const tipoCuenta =
            tipoParam && TIPOS_VALIDOS.has(tipoParam) ? tipoParam : "publico";

          await supabase.from("perfiles").insert({
            id: user.id,
            email: user.email ?? "",
            nombre,
            tipo_cuenta: tipoCuenta as "publico" | "profesional" | "empresa" | "organismo",
          });
        }
      }

      const res = NextResponse.redirect(`${origin}${safeNext}`);
      if (user) {
        const verifiedToken = await signTwoFactorToken({
          uid: user.id,
          exp: Date.now() + 12 * 60 * 60 * 1000,
        });
        res.cookies.set(TWO_FA_VERIFIED_COOKIE, verifiedToken, {
          httpOnly: true,
          sameSite: "lax",
          secure: process.env.NODE_ENV === "production",
          path: "/",
          maxAge: 60 * 60 * 12,
        });
      }
      return res;
    }
  }

  return NextResponse.redirect(`${origin}/ingresar?error=auth`);
}
