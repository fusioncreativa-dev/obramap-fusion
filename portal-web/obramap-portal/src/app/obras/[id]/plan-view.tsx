"use client";

import { useState, type ReactNode } from "react";
import { Eye } from "lucide-react";

/**
 * Solo para el diseño: permite ver la ficha como Básico (o sin cuenta) y como Plus/Premium.
 * En producción el plan sale de la sesión del usuario y esta barra no existe.
 */
export function PlanView({ children, label = "Ver la ficha como:", initial = "basico" }: { children: ReactNode; label?: string; initial?: "basico" | "plus" }) {
  const [plan, setPlan] = useState<"basico" | "plus">(initial);
  return (
    <div data-plan={plan}>
      <div className="border-b border-amber/40 bg-amber-50">
        <div className="container-page flex flex-wrap items-center gap-3 py-2 text-sm">
          <span className="flex items-center gap-1.5 font-semibold text-[#8a6400]"><Eye size={16} /> Vista de diseño · {label}</span>
          <div className="flex rounded-full bg-white p-1 shadow-sm">
            {([["basico", "Básico o sin cuenta"], ["plus", "Plus o Premium"]] as const).map(([v, l]) => (
              <button key={v} data-set-plan={v} onClick={() => setPlan(v)} aria-pressed={plan === v}
                className={`rounded-full px-3 py-1 font-semibold ${plan === v ? "bg-navy text-white" : "text-navy"}`}>{l}</button>
            ))}
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}
