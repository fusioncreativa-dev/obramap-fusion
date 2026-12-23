"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CreditCard, RefreshCw } from "lucide-react";
import { PLANES } from "@/lib/data";
import { createClient } from "@/lib/supabase/client";
import { ButtonLink } from "./ui";

type PlanDisplay = {
  id: "basico" | "plus" | "premium";
  nombre: string;
  precio: string;
  nota: string;
  items: string[];
  destacado?: boolean;
};

/** Tarjetas de los tres planes con suscripción mensual automática vía Mercado Pago. */
export function PlanCards() {
  const router = useRouter();
  const [planes, setPlanes] = useState<PlanDisplay[]>(PLANES as PlanDisplay[]);
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("planes")
        .select("id, nombre, precio_mensual, beneficios");

      if (!data || data.length === 0) return;

      const byId = new Map(data.map((r) => [r.id, r]));
      setPlanes(
        (PLANES as PlanDisplay[]).map((p) => {
          const db = byId.get(p.id);
          if (!db) return p;
          return {
            ...p,
            nombre: db.nombre || p.nombre,
            precio:
              p.id === "basico" || db.precio_mensual === 0
                ? "Gratis"
                : `$${Number(db.precio_mensual).toLocaleString("es-AR")}`,
            items:
              Array.isArray(db.beneficios) && db.beneficios.length > 0
                ? db.beneficios
                : p.items,
          };
        }),
      );
    };
    load();
  }, []);

  const suscribirse = async (planId: "plus" | "premium") => {
    setError("");
    setLoadingPlan(planId);
    try {
      const res = await fetch("/api/mercadopago/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      const json = await res.json().catch(() => ({}));

      if (res.status === 401 || json.requireAuth) {
        router.push("/ingresar?next=/planes");
        return;
      }

      if (!res.ok || !json.initPoint) {
        setError(json.error ?? "No se pudo iniciar la suscripción con Mercado Pago.");
        setLoadingPlan(null);
        return;
      }

      window.location.href = json.initPoint;
    } catch {
      setError("Error de conexión al iniciar la suscripción. Intentá nuevamente.");
      setLoadingPlan(null);
    }
  };

  return (
    <div>
      {error && (
        <p role="alert" className="mb-5 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <div className="grid gap-5 md:grid-cols-3">
        {planes.map((p) => (
          <div
            key={p.id}
            className={`relative flex flex-col rounded-card border p-6 ${
              p.destacado ? "border-navy bg-navy text-white shadow-float" : "border-line bg-white shadow-card"
            }`}
          >
            {p.destacado && (
              <span className="absolute -top-3 left-6 rounded-full bg-green px-3 py-1 text-xs font-bold text-white">
                Para desarrolladores
              </span>
            )}
            <p className={`font-display text-lg font-semibold ${p.destacado ? "text-green" : "text-navy"}`}>
              {p.nombre}
            </p>
            <p className="mt-2 flex items-baseline gap-1">
              <span className="font-display text-4xl font-bold whitespace-nowrap">{p.precio}</span>
              <span className={`text-sm ${p.destacado ? "text-white/70" : "text-muted"}`}>{p.nota}</span>
            </p>
            {p.id !== "basico" && (
              <p className={`mt-1.5 flex items-center gap-1.5 text-xs ${p.destacado ? "text-white/75" : "text-muted"}`}>
                <RefreshCw size={12} /> Cobro automático mensual con Mercado Pago
              </p>
            )}
            <ul className="mt-5 flex-1 space-y-2.5 text-sm">
              {p.items.map((i) => (
                <li key={i} className="flex gap-2">
                  <Check size={18} className="mt-px shrink-0 text-green" /> {i}
                </li>
              ))}
            </ul>
            {p.id === "basico" ? (
              <ButtonLink href="/registro" variant="outline" className="mt-6 w-full">
                Crear cuenta gratis
              </ButtonLink>
            ) : (
              <button
                type="button"
                disabled={loadingPlan !== null}
                onClick={() => suscribirse(p.id as "plus" | "premium")}
                className={`mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition disabled:opacity-60 ${
                  p.destacado
                    ? "bg-green text-white hover:bg-green-600"
                    : "bg-[#009ee3] text-white hover:bg-[#0089c7]"
                }`}
              >
                <CreditCard size={17} />
                {loadingPlan === p.id ? "Redirigiendo…" : `Suscribirme con Mercado Pago`}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
