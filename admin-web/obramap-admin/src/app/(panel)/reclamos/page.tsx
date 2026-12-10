import type { Metadata } from "next";
import { SolicitudesView } from "@/components/solicitudes-view";
import { RECLAMOS } from "@/lib/data";

export const metadata: Metadata = { title: "Reclamos de obra · ObraMap Admin" };

export default function ReclamosPage() {
  return <SolicitudesView tipo="reclamo" inicial={RECLAMOS} />;
}
