"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ButtonLink } from "./ui";

export function HeaderAuth({ mobile = false }: { mobile?: boolean }) {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    const load = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setUserEmail(null);
        setIsAdmin(false);
        return;
      }
      setUserEmail(user.email ?? "Mi cuenta");
      const { data: perfil } = await supabase
        .from("perfiles")
        .select("rol_admin, estado_admin")
        .eq("id", user.id)
        .single();
      setIsAdmin(!!perfil?.rol_admin && perfil.estado_admin === "activo");
    };
    load();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      load();
    });
    return () => subscription.unsubscribe();
  }, []);

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setUserEmail(null);
    setIsAdmin(false);
    router.refresh();
  };

  if (mobile) {
    if (userEmail) {
      return (
        <div className="mt-5 grid grid-cols-2 gap-3">
          <ButtonLink href="/mi-cuenta" variant="light">Mi cuenta</ButtonLink>
          <button
            type="button"
            onClick={logout}
            className="flex h-11 items-center justify-center rounded-full border border-white/25 font-semibold text-white hover:bg-white/10"
          >
            Salir
          </button>
        </div>
      );
    }
    return (
      <div className="mt-5 grid grid-cols-2 gap-3">
        <ButtonLink href="/ingresar" variant="light">Ingresar</ButtonLink>
        <ButtonLink href="/registro">Crear cuenta</ButtonLink>
      </div>
    );
  }

  if (userEmail) {
    return (
      <div className="ml-auto hidden items-center gap-2 lg:flex">
        {isAdmin && (
          <Link href="/acc-adm" className="rounded-full bg-white/15 px-3 py-2 text-sm font-semibold text-white hover:bg-white/25">
            Admin
          </Link>
        )}
        <Link href="/mi-cuenta" className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold hover:bg-white/10">
          <UserRound size={16} />
          Mi cuenta
        </Link>
        <button
          type="button"
          onClick={logout}
          title="Cerrar sesión"
          className="flex size-9 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white"
          aria-label="Cerrar sesión"
        >
          <LogOut size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="ml-auto hidden items-center gap-2 lg:flex">
      <Link href="/sumate" className="rounded-full px-3 py-2 text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white">Sumate</Link>
      <span className="h-5 w-px bg-white/20" />
      <Link href="/ingresar" className="rounded-full px-4 py-2 text-sm font-semibold hover:bg-white/10">Ingresar</Link>
      <ButtonLink href="/registro" size="sm">Crear cuenta</ButtonLink>
    </div>
  );
}
