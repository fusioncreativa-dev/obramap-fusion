import type { Metadata } from "next";
import { RolProvider } from "@admin/components/role";

export const metadata: Metadata = {
  title: "ObraMap · Administrador",
  description: "Administrador web de ObraMap para el equipo de Inversiones Mendoza.",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <RolProvider>{children}</RolProvider>;
}
