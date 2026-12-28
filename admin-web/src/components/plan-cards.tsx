"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, CreditCard, RefreshCw, Sparkles } from "lucide-react";
import { PLANES } from "@/lib/data";
import { createClient } from "@/lib/supabase/client";
import { ButtonLink } from "./ui";

type PlanDisplay = {
  id: "basico" | "plus" | "premium";
  nombre: string;
  precio: string;
  precioNum: number;
  nota: string;
  items: string[];
  destacado?: boolean;
};

type CardItem = {
  key: string;
  planId: "basico" | "plus" | "premium";
  colaborador?: boolean;
  nombre: string;
  subtitulo: string;
  precio: string;
  precioAnterior?: string;
  nota: string;
  badge?: { text: string; tone: "green" | "soft" };
  items: string[];
  destacado?: boolean;
  ctaLabel: string;
  buttonVariant: "outline" | "green" | "mp";
};

const BASE_PRECIOS: Record<"basico" | "plus" | "premium", number> = {
  basico: 0,
  plus: 79000,
  premium: 119000,
};

const formatArs = (n: number) => `$${Math.round(n).toLocaleString("es-AR")}`;

/** Tarjetas de los planes en 4 columnas ordenadas de menor a mayor valor. */
export function PlanCards() {
  const router = useRouter();
  const [planes, setPlanes] = useState<PlanDisplay[]>(
    (PLANES as Array<Omit<PlanDisplay, "precioNum">>).map((p) => ({
      ...p,
      precioNum: BASE_PRECIOS[p.id],
    })),
  );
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
        (PLANES as Array<Omit<PlanDisplay, "precioNum">>).map((p) => {
          const db = byId.get(p.id);
          const precioNum = db ? Number(db.precio_mensual) : BASE_PRECIOS[p.id];
          if (!db) return { ...p, precioNum };
          return {
            ...p,
            nombre: db.nombre || p.nombre,
            precioNum,
            precio: p.id === "basico" || precioNum === 0 ? "Gratis" : formatArs(precioNum),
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

  const suscribirse = async (planId: "plus" | "premium", colaborador = false) => {
    const key = colaborador ? "plus-colab" : planId;
    setError("");
    setLoadingPlan(key);
    try {
      const res = await fetch("/api/mercadopago/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, colaborador }),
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

  const basico = planes.find((p) => p.id === "basico")!;
  const plus = planes.find((p) => p.id === "plus")!;
  const premium = planes.find((p) => p.id === "premium")!;
  const plusColabPrecio = Math.round(plus.precioNum * 0.5);

  const cards: CardItem[] = [
    {
      key: "basico",
      planId: "basico",
      nombre: basico.nombre,
      subtitulo: "Para explorar el mapa",
      precio: basico.precio,
      nota: basico.nota,
      items: basico.items,
      ctaLabel: "Crear cuenta gratis",
      buttonVariant: "outline",
    },
    {
      key: "plus-colab",
      planId: "plus",
      colaborador: true,
      nombre: "Plus Colaborador",
      subtitulo: "Agentes inmobiliarios",
      precio: formatArs(plusColabPrecio),
      precioAnterior: formatArs(plus.precioNum),
      nota: "por mes",
      badge: { text: "50% OFF · 4 obras/mes", tone: "soft" },
      items: [
        "Todo lo incluido en el plan Plus",
        "50% de descuento colaborando con 4 obras aprobadas por mes",
        "Ficha completa, alertas, observatorio y Meta Ads",
        "Sin necesidad de crear otra cuenta",
      ],
      ctaLabel: "Elegir Colaborador",
      buttonVariant: "green",
    },
    {
      key: "plus",
      planId: "plus",
      nombre: plus.nombre,
      subtitulo: "Profesionales e inversores",
      precio: plus.precio,
      nota: plus.nota,
      items: plus.items,
      ctaLabel: "Suscribirme",
      buttonVariant: "mp",
    },
    {
      key: "premium",
      planId: "premium",
      nombre: premium.nombre,
      subtitulo: "Empresas y desarrolladores",
      precio: premium.precio,
      nota: premium.nota,
      badge: { text: "Para desarrolladores", tone: "green" },
      items: premium.items,
      destacado: true,
      ctaLabel: "Suscribirme",
      buttonVariant: "green",
    },
  ];

  return (
    <div>
      {error && (
        <p role="alert" className="mb-5 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const isLoading = loadingPlan === c.key;
          return (
            <div
              key={c.key}
              className={`relative flex flex-col rounded-card border p-5 transition-shadow ${
                c.destacado
                  ? "border-navy bg-navy text-white shadow-float"
                  : c.colaborador
                    ? "border-green/50 bg-white shadow-card ring-1 ring-green/15"
                    : "border-line bg-white shadow-card"
              }`}
            >
              {c.badge && (
                <span
                  className={`absolute -top-3 left-5 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold shadow-sm ${
                    c.badge.tone === "green"
                      ? "bg-green text-white"
                      : "border border-green/35 bg-white text-green"
                  }`}
                >
                  {c.badge.tone === "soft" && <Sparkles size={11} />}
                  {c.badge.text}
                </span>
              )}

              <p className={`font-display text-lg font-bold ${c.destacado ? "text-green" : "text-navy"}`}>
                {c.nombre}
              </p>
              <p className={`text-xs ${c.destacado ? "text-white/70" : "text-muted"}`}>
                {c.subtitulo}
              </p>

              <div className="mt-3 min-h-[3.75rem]">
                {c.precioAnterior ? (
                  <p className="text-xs font-medium text-muted line-through">
                    {c.precioAnterior} / mes
                  </p>
                ) : (
                  <p className="text-xs text-transparent select-none" aria-hidden>
                    -
                  </p>
                )}
                <p className="flex items-baseline gap-1">
                  <span
                    className={`font-display text-3xl font-extrabold whitespace-nowrap ${
                      c.colaborador ? "text-green" : ""
                    }`}
                  >
                    {c.precio}
                  </span>
                  <span className={`text-xs ${c.destacado ? "text-white/70" : "text-muted"}`}>
                    {c.nota}
                  </span>
                </p>
              </div>

              {c.planId !== "basico" ? (
                <p
                  className={`mt-1 flex items-center gap-1.5 text-[11px] ${
                    c.destacado ? "text-white/75" : "text-muted"
                  }`}
                >
                  <RefreshCw size={11} className="shrink-0" /> Mensual con Mercado Pago
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-transparent select-none" aria-hidden>
                  -
                </p>
              )}

              <ul className="mt-5 flex-1 space-y-2.5 text-[13px] leading-snug">
                {c.items.map((i) => (
                  <li key={i} className="flex gap-2">
                    <Check size={16} className="mt-0.5 shrink-0 text-green" />
                    <span>{i}</span>
                  </li>
                ))}
              </ul>

              {c.buttonVariant === "outline" ? (
                <ButtonLink href="/registro" variant="outline" className="mt-6 w-full">
                  {c.ctaLabel}
                </ButtonLink>
              ) : (
                <button
                  type="button"
                  disabled={loadingPlan !== null}
                  onClick={() => suscribirse(c.planId as "plus" | "premium", !!c.colaborador)}
                  className={`mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition disabled:opacity-60 ${
                    c.buttonVariant === "green"
                      ? "bg-green text-white hover:bg-green-600"
                      : "bg-[#009ee3] text-white hover:bg-[#0089c7]"
                  }`}
                >
                  <CreditCard size={16} />
                  {isLoading ? "Redirigiendo…" : c.ctaLabel}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
