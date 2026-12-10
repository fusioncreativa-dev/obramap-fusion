import type { Metadata } from "next";
import { DestacadosExplorer } from "./destacados-explorer";

export const metadata: Metadata = { title: "Desarrollos destacados · ObraMap" };

export default function DestacadosPage() {
  return <DestacadosExplorer />;
}
