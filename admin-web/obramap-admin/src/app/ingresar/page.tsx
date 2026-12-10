import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Ingresar · ObraMap Admin" };

export default function IngresarPage() {
  return <LoginForm />;
}
