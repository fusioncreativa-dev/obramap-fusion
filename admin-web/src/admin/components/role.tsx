"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { Eye } from "lucide-react";

export type Rol = "super" | "admin";
const RolContext = createContext<{ rol: Rol; setRol: (r: Rol) => void }>({ rol: "super", setRol: () => {} });

/**
 * Rol de la vista de diseño. En producción el rol sale de la sesión
 * del administrador que ingresó.
 */
const KEY = "obramap-admin-rol";
const oyentes = new Set<() => void>();
const leer = (): Rol => { try { return localStorage.getItem(KEY) === "admin" ? "admin" : "super"; } catch { return "super"; } };
const suscribir = (fn: () => void) => { oyentes.add(fn); return () => { oyentes.delete(fn); }; };

export function RolProvider({ children }: { children: ReactNode }) {
  const rol = useSyncExternalStore(suscribir, leer, () => "super" as Rol);
  const setRol = (r: Rol) => { try { localStorage.setItem(KEY, r); } catch {} oyentes.forEach((fn) => fn()); };
  return <RolContext.Provider value={{ rol, setRol }}>{children}</RolContext.Provider>;
}

export const useRol = () => useContext(RolContext);

export const ROL_LABEL: Record<Rol, string> = { super: "Super administrador", admin: "Administrador" };

/** Barra amarilla para alternar roles. NO va en producción. */
export function DesignBar() {
  const { rol, setRol } = useRol();
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-amber px-4 py-1.5 text-xs font-semibold text-navy">
      <span className="flex items-center gap-1.5"><Eye size={14} /> Vista de diseño · ver como</span>
      <div className="flex rounded-full bg-white/60 p-0.5">
        {(["super", "admin"] as Rol[]).map((r) => (
          <button key={r} type="button" onClick={() => setRol(r)}
            className={`rounded-full px-3 py-0.5 transition-colors ${rol === r ? "bg-navy text-white" : "hover:bg-white"}`}>
            {ROL_LABEL[r]}
          </button>
        ))}
      </div>
    </div>
  );
}
