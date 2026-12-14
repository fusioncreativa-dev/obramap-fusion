import type { Metadata } from "next";
import { ObrasNuevo } from "./obras-nuevo";

/** Propuesta en revisión: no se indexa hasta que reemplace a /obras. */
export const metadata: Metadata = { title: "Obras (propuesta) · ObraMap", robots: { index: false, follow: false } };

export default function ObrasNuevoPage() {
  return <ObrasNuevo />;
}
