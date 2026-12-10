import { Check } from "lucide-react";
import { PLANES } from "@/lib/data";
import { ButtonLink } from "./ui";

/** Tarjetas de los tres planes (inicio y página de planes). */
export function PlanCards() {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {PLANES.map((p) => (
        <div key={p.id} className={`relative flex flex-col rounded-card border p-6 ${p.destacado ? "border-navy bg-navy text-white shadow-float" : "border-line bg-white shadow-card"}`}>
          {p.destacado && <span className="absolute -top-3 left-6 rounded-full bg-green px-3 py-1 text-xs font-bold text-white">Para desarrolladores</span>}
          <p className={`font-display text-lg font-semibold ${p.destacado ? "text-green" : "text-navy"}`}>{p.nombre}</p>
          <p className="mt-2 flex items-baseline gap-1">
            <span className="font-display text-4xl font-bold whitespace-nowrap">{p.precio}</span>
            <span className={`text-sm ${p.destacado ? "text-white/70" : "text-muted"}`}>{p.nota}</span>
          </p>
          <ul className="mt-5 flex-1 space-y-2.5 text-sm">
            {p.items.map((i) => (
              <li key={i} className="flex gap-2"><Check size={18} className="mt-px shrink-0 text-green" /> {i}</li>
            ))}
          </ul>
          <ButtonLink href={p.id === "basico" ? "/registro" : `/mi-cuenta?tab=plan&plan=${p.id}`} variant={p.destacado ? "primary" : p.id === "plus" ? "secondary" : "outline"} className="mt-6 w-full">
            {p.id === "basico" ? "Crear cuenta gratis" : `Elegir ${p.nombre}`}
          </ButtonLink>
        </div>
      ))}
    </div>
  );
}
