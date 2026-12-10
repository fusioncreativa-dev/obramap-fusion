import type { Metadata } from "next";
import { SuscriptoresManager } from "./suscriptores-manager";

export const metadata: Metadata = { title: "Suscriptores y precios · ObraMap Admin" };

export default function Page() {
  return <SuscriptoresManager />;
}
