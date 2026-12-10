/**
 * Estado global de la app (sesión, conexión y envíos pendientes de sincronizar).
 * En producción: sesión con la API, conexión desde NetInfo y cola de envíos en almacenamiento local.
 */
import { useNetInfo } from "@react-native-community/netinfo";
import { router, type Href } from "expo-router";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Platform } from "react-native";

import { ENVIOS, USUARIO, USUARIO_PENDIENTE, type Envio } from "./data";

/** fuera = sin sesión · pendiente = registrado, esperando habilitación · habilitado = puede cargar. */
export type EstadoCuenta = "fuera" | "pendiente" | "habilitado";

type Ctx = {
  cuenta: EstadoCuenta;
  usuario: typeof USUARIO;
  online: boolean;
  ingresar: (estado?: EstadoCuenta) => void;
  salir: () => void;
  /** Solo para la vista de diseño: forzar sin conexión. */
  setOnlineOverride: (v: boolean | null) => void;
  /** Obras y avances cargados (los nuevos primero). */
  envios: Envio[];
  agregarEnvio: (e: Envio) => void;
};

const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [cuenta, setCuenta] = useState<EstadoCuenta>("fuera");
  const [onlineOverride, setOnlineOverride] = useState<boolean | null>(null);
  const [envios, setEnvios] = useState<Envio[]>(ENVIOS);
  const net = useNetInfo();

  // Vista previa web: la página que contiene la app manda el estado a mostrar.
  useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") return;
    const onMsg = (e: MessageEvent) => {
      const d = e.data as { obramap?: { cuenta?: EstadoCuenta; online?: boolean; ir?: string } };
      if (!d?.obramap) return;
      if (d.obramap.cuenta) setCuenta(d.obramap.cuenta);
      if (typeof d.obramap.online === "boolean") setOnlineOverride(d.obramap.online ? null : false);
      if (d.obramap.ir) setTimeout(() => router.replace(d.obramap!.ir as Href), 0);
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      cuenta,
      usuario: cuenta === "pendiente" ? USUARIO_PENDIENTE : USUARIO,
      online: onlineOverride ?? net.isConnected !== false,
      ingresar: (estado = "habilitado") => setCuenta(estado),
      salir: () => setCuenta("fuera"),
      setOnlineOverride,
      envios,
      agregarEnvio: (e) => setEnvios((p) => [e, ...p]),
    }),
    [cuenta, onlineOverride, net.isConnected, envios],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp fuera de AppProvider");
  return ctx;
}
