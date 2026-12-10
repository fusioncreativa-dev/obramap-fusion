import type { Metadata } from "next";
import { MiCuenta } from "./mi-cuenta";

export const metadata: Metadata = { title: "Mi cuenta · ObraMap" };

export default function MiCuentaPage() {
  return <MiCuenta />;
}
