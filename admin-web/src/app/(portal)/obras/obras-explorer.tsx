"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Search, MapPin, X, Heart, ChevronRight, LocateFixed, Plus, Minus, Map as MapIcon } from "lucide-react";
import { DEPARTAMENTOS, ETAPAS, GRUPOS, OBRAS, TIPOS_OBRA, fotoObra, grupoDeEtapa, type Etapa, type GrupoEtapa, type Obra, type TipoObra } from "@/lib/data";
import { createClient } from "@/lib/supabase/client";
import { ObrasMap } from "@/components/obras-map";
import { ObraArt } from "@/components/obra-art";
import { EtapaBadge, ObraCard } from "@/components/obra-card";

const selectCls =
  "h-11 w-full min-w-0 rounded-full border border-line bg-white pl-4 pr-9 text-sm font-medium text-navy outline-none focus-visible:border-blue appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%235b6b80%22 stroke-width=%223%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[right_0.9rem_center] bg-no-repeat";

/**
 * Obras (documento guía, módulo 2): grilla de obras aprobadas con búsqueda simple
 * (texto, tipo, departamento, etapa) y un interruptor para mostrar el mapa.
 * Con el mapa activo: listado a la izquierda y mapa a la derecha (en celular, mapa arriba).
 */
export function ObrasExplorer() {
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState("");
  const [depto, setDepto] = useState("");
  const [etapa, setEtapa] = useState("");
  const [grupo, setGrupo] = useState<GrupoEtapa | "">("");
  const [selected, setSelected] = useState<string | undefined>();
  const [mapa, setMapa] = useState(true);
  const [dbObras, setDbObras] = useState<Obra[]>([]);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("v_obras_publicas")
        .select("*")
        .order("actualizado_en", { ascending: false });
      if (data && data.length > 0) {
        const mapped: Obra[] = data.map((row) => {
          const miniUrl = row.miniatura_path
            ? supabase.storage.from("fotos-miniaturas").getPublicUrl(row.miniatura_path).data.publicUrl
            : undefined;
          const tipoNombre = (row.tipo ?? "Casa") as TipoObra;
          return {
            id: row.id ?? crypto.randomUUID(),
            direccion: row.direccion ?? "",
            departamento: (row.departamento ?? "Capital") as Obra["departamento"],
            localidad: row.localidad ?? row.departamento ?? "",
            tipo: tipoNombre,
            etapa: (row.etapa ?? "Estructura") as Etapa,
            actualizada: row.actualizado_en
              ? new Date(row.actualizado_en).toLocaleDateString("es-AR")
              : "",
            x: 50,
            y: 50,
            lat: typeof row.lat === "number" ? row.lat : undefined,
            lng: typeof row.lng === "number" ? row.lng : undefined,
            foto: tipoNombre.toLowerCase().includes("edificio") ? "torre" : tipoNombre.toLowerCase().includes("casa") ? "casa" : "complejo",
            fotos: row.cantidad_fotos ?? 0,
            miniaturaUrl: miniUrl,
          };
        });
        setDbObras(mapped);
      }
    };
    load();
  }, []);

  const fuente = dbObras;

  const obras = useMemo(
    () =>
      fuente.filter(
        (o) =>
          (!q || `${o.direccion} ${o.localidad} ${o.departamento}`.toLowerCase().includes(q.toLowerCase())) &&
          (!tipo || o.tipo === tipo) &&
          (!depto || o.departamento === depto) &&
          (!etapa || o.etapa === etapa) &&
          (!grupo || grupoDeEtapa(o.etapa) === grupo),
      ),
    [fuente, q, tipo, depto, etapa, grupo],
  );
  const hasFilters = q || tipo || depto || etapa || grupo;
  const clear = () => { setQ(""); setTipo(""); setDepto(""); setEtapa(""); setGrupo(""); };

  return (
    <div data-map={mapa ? "on" : "off"}>
      {/* Encabezado y búsqueda simple */}
      <div className="border-b border-line bg-white">
        <div className="obras-head container-page py-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-navy md:text-3xl">Obras</h1>
              <p className="text-sm text-muted"><strong className="text-navy">{obras.length} obras</strong> aprobadas en Mendoza</p>
            </div>
            {/* Interruptor del mapa */}
            <button type="button" role="switch" aria-checked={mapa} data-toggle-map onClick={() => setMapa(!mapa)}
              className="map-switch flex h-11 items-center gap-3 rounded-full border border-line bg-white pl-4 pr-2 font-semibold text-navy shadow-card hover:border-green">
              <MapIcon size={18} className="text-green" /> Mostrar mapa
              <span className="switch-track relative h-6 w-11 rounded-full bg-line transition-colors">
                <span className="switch-dot absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform" />
              </span>
            </button>
          </div>

          <form onSubmit={(e) => e.preventDefault()} className="grid grid-cols-2 gap-2 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_auto]">
            <label className="relative col-span-2 lg:col-span-1">
              <span className="sr-only">Buscar</span>
              <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Calle, localidad o departamento" className="h-11 w-full rounded-full border border-line bg-surface pl-11 pr-4 text-base outline-none focus-visible:border-blue" />
            </label>
            <select aria-label="Tipo de obra" value={tipo} onChange={(e) => setTipo(e.target.value)} className={selectCls}>
              <option value="">Tipo de obra</option>
              {TIPOS_OBRA.map((t) => <option key={t}>{t}</option>)}
            </select>
            <select aria-label="Departamento" value={depto} onChange={(e) => setDepto(e.target.value)} className={selectCls}>
              <option value="">Departamento</option>
              {DEPARTAMENTOS.map((t) => <option key={t}>{t}</option>)}
            </select>
            <select aria-label="Etapa" value={etapa} onChange={(e) => setEtapa(e.target.value)} className={selectCls}>
              <option value="">Etapa</option>
              {ETAPAS.map((t) => <option key={t}>{t}</option>)}
            </select>
            <button className="h-11 rounded-full bg-green px-6 font-semibold text-white hover:bg-green-600">Buscar</button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Chip active={!grupo} onClick={() => setGrupo("")}>Todas</Chip>
            {(Object.keys(GRUPOS) as GrupoEtapa[]).map((g) => (
              <Chip key={g} active={grupo === g} onClick={() => setGrupo(g)} dot={GRUPOS[g].color}>{GRUPOS[g].label}</Chip>
            ))}
            {hasFilters && (
              <button onClick={clear} className="ml-1 flex items-center gap-1 text-sm font-semibold text-blue hover:underline"><X size={14} /> Limpiar filtros</button>
            )}
          </div>
        </div>
      </div>

      {/* Sin mapa: grilla */}
      <section className="obras-grid bg-surface py-8">
        <div className="container-page">
          {obras.length > 0 ? (
            <>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {obras.map((o) => <ObraCard key={o.id} obra={o} />)}
              </div>
              <div className="mt-8 flex flex-col items-center gap-2">
                <button className="h-11 rounded-full border-2 border-navy px-6 font-semibold text-navy hover:bg-blue-50">Cargar más obras</button>
                <p className="text-xs text-muted">Mostrando {obras.length} de 1.284</p>
              </div>
            </>
          ) : <Vacio onClear={clear} />}
        </div>
      </section>

      {/* Con mapa: listado + mapa */}
      <section className="obras-split grid lg:h-[calc(100dvh-13.5rem)] lg:min-h-[26rem] lg:grid-cols-[26rem_1fr]">
        <div className="relative order-1 h-[46dvh] min-h-[19rem] lg:order-2 lg:h-full">
          <ObrasMap obras={obras} selectedId={selected} onSelect={setSelected} onClose={() => setSelected(undefined)} renderPopup={(o) => <PinCard obra={o} onClose={() => setSelected(undefined)} />} className="absolute inset-0" />
          <div className="absolute right-3 top-3 z-20 flex flex-col gap-2">
            <button aria-label="Mi ubicación" className="flex size-10 items-center justify-center rounded-full bg-white text-navy shadow-card hover:bg-surface"><LocateFixed size={18} /></button>
            <div className="flex flex-col overflow-hidden rounded-full bg-white shadow-card">
              <button aria-label="Acercar" className="flex size-10 items-center justify-center text-navy hover:bg-surface"><Plus size={18} /></button>
              <button aria-label="Alejar" className="flex size-10 items-center justify-center border-t border-line text-navy hover:bg-surface"><Minus size={18} /></button>
            </div>
          </div>
        </div>
        <ul className="order-2 space-y-3 overflow-y-auto border-r border-line bg-surface p-4 lg:order-1 md:px-6">
          {obras.map((o) => (
            <li key={o.id}>
              <article onClick={() => setSelected(o.id)}
                className={`flex cursor-pointer gap-3 rounded-card border bg-white p-3 shadow-card transition ${o.id === selected ? "border-green ring-2 ring-green/30" : "border-line"}`}>
                <ObraArt src={o.miniaturaUrl ?? fotoObra(o.id)} variant={o.foto} enObra={o.etapa !== "Finalizada"} className="h-24 w-28 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-blue">{o.tipo}</p>
                  <h2 className="truncate font-display font-semibold text-navy">{o.direccion}</h2>
                  <p className="flex items-center gap-1 truncate text-xs text-muted"><MapPin size={12} /> {o.localidad}, {o.departamento}</p>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <EtapaBadge etapa={o.etapa} />
                    <Link href={`/obras/${o.id}`} target="_blank" rel="noopener noreferrer" className="shrink-0 text-sm font-semibold text-green hover:underline">Ver ficha</Link>
                  </div>
                </div>
              </article>
            </li>
          ))}
          {obras.length === 0 && <li><Vacio onClear={clear} /></li>}
        </ul>
      </section>
    </div>
  );
}

/** Tarjeta que se abre al lado del pin. */
function PinCard({ obra, onClose }: { obra: Obra; onClose: () => void }) {
  const [fav, setFav] = useState(false);
  return (
    <article className="relative flex gap-3 rounded-card bg-white p-3 shadow-float">
      <ObraArt src={obra.miniaturaUrl ?? fotoObra(obra.id)} variant={obra.foto} enObra={obra.etapa !== "Finalizada"} className="h-24 w-24 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-blue">{obra.tipo}</p>
            <h2 className="truncate font-display font-semibold text-navy">{obra.direccion}</h2>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button aria-label={fav ? "Quitar de favoritos" : "Guardar en favoritos"} aria-pressed={fav} onClick={() => setFav(!fav)} className={fav ? "text-green" : "text-navy hover:text-green"}>
              <Heart size={20} fill={fav ? "currentColor" : "none"} />
            </button>
            <button aria-label="Cerrar" onClick={onClose} className="text-muted hover:text-navy"><X size={18} /></button>
          </div>
        </div>
        <p className="flex items-center gap-1 truncate text-xs text-muted"><MapPin size={12} className="shrink-0" /> {obra.localidad}, {obra.departamento}</p>
        <div className="mt-2 flex items-center justify-between">
          <EtapaBadge etapa={obra.etapa} />
          <Link href={`/obras/${obra.id}`} target="_blank" rel="noopener noreferrer" className="flex items-center text-sm font-semibold text-green">Ver ficha <ChevronRight size={16} /></Link>
        </div>
      </div>
    </article>
  );
}

function Vacio({ onClear }: { onClear: () => void }) {
  return (
    <div className="rounded-card border border-dashed border-line bg-white p-10 text-center">
      <p className="font-semibold text-navy">No encontramos obras con esos filtros</p>
      <p className="mt-1 text-sm text-muted">Probá con otro departamento o quitá algún filtro.</p>
      <button onClick={onClear} className="mt-4 text-sm font-semibold text-green hover:underline">Limpiar filtros</button>
    </div>
  );
}

function Chip({ active, onClick, dot, children }: { active: boolean; onClick: () => void; dot?: string; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={active}
      className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition ${active ? "bg-green text-white" : "border border-line bg-white text-navy hover:border-green"}`}>
      {dot && <span className="size-2 rounded-full" style={{ background: active ? "#fff" : dot }} />}
      {children}
    </button>
  );
}
