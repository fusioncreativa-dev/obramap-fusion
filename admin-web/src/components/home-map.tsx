"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, MapPin, X } from "lucide-react";
import { ObrasMap } from "./obras-map";
import { ObraArt } from "./obra-art";
import { type Obra, GRUPOS, grupoDeEtapa, fotoObra } from "@/lib/data";

/**
 * Inicio: mapa ilustrado + lista de las últimas obras aprobadas.
 * Tocar una fila marca su pin en el mapa, y tocar un pin marca la fila.
 */
export function HomeMap({ obras, recientes }: { obras: Obra[]; recientes: Obra[] }) {
  const [sel, setSel] = useState<string | undefined>(recientes[0]?.id);

  return (
    <div className="grid grid-cols-1 overflow-hidden rounded-[1.25rem] border border-line bg-white lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <ObrasMap
        obras={obras}
        selectedId={sel}
        onSelect={setSel}
        onClose={() => setSel(undefined)}
        renderPopup={(o) => <Popup obra={o} onClose={() => setSel(undefined)} />}
        className="h-[22rem] sm:h-[28rem] lg:h-[36rem]"
      />

      <div className="flex flex-col border-t border-line lg:border-l lg:border-t-0">
        <div className="flex items-baseline justify-between gap-3 px-5 pb-3 pt-5">
          <h3 className="text-base font-semibold text-navy">Recién aprobadas</h3>
          <span className="text-xs text-muted">Datos de muestra</span>
        </div>
        <ol className="flex-1 divide-y divide-line">
          {recientes.map((o) => {
            const g = GRUPOS[grupoDeEtapa(o.etapa)];
            const on = o.id === sel;
            return (
              <li key={o.id}>
                <button
                  type="button"
                  onClick={() => setSel(on ? undefined : o.id)}
                  aria-pressed={on}
                  className={`flex w-full items-center gap-4 px-5 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue ${on ? "bg-blue-50" : "hover:bg-surface"}`}
                >
                  <ObraArt src={fotoObra(o.id)} alt="" variant={o.foto} enObra={o.etapa !== "Finalizada"} className="size-14 shrink-0 rounded-lg" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-navy">{o.direccion}</span>
                    <span className="block truncate text-sm text-muted">{o.tipo}, {o.localidad}</span>
                  </span>
                  <span className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                    <span className="flex items-center gap-1.5 text-xs font-medium text-navy">
                      <span className="size-2 rounded-full" style={{ background: g.color }} /> {o.etapa}
                    </span>
                    <span className="text-xs tabular-nums text-muted">{o.actualizada.slice(0, 5)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <Link href="/obras-nuevo" className="flex items-center justify-between border-t border-line px-5 py-4 font-semibold text-navy hover:bg-surface">
          Abrir el mapa completo <ArrowUpRight size={18} className="text-green" />
        </Link>
      </div>
    </div>
  );
}

function Popup({ obra, onClose }: { obra: Obra; onClose: () => void }) {
  return (
    <article className="relative flex gap-3 rounded-xl bg-white p-3 shadow-float">
      <ObraArt src={fotoObra(obra.id)} alt="" variant={obra.foto} enObra={obra.etapa !== "Finalizada"} className="h-20 w-20 shrink-0 rounded-lg" />
      <div className="min-w-0 flex-1 pr-7">
        <p className="text-xs font-semibold text-blue">{obra.tipo}</p>
        <p className="truncate font-display font-semibold text-navy">{obra.direccion}</p>
        <p className="flex items-center gap-1 truncate text-xs text-muted"><MapPin size={12} className="shrink-0" /> {obra.localidad}, {obra.departamento}</p>
        <Link href={`/obras-nuevo/${obra.id}`} className="-my-2 inline-flex min-h-11 items-center text-sm font-semibold text-green hover:underline">Ver ficha</Link>
      </div>
      <button aria-label="Cerrar" onClick={onClose} className="absolute right-0 top-0 flex size-11 items-center justify-center text-muted hover:text-navy"><X size={16} /></button>
    </article>
  );
}
