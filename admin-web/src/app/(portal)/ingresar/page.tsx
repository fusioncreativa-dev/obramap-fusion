import type { Metadata } from "next";
import { LoginForm } from "./login-form";
import { AuthAside } from "@/components/form/auth-aside";

export const metadata: Metadata = { title: "Ingresar · ObraMap" };

export default function IngresarPage() {
  return (
    <div className="grid min-h-[calc(100dvh-4rem)] lg:grid-cols-[1fr_1.1fr]">
      <AuthAside title="Volvé a tus obras guardadas y alertas" items={["Tus favoritos en un solo lugar", "Ficha completa y observatorio con Plus y Premium", "Tu plan y tus recibos en Mi cuenta"]} />
      <div className="flex items-center justify-center bg-surface px-4 py-10">
        <LoginForm />
      </div>
    </div>
  );
}
