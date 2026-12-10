import type { Metadata } from "next";
import { AlertasManager } from "./alertas-manager";

export const metadata: Metadata = { title: "Alertas por zona · ObraMap" };

export default function AlertasPage() {
  return <AlertasManager />;
}
