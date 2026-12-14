import { NextResponse } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { data: caller } = await supabase
    .from("perfiles")
    .select("rol_admin, estado_admin")
    .eq("id", user.id)
    .single();

  if (caller?.rol_admin !== "super_admin" || caller?.estado_admin !== "activo") {
    return NextResponse.json({ error: "Solo el Super administrador puede crear administradores" }, { status: 403 });
  }

  const body = await request.json();
  const nombre = String(body.nombre ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const rol: "admin" | "super_admin" = body.rol === "super" || body.rol === "super_admin" ? "super_admin" : "admin";

  if (!nombre || !email.includes("@")) {
    return NextResponse.json({ error: "Nombre y email válidos son obligatorios" }, { status: 400 });
  }

  // Buscar si ya existe un perfil con ese email
  const { data: existing } = await supabase
    .from("perfiles")
    .select("id, email, nombre, rol_admin, estado_admin, creado_en, ultima_conexion")
    .eq("email", email)
    .maybeSingle();

  let targetId = existing?.id;

  if (!targetId) {
    if (password.length < 8) {
      return NextResponse.json({ error: "La contraseña debe tener al menos 8 caracteres" }, { status: 400 });
    }
    const anonClient = createSupabaseClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );

    const { data: signUpData, error: signUpErr } = await anonClient.auth.signUp({
      email,
      password,
      options: { data: { nombre } },
    });

    if (signUpErr || !signUpData.user) {
      return NextResponse.json(
        { error: signUpErr?.message ?? "No se pudo crear el usuario en Auth" },
        { status: 400 },
      );
    }
    targetId = signUpData.user.id;
  }

  const { data: updated, error: updateErr } = await supabase
    .from("perfiles")
    .update({
      nombre,
      rol_admin: rol,
      estado_admin: "activo",
    })
    .eq("id", targetId)
    .select("id, nombre, email, rol_admin, estado_admin, creado_en, ultima_conexion")
    .single();

  if (updateErr || !updated) {
    return NextResponse.json(
      { error: updateErr?.message ?? "No se pudo asignar el rol de administrador" },
      { status: 400 },
    );
  }

  return NextResponse.json({ admin: updated });
}
