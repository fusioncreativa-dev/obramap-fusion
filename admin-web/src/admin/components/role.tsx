"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";

export type Rol = "super" | "admin";

type AdminSession = {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
};

const RolContext = createContext<{
  rol: Rol;
  admin: AdminSession | null;
  loading: boolean;
}>({ rol: "admin", admin: null, loading: true });

export function RolProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    const load = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active || !user) {
        if (active) setLoading(false);
        return;
      }
      const { data: perfil } = await supabase
        .from("perfiles")
        .select("id, nombre, email, rol_admin, estado_admin")
        .eq("id", user.id)
        .single();

      if (active && perfil?.rol_admin && perfil.estado_admin === "activo") {
        setAdmin({
          id: perfil.id,
          nombre: perfil.nombre || perfil.email,
          email: perfil.email,
          rol: perfil.rol_admin === "super_admin" ? "super" : "admin",
        });
      }
      if (active) setLoading(false);
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <RolContext.Provider value={{ rol: admin?.rol ?? "admin", admin, loading }}>
      {children}
    </RolContext.Provider>
  );
}

export const useRol = () => useContext(RolContext);

export const ROL_LABEL: Record<Rol, string> = {
  super: "Super administrador",
  admin: "Administrador",
};
