import type { Metadata } from "next";
import { ObrasExplorer } from "./obras-explorer";

export const metadata: Metadata = { title: "Obras en el mapa · ObraMap" };

export default function ObrasPage() {
  return <ObrasExplorer />;
}
