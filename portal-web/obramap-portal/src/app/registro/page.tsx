import type { Metadata } from "next";
import { RegistroWizard } from "./registro-wizard";

export const metadata: Metadata = { title: "Crear cuenta · ObraMap" };

export default function RegistroPage() {
  return (
    <div className="bg-surface px-4 py-8 md:py-12">
      <RegistroWizard />
    </div>
  );
}
