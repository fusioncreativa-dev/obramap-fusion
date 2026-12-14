import type { Metadata } from "next";
import { DestacadosManager } from "./destacados-manager";

export const metadata: Metadata = { title: "Destacados · ObraMap Admin" };

export default function Page() {
  return <DestacadosManager />;
}
