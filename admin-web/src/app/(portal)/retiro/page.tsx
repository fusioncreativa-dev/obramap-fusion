import type { Metadata } from "next";
import { RetiroForm } from "./retiro-form";

export const metadata: Metadata = { title: "Pedir retiro de una obra · ObraMap" };

export default function RetiroPage() {
  return <RetiroForm />;
}
