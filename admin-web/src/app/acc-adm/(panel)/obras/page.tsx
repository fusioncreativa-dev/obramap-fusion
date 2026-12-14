import type { Metadata } from "next";
import { ObrasManager } from "./obras-manager";

export const metadata: Metadata = { title: "Obras · Administrador ObraMap" };

export default function ObrasAdminPage() {
  return <ObrasManager />;
}
