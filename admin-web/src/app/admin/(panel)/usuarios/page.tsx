import type { Metadata } from "next";
import { UsuariosManager } from "./usuarios-manager";

export const metadata: Metadata = { title: "Usuarios y bloqueos · ObraMap Admin" };

export default function Page() {
  return <UsuariosManager />;
}
