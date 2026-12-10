import type { Metadata } from "next";
import { VerificacionesManager } from "./verificaciones-manager";

export const metadata: Metadata = { title: "Verificación de registros · ObraMap Admin" };

export default function VerificacionesPage() {
  return <VerificacionesManager />;
}
