import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/supabase/database.types";
import { isTwoFactorBypassEmail, isTwoFactorVerified, TWO_FA_VERIFIED_COOKIE } from "@/lib/two-factor";

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isAdminRoute = path === "/acc-adm" || path.startsWith("/acc-adm/");
  const isAdminLogin = path === "/acc-adm/ingresar";
  const isPortalAccount = path === "/mi-cuenta" || path.startsWith("/mi-cuenta/");
  const isGoogleUser = user?.app_metadata?.provider === "google";
  const twoFaOk = user
    ? isGoogleUser ||
      isTwoFactorBypassEmail(user.email) ||
      (await isTwoFactorVerified(request.cookies.get(TWO_FA_VERIFIED_COOKIE)?.value, user.id))
    : false;

  if (isAdminRoute && !isAdminLogin) {
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/acc-adm/ingresar";
      url.searchParams.set("next", path);
      return NextResponse.redirect(url);
    }

    const { data: perfil } = await supabase
      .from("perfiles")
      .select("rol_admin, estado_admin")
      .eq("id", user.id)
      .single();

    if (!perfil?.rol_admin || perfil.estado_admin !== "activo") {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }

    if (!twoFaOk) {
      const url = request.nextUrl.clone();
      url.pathname = "/acc-adm/ingresar";
      url.searchParams.set("2fa", "1");
      url.searchParams.set("next", path);
      return NextResponse.redirect(url);
    }
  }

  if (isAdminLogin && user && twoFaOk) {
    const { data: perfil } = await supabase
      .from("perfiles")
      .select("rol_admin, estado_admin")
      .eq("id", user.id)
      .single();

    if (perfil?.rol_admin && perfil.estado_admin === "activo") {
      const url = request.nextUrl.clone();
      url.pathname = "/acc-adm";
      return NextResponse.redirect(url);
    }
  }

  if (isPortalAccount && user && !twoFaOk) {
    const url = request.nextUrl.clone();
    url.pathname = "/ingresar";
    url.searchParams.set("2fa", "1");
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
