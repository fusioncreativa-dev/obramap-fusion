import type { Metadata } from "next";
import { SubirObraForm } from "./subir-obra-form";

export const metadata: Metadata = { title: "Subir obra · Administrador ObraMap" };

export default function SubirObraPage() {
  return <SubirObraForm />;
}
