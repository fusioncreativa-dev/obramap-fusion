"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Map as MapIcon, MapPin, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { DEPARTAMENTOS, GRUPOS, grupoDeEtapa, type Etapa, type Obra, type TipoObra } from "@/lib/data";
import { ObrasMap } from "@/components/obras-map";
import { ObraArt } from "@/components/obra-art";

export function HomeV2MapaPreview() {
  const [obras, setObras] = useState<Obra[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | undefined>();

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("v_obras_publicas")
        .select("*")
        .order("actualizado_en", { ascending: false })
        .limit(6);

      if (data) {
        const mapped: Obra[] = data.map((row) => {
          const tipoNombre = (row.tipo ?? "Casa") as TipoObra;
          return {
            id: row.id ?? "",
            direccion: row.direccion ?? "",
            departamento: (row.departamento ?? "Capital") as Obra["departamento"],
            localidad: row.localidad ?? row.departamento ?? "",
            tipo: tipoNombre,
            etapa: (row.etapa ?? "Estructura") as Etapa,
            actualizada: row.actualizado_en
              ? new Date(row.actualizado_en).toLocaleDateString("es-AR", {
                  day: "2-digit",
                  month: "2-digit",
                })
              : "",
            x: 50,
            y: 50,
            lat: typeof row.lat === "number" ? row.lat : undefined,
            lng: typeof row.lng === "number" ? row.lng : undefined,
            foto: tipoNombre.toLowerCase().includes("edificio")
              ? "torre"
              : tipoNombre.toLowerCase().includes("casa")
                ? "casa"
                : "complejo",
            fotos: row.cantidad_fotos ?? 0,
            miniaturaUrl: row.miniatura_path
              ? supabase.storage.from("fotos-miniaturas").getPublicUrl(row.miniatura_path).data.publicUrl
              : undefined,
          };
        });
        setObras(mapped);
        if (mapped[0]?.id) setSelectedId(mapped[0].id);
      }
      setLoading(false);
    };
    load();
  }, []);

  return (
    <section className="relative z-20 -mt-20 pb-12 md:-mt-28">
      {/* Fondo claro solo por debajo de la línea de corte para que el mapa flote sobre el Hero */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 top-20 -z-10 bg-surface md:top-28" />
      <div className="container-page">
        <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-float">
          <div className="grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
            {/* Mapa real interactivo */}
            <div className="relative h-[360px] lg:h-[470px]">
              <ObrasMap
                obras={obras}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onClose={() => setSelectedId(undefined)}
                renderPopup={(o) => (
                  <article className="relative flex gap-3 rounded-xl border border-line bg-white p-2.5 shadow-float">
                    <button
                      type="button"
                      onClick={() => setSelectedId(undefined)}
                      aria-label="Cerrar"
                      className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-navy"
                    >
                      <X size={14} />
                    </button>
                    <ObraArt
                      src={o.miniaturaUrl}
                      variant={o.foto}
                      className="h-16 w-20 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0 pr-5">
                      <p className="text-[11px] font-medium text-muted">{o.tipo}</p>
                      <p className="truncate font-display text-sm font-bold text-navy">{o.direccion}</p>
                      <p className="flex items-center gap-1 truncate text-[11px] text-muted">
                        <MapPin size={11} /> {o.localidad}, {o.departamento}
                      </p>
                      <Link
                        href={`/obras/${o.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block text-xs font-semibold text-green hover:underline"
                      >
                        Ver ficha
                      </Link>
                    </div>
                  </article>
                )}
              />

              {/* Leyenda */}
              <div className="pointer-events-none absolute bottom-3 left-3 z-20 hidden flex-wrap items-center gap-3 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-navy shadow-sm sm:flex">
                {(["proximas", "construccion", "finalizadas"] as const).map((k) => (
                  <span key={k} className="inline-flex items-center gap-1.5">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ background: GRUPOS[k].color }}
                    />
                    {GRUPOS[k].label}
                  </span>
                ))}
              </div>
            </div>

            {/* Columna derecha: Recién aprobadas + botón destacado arriba */}
            <div className="flex flex-col border-t border-line lg:border-l lg:border-t-0">
              <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
                <h2 className="font-display text-sm font-bold text-navy">Recién aprobadas</h2>
                <Link
                  href="/obras"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-green px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-green-600"
                >
                  <MapIcon size={13} /> Abrir el mapa completo <ArrowUpRight size={13} />
                </Link>
              </div>

              <div className="flex-1 divide-y divide-line overflow-y-auto lg:max-h-[410px]">
                {loading ? (
                  <div className="space-y-3 p-5">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-12 animate-pulse rounded-xl bg-surface" />
                    ))}
                  </div>
                ) : obras.length === 0 ? (
                  <div className="p-8 text-center text-sm text-muted">
                    Todavía no hay obras aprobadas publicadas.
                  </div>
                ) : (
                  obras.map((o) => {
                    const g = GRUPOS[grupoDeEtapa(o.etapa)];
                    const active = o.id === selectedId;
                    return (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => setSelectedId(o.id)}
                        className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                          active ? "bg-blue-50/80" : "hover:bg-surface/70"
                        }`}
                      >
                        <ObraArt
                          src={o.miniaturaUrl}
                          variant={o.foto}
                          className="size-11 shrink-0 rounded-lg"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-sm font-bold text-navy">
                            {o.direccion}
                          </p>
                          <p className="truncate text-xs text-muted">
                            {o.tipo}, {o.localidad}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="flex items-center justify-end gap-1.5 text-[11px] font-semibold text-navy">
                            <span
                              className="size-2 rounded-full"
                              style={{ background: g.color }}
                            />
                            {o.etapa}
                          </p>
                          <p className="text-[11px] text-muted">{o.actualizada}</p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {!loading && obras.length < 4 && (
                <div className="border-t border-line bg-surface/60 px-5 py-4">
                  <p className="text-xs font-semibold text-navy">
                    ¿Recorrés tu ciudad?
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    Sumate como relevador o explorá las zonas con filtros avanzados en el mapa completo.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      href="/sumate"
                      className="inline-flex items-center rounded-full border border-navy/20 bg-white px-3 py-1 text-xs font-semibold text-navy hover:bg-blue-50"
                    >
                      Quiero sumarme
                    </Link>
                    <Link
                      href="/obras"
                      className="inline-flex items-center gap-1 rounded-full bg-navy px-3 py-1 text-xs font-semibold text-white hover:bg-navy/90"
                    >
                      Explorar filtros <ArrowUpRight size={12} />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Buscá por departamento */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-muted">
          <span className="font-semibold text-navy">Buscá por departamento:</span>
          {DEPARTAMENTOS.map((d) => (
            <Link
              key={d}
              href={`/obras?departamento=${encodeURIComponent(d)}`}
              className="rounded-full border border-line bg-white px-3 py-1 font-medium text-navy transition hover:border-green hover:text-green"
            >
              {d}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
