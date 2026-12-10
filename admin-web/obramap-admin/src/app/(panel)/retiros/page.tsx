import type { Metadata } from "next";
import { SolicitudesView } from "@/components/solicitudes-view";
import { RETIROS } from "@/lib/data";

export const metadata: Metadata = { title: "Pedidos de retiro · ObraMap Admin" };

export default function RetirosPage() {
  return <SolicitudesView tipo="retiro" inicial={RETIROS} />;
}
