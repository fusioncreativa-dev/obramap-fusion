import type { Metadata } from "next";
import { AdministradoresManager } from "./administradores-manager";

export const metadata: Metadata = { title: "Administradores · ObraMap Admin" };

export default function Page() {
  return <AdministradoresManager />;
}
