import { Building2, Home, Store, Warehouse, type LucideIcon } from "lucide-react-native";

import { grupoDeEtapa, type Etapa, type EstadoMapa, type TipoObra } from "@/lib/data";

import { Badge } from "./ui";

/** Insignia de etapa con el color de su grupo (Próximas azul, En construcción verde, Finalizadas azul marino). */
export function EtapaBadge({ etapa }: { etapa: Etapa }) {
  if (etapa === "Desconocido") return <Badge tone="gray" dot>Etapa desconocida</Badge>;
  const g = grupoDeEtapa(etapa);
  return <Badge tone={g === "proximas" ? "blue" : g === "finalizadas" ? "navy" : "green"} dot>{etapa}</Badge>;
}

export function EstadoMapaBadge({ estado }: { estado: EstadoMapa }) {
  return estado === "aprobada" ? <Badge tone="green">Aprobada</Badge> : <Badge tone="amber">En revisión</Badge>;
}

export function iconoTipo(tipo: TipoObra): LucideIcon {
  if (tipo === "Casa" || tipo === "Dúplex" || tipo === "PH") return Home;
  if (tipo === "Local comercial" || tipo === "Complejo comercial") return Store;
  if (tipo === "Barrio abierto" || tipo === "Barrio cerrado") return Warehouse;
  return Building2;
}
