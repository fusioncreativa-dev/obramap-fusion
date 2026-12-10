import type { Metadata } from "next";
import { ValoresEditor } from "./valores-editor";

export const metadata: Metadata = { title: "Valores para relevadores · ObraMap Admin" };

export default function ValoresPage() {
  return <ValoresEditor />;
}
