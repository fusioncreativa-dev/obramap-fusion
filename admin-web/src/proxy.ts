import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/supabase/database.types";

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
  }

  if (isAdminLogin && user) {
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

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
