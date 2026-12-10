import type { Metadata } from "next";
import { FotosManager } from "./fotos-manager";

export const metadata: Metadata = { title: "Limpieza de fotos · ObraMap Admin" };

export default function Page() {
  return <FotosManager />;
}
