import type { Metadata } from "next";
import { BarChart3, Building2, MapPinned, Info } from "lucide-react";
import { PlanView } from "@/app/(portal)/obras/[id]/plan-view";
import { ButtonLink } from "@/components/ui";
import { STATS } from "@/lib/data";

export const metadata: Metadata = { title: "Observatorio de la construcción · ObraMap" };

/**
 * Observatorio de la construcción (documento guía, módulo 8).
 * Básico: ve los dos indicadores; los gráficos aparecen desenfocados con el mensaje
 * "Disponible solo en los planes Plus y Premium". Plus y Premium ven todo.
 * Filtros por período, evolución mensual y exportación quedan para la segunda etapa.
 */
type Serie = { t: string; d: string; datos: [string, number][] };

const SERIES: Serie[] = [
  { t: "Obras por departamento", d: "Obras aprobadas en cada departamento.", datos: [["Luján de Cuyo", 312], ["Godoy Cruz", 241], ["Capital", 198], ["Guaymallén", 176], ["Maipú", 149], ["Las Heras", 118], ["San Rafael", 52], ["Otros", 38]] },
  { t: "Obras por tipología", d: "Tipo de obra informado por el relevador.", datos: [["Casa", 486], ["Edificio", 214], ["Dúplex", 168], ["Barrio cerrado", 121], ["Complejo de departamentos", 98], ["Local comercial", 87], ["PH", 64], ["Otros", 46]] },
  { t: "Obras por etapa", d: "Etapa actual según el último avance aprobado.", datos: [["Terreno preparado", 94], ["Excavación", 118], ["Cimientos", 162], ["Estructura", 287], ["Mampostería", 241], ["Terminaciones", 203], ["Finalizada", 179]] },
];

function Barras({ serie }: { serie: Serie }) {
  const max = Math.max(...serie.datos.map(([, v]) => v));
  return (
    <ul className="space-y-3">
      {serie.datos.map(([k, v]) => (
        <li key={k} className="grid grid-cols-[minmax(0,9.5rem)_1fr_3rem] items-center gap-3 text-sm">
          <span className="truncate text-ink" title={k}>{k}</span>
          <span className="h-3 overflow-hidden rounded-full bg-surface">
            <span className="block h-full rounded-full bg-blue" style={{ width: `${(v / max) * 100}%` }} />
          </span>
          <span className="text-right font-semibold tabular-nums text-navy">{v.toLocaleString("es-AR")}</span>
        </li>
      ))}
    </ul>
  );
}

function Grafico({ serie, bloqueado }: { serie: Serie; bloqueado?: boolean }) {
  return (
    <article className="relative overflow-hidden rounded-card border border-line bg-white p-6 shadow-card">
      <h2 className="text-lg font-bold text-navy">{serie.t}</h2>
      <p className="mb-5 mt-1 text-sm text-muted">{serie.d}</p>
      <div className={bloqueado ? "pointer-events-none select-none blur-[7px] opacity-60" : ""} aria-hidden={bloqueado || undefined}>
        <Barras serie={serie} />
      </div>
      {bloqueado && (
        <div className="absolute inset-0 top-16 flex flex-col items-center justify-center gap-3 bg-white/50 p-4 text-center">
          <span className="flex size-10 items-center justify-center rounded-full bg-navy text-white"><BarChart3 size={18} /></span>
          <p className="font-semibold text-navy">Disponible solo en los planes Plus y Premium</p>
          <ButtonLink href="/planes" size="sm">Suscribirme</ButtonLink>
        </div>
      )}
    </article>
  );
}

export default function ObservatorioPage() {
  return (
    <PlanView label="Ver el observatorio como:">
      <section className="bg-brand-gradient text-white">
        <div className="container-page py-10 md:py-14">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold"><BarChart3 size={14} className="text-green" /> Estadísticas</span>
          <h1 className="mt-4 text-3xl font-extrabold md:text-4xl">Observatorio de la construcción</h1>
          <p className="mt-2 max-w-2xl text-white/80">Cuánto y dónde se construye en Mendoza, según las obras relevadas y aprobadas en ObraMap.</p>
        </div>
      </section>

      <section className="container-page py-10">
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { icon: Building2, v: STATS.obras.toLocaleString("es-AR"), t: "Obras aprobadas" },
            { icon: MapPinned, v: String(STATS.departamentos), t: "Departamentos representados" },
          ].map(({ icon: Icon, v, t }) => (
            <div key={t} className="flex items-center gap-4 rounded-card border border-line bg-white p-6 shadow-card">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-green-50 text-green"><Icon size={28} /></span>
              <div>
                <p className="font-display text-4xl font-extrabold text-navy">{v}</p>
                <p className="text-sm text-muted">{t}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="plan-full mt-6 grid gap-6 lg:grid-cols-3">
          {SERIES.map((s) => <Grafico key={s.t} serie={s} />)}
        </div>
        <div className="plan-lock mt-6 grid gap-6 lg:grid-cols-3">
          {SERIES.map((s) => <Grafico key={s.t} serie={s} bloqueado />)}
        </div>

        <p className="mt-8 flex gap-2 rounded-xl bg-blue-50 p-4 text-sm text-blue">
          <Info size={18} className="mt-0.5 shrink-0" />
          Las estadísticas se calculan solo con las obras relevadas en la plataforma; no equivalen al total de obras ni a los permisos municipales.
        </p>
        <p className="mt-3 text-xs text-muted">Datos de muestra para el diseño. Filtros por período, evolución mensual y exportación de informes: segunda etapa.</p>
      </section>
    </PlanView>
  );
}
