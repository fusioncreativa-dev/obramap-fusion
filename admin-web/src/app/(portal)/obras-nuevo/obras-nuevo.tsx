"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X, ChevronDown, Camera, List, Map as MapIcon, LayoutGrid, SlidersHorizontal } from "lucide-react";
import { DEPARTAMENTOS, ETAPAS, GRUPOS, OBRAS, TIPOS_OBRA, fotoObra, grupoDeEtapa, type GrupoEtapa, type Obra } from "@/lib/data";
import { ObrasMap } from "@/components/obras-map";
import { ObraArt } from "@/components/obra-art";
import { useQueryParam } from "@/lib/use-query";

type Vista = "mapa" | "grilla";
type Orden = "recientes" | "etapa";

/** "01/12/2026" → número ordenable. */
const fechaNum = (f: string) => { const [d, m, a] = f.split("/"); return Number(`${a}${m}${d}`); };
/** "Villa Nueva, Guaymallén", o solo "Maipú" si localidad y departamento coinciden. */
const lugar = (o: Obra) => (o.localidad === o.departamento ? o.departamento : `${o.localidad}, ${o.departamento}`);
const ORDEN_ETAPA = Object.fromEntries(ETAPAS.map((e, i) => [e, i]));

/**
 * Propuesta de la página Obras (documento guía, módulo 2) con el lenguaje del nuevo inicio.
 * Mismos filtros que /obras (texto, tipo, departamento, etapa) y lee ?q= y ?departamento=
 * que mandan los enlaces del inicio. En escritorio, lista y mapa a la vez; en celular, pestañas.
 */
export function ObrasNuevo() {
  const qUrl = useQueryParam("q");
  const deptoUrl = useQueryParam("departamento");
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState("");
  const [depto, setDepto] = useState("");
  const [etapa, setEtapa] = useState("");
  const [grupo, setGrupo] = useState<GrupoEtapa | "">("");
  const [orden, setOrden] = useState<Orden>("recientes");
  const [vista, setVista] = useState<Vista>("mapa");
  const [movil, setMovil] = useState<"lista" | "mapa">("lista");
  const [sel, setSel] = useState<string | undefined>();
  const [abierto, setAbierto] = useState(false);
  const filtrosRef = useRef<HTMLDivElement>(null);

  // El desplegable de filtros se cierra con Escape o tocando afuera.
  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => { if (!filtrosRef.current?.contains(e.target as Node)) setAbierto(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setAbierto(false); };
    document.addEventListener("pointerdown", fuera);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", fuera); document.removeEventListener("keydown", esc); };
  }, [abierto]);

  // Parámetros que llegan desde el inicio (buscador, "Probá con", departamentos).
  // Se copian una sola vez cuando cambian, ajustando el estado durante el render.
  const [leidos, setLeidos] = useState<[string | null, string | null]>([null, null]);
  if (leidos[0] !== qUrl || leidos[1] !== deptoUrl) {
    setLeidos([qUrl, deptoUrl]);
    if (qUrl) setQ(qUrl);
    if (deptoUrl && (DEPARTAMENTOS as readonly string[]).includes(deptoUrl)) setDepto(deptoUrl);
  }

  const base = useMemo(
    () =>
      OBRAS.filter(
        (o) =>
          (!q || `${o.direccion} ${o.localidad} ${o.departamento}`.toLowerCase().includes(q.toLowerCase())) &&
          (!tipo || o.tipo === tipo) &&
          (!depto || o.departamento === depto) &&
          (!etapa || o.etapa === etapa),
      ),
    [q, tipo, depto, etapa],
  );
  const obras = useMemo(
    () =>
      base
        .filter((o) => !grupo || grupoDeEtapa(o.etapa) === grupo)
        .sort((a, b) => (orden === "recientes" ? fechaNum(b.actualizada) - fechaNum(a.actualizada) : ORDEN_ETAPA[a.etapa] - ORDEN_ETAPA[b.etapa])),
    [base, grupo, orden],
  );
  const cuenta = (g: GrupoEtapa | "") => base.filter((o) => !g || grupoDeEtapa(o.etapa) === g).length;
  const hayFiltros = Boolean(q || tipo || depto || etapa || grupo);
  const activos = [tipo, depto, etapa].filter(Boolean).length;
  const limpiar = () => { setQ(""); setTipo(""); setDepto(""); setEtapa(""); setGrupo(""); };

  // Al tocar un pin, la fila de la lista se acerca a la vista.
  const listaRef = useRef<HTMLOListElement>(null);
  const elegir = (id?: string) => {
    setSel(id);
    if (id) listaRef.current?.querySelector(`[data-fila="${id}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };

  const titulo = depto ? `Obras en ${depto}` : "Obras en Mendoza";

  return (
    <>
      {/* ENCABEZADO compacto: título, buscador y botón de filtros en una sola franja */}
      <section className="bg-navy text-white">
        <div className="container-page flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between md:gap-6">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h1 className="whitespace-nowrap text-2xl font-semibold leading-tight tracking-[-0.02em] md:text-[2rem]">{titulo}</h1>
            <p className="whitespace-nowrap text-white/75">
              <span className="font-semibold text-white tabular-nums">{obras.length}</span> {obras.length === 1 ? "obra" : "obras"}
              <span className="text-white/50"> (muestra)</span>
            </p>
          </div>

          <div ref={filtrosRef} className="relative flex gap-2 md:w-[34rem]">
            <label className="relative flex min-w-0 flex-1 items-center">
              <span className="sr-only">Buscar por calle, barrio o departamento</span>
              <Search size={18} className="pointer-events-none absolute left-3.5 text-muted" />
              <input id="obras-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Calle, barrio o departamento"
                className="h-11 w-full rounded-xl bg-white pl-10 pr-10 text-base text-ink outline-none placeholder:text-muted focus-visible:ring-2 focus-visible:ring-green" />
              {q && (
                <button type="button" onClick={() => setQ("")} aria-label="Borrar búsqueda" className="absolute right-0 flex size-11 items-center justify-center text-muted hover:text-navy"><X size={16} /></button>
              )}
            </label>
            <button type="button" onClick={() => setAbierto(!abierto)} aria-expanded={abierto} aria-controls="panel-filtros"
              className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-xl px-4 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${abierto ? "bg-white text-navy" : "bg-white/10 text-white hover:bg-white/20"}`}>
              <SlidersHorizontal size={18} /> Filtrar
              {activos > 0 && <span className="flex size-5 items-center justify-center rounded-full bg-green text-xs text-white">{activos}</span>}
            </button>

            {/* Desplegable de filtros */}
            {abierto && (
              <div id="panel-filtros" role="dialog" aria-label="Filtros"
                className="absolute right-0 top-[calc(100%+0.5rem)] z-50 w-full rounded-2xl border border-line bg-white p-4 text-ink shadow-float sm:w-[24rem]">
                <div className="grid gap-3">
                  <Selector id="obras-tipo" label="Tipo de obra" value={tipo} onChange={setTipo} opciones={TIPOS_OBRA} />
                  <Selector id="obras-depto" label="Departamento" value={depto} onChange={setDepto} opciones={DEPARTAMENTOS} />
                  <Selector id="obras-etapa" label="Etapa exacta" value={etapa} onChange={setEtapa} opciones={ETAPAS} />
                  <div className="xl:hidden">
                    <label htmlFor="obras-orden-panel" className="text-sm font-medium text-muted">Ordenar por</label>
                    <div className="relative mt-1 flex items-center">
                      <select id="obras-orden-panel" value={orden} onChange={(e) => setOrden(e.target.value as Orden)}
                        className="h-11 w-full appearance-none rounded-xl border border-line bg-white pl-3.5 pr-9 text-base text-ink outline-none focus-visible:border-blue">
                        <option value="recientes">Más recientes</option>
                        <option value="etapa">Etapa de la obra</option>
                      </select>
                      <ChevronDown size={16} className="pointer-events-none absolute right-3 text-muted" />
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
                  <button type="button" onClick={limpiar} disabled={!hayFiltros} className="min-h-11 px-1 font-semibold text-navy underline underline-offset-4 disabled:text-muted disabled:no-underline">Limpiar</button>
                  <button type="button" onClick={() => setAbierto(false)} className="min-h-11 rounded-xl bg-green px-5 font-semibold text-white hover:bg-green-600">
                    Ver {obras.length} {obras.length === 1 ? "obra" : "obras"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* BARRA: etapas rápidas, orden y forma de ver */}
      <div className="sticky top-16 z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="container-page flex min-h-14 items-center gap-3">
          <div role="group" aria-label="Filtrar por etapa" className="-my-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto py-1 [scrollbar-width:none]">
            {([["", "Todas"], ...(Object.keys(GRUPOS) as GrupoEtapa[]).map((g) => [g, GRUPOS[g].label])] as [GrupoEtapa | "", string][]).map(([g, label]) => {
              const on = grupo === g;
              return (
                <button key={label} type="button" aria-pressed={on} onClick={() => setGrupo(g)}
                  className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue ${on ? "bg-navy text-white" : "text-navy hover:bg-surface"}`}>
                  {g && <span className="size-2.5 rounded-full" style={{ background: GRUPOS[g].color, boxShadow: on ? "0 0 0 2px #fff" : undefined }} />}
                  {label}
                  <span className={`tabular-nums ${on ? "text-white/70" : "text-muted"}`}>{cuenta(g)}</span>
                </button>
              );
            })}
          </div>

          <label className="hidden shrink-0 items-center gap-2 text-sm text-muted xl:flex">
            <span className="relative">
              <select id="obras-orden" aria-label="Ordenar por" value={orden} onChange={(e) => setOrden(e.target.value as Orden)}
                className="min-h-11 appearance-none rounded-lg bg-transparent pl-2 pr-7 font-semibold text-navy outline-none focus-visible:ring-2 focus-visible:ring-blue">
                <option value="recientes">Más recientes</option>
                <option value="etapa">Etapa de la obra</option>
              </select>
              <ChevronDown size={16} className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 text-muted" />
            </span>
          </label>

          {/* Escritorio: mapa y lista, o grilla de fotos */}
          <Segmentos className="hidden shrink-0 lg:flex" valor={vista} onChange={setVista}
            opciones={[["mapa", "Lista y mapa", MapIcon], ["grilla", "Fotos", LayoutGrid]]} />
        </div>
      </div>

      {/* Celular: botón flotante para pasar de la lista al mapa y volver */}
      <button type="button" onClick={() => setMovil(movil === "lista" ? "mapa" : "lista")}
        className="fixed bottom-5 left-1/2 z-40 inline-flex h-12 -translate-x-1/2 items-center gap-2 rounded-full bg-navy px-5 font-semibold text-white shadow-float focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue lg:hidden">
        {movil === "lista" ? <><MapIcon size={18} /> Ver mapa</> : <><List size={18} /> Ver lista</>}
      </button>

      {obras.length === 0 ? (
        <div className="container-page py-16"><Vacio onClear={limpiar} /></div>
      ) : vista === "grilla" ? (
        <Grilla obras={obras} movil={movil} sel={sel} elegir={elegir} />
      ) : (
        <section className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
          <ol ref={listaRef} className={`divide-y divide-line ${movil === "mapa" ? "hidden lg:block" : ""}`} aria-label="Obras encontradas">
            {obras.map((o) => <Fila key={o.id} obra={o} on={o.id === sel} onClick={() => setSel(o.id === sel ? undefined : o.id)} />)}
          </ol>
          <div className={`relative border-line lg:block lg:border-l ${movil === "lista" ? "hidden" : ""}`}>
            <div className="sticky top-[7.5rem] h-[calc(100dvh-7.5rem)]">
              <ObrasMap obras={obras} selectedId={sel} onSelect={elegir} onClose={() => setSel(undefined)}
                renderPopup={(o) => <Popup obra={o} onClose={() => setSel(undefined)} />} className="absolute inset-0" />
            </div>
          </div>
        </section>
      )}
    </>
  );
}

/** Fila de la lista: foto, dirección, tipo y lugar, etapa y última actualización. */
function Fila({ obra: o, on, onClick }: { obra: Obra; on: boolean; onClick: () => void }) {
  const g = GRUPOS[grupoDeEtapa(o.etapa)];
  return (
    <li data-fila={o.id} className={`relative transition-colors ${on ? "bg-blue-50" : "hover:bg-surface"}`}>
      {on && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-green" />}
      <div className="flex gap-4 px-4 py-4 sm:px-6 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        <button type="button" onClick={onClick} aria-pressed={on} aria-label={`Ver ${o.direccion} en el mapa`}
          className="shrink-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue">
          <ObraArt src={fotoObra(o.id)} alt="" variant={o.foto} enObra={o.etapa !== "Finalizada"} className="h-24 w-28 rounded-xl sm:h-28 sm:w-36" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-blue">{o.tipo}</p>
          <h2 className="truncate text-lg font-semibold leading-snug text-navy">
            <Link href={`/obras-nuevo/${o.id}`} className="-my-2.5 inline-block py-2.5 hover:underline focus-visible:outline-2 focus-visible:outline-blue">{o.direccion}</Link>
          </h2>
          <p className="truncate text-[15px] text-muted">{lugar(o)}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="flex items-center gap-1.5 font-medium text-navy"><span className="size-2.5 rounded-full" style={{ background: g.color }} />{o.etapa}</span>
            <span className="text-muted">Actualizada el {o.actualizada.slice(0, 5)}</span>
            <span className="flex items-center gap-1 text-muted"><Camera size={14} /> {o.fotos}</span>
          </div>
        </div>
      </div>
    </li>
  );
}

/** Grilla de fotos grandes, sin cajas: la foto manda. */
function Grilla({ obras, movil, sel, elegir }: { obras: Obra[]; movil: "lista" | "mapa"; sel?: string; elegir: (id?: string) => void }) {
  if (movil === "mapa") {
    return (
      <div className="relative h-[calc(100dvh-7.5rem)] lg:hidden">
        <ObrasMap obras={obras} selectedId={sel} onSelect={elegir} onClose={() => elegir(undefined)}
          renderPopup={(o) => <Popup obra={o} onClose={() => elegir(undefined)} />} className="absolute inset-0" />
      </div>
    );
  }
  return (
    <section className="container-page py-10">
      <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {obras.map((o) => {
          const g = GRUPOS[grupoDeEtapa(o.etapa)];
          return (
            <li key={o.id}>
              <Link href={`/obras-nuevo/${o.id}`} className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue">
                <div className="relative overflow-hidden rounded-[1.25rem]">
                  <ObraArt src={fotoObra(o.id)} alt="" variant={o.foto} enObra={o.etapa !== "Finalizada"} className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />
                  <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-semibold text-navy">
                    <span className="size-2 rounded-full" style={{ background: g.color }} />{o.etapa}
                  </span>
                </div>
                <p className="mt-4 text-sm font-medium text-blue">{o.tipo}</p>
                <h2 className="text-xl font-semibold text-navy group-hover:underline">{o.direccion}</h2>
                <p className="text-muted">{lugar(o)}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Popup({ obra, onClose }: { obra: Obra; onClose: () => void }) {
  return (
    <article className="relative flex gap-3 rounded-xl bg-white p-3 shadow-float">
      <ObraArt src={fotoObra(obra.id)} alt="" variant={obra.foto} enObra={obra.etapa !== "Finalizada"} className="h-20 w-20 shrink-0 rounded-lg" />
      <div className="min-w-0 flex-1 pr-7">
        <p className="text-xs font-semibold text-blue">{obra.tipo}</p>
        <p className="truncate font-display font-semibold text-navy">{obra.direccion}</p>
        <p className="truncate text-xs text-muted">{lugar(obra)}</p>
        <Link href={`/obras-nuevo/${obra.id}`} className="-my-2 inline-flex min-h-11 items-center text-sm font-semibold text-green hover:underline">Ver ficha</Link>
      </div>
      <button aria-label="Cerrar" onClick={onClose} className="absolute right-0 top-0 flex size-11 items-center justify-center text-muted hover:text-navy"><X size={16} /></button>
    </article>
  );
}

function Selector({ id, label, value, onChange, opciones }: { id: string; label: string; value: string; onChange: (v: string) => void; opciones: readonly string[] }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-muted">{label}</label>
      <div className="relative mt-1 flex items-center">
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)}
          className={`h-11 w-full appearance-none rounded-xl border border-line bg-white pl-3.5 pr-9 text-base outline-none focus-visible:border-blue focus-visible:ring-2 focus-visible:ring-blue/30 ${value ? "font-semibold text-navy" : "text-ink"}`}>
          <option value="">Todos</option>
          {opciones.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-3 text-muted" />
      </div>
    </div>
  );
}

function Segmentos<T extends string>({ valor, onChange, opciones, className = "" }: {
  valor: T; onChange: (v: T) => void; opciones: [T, string, typeof MapIcon][]; className?: string;
}) {
  return (
    <div role="group" aria-label="Forma de ver" className={`items-center rounded-xl bg-surface p-1 ${className}`}>
      {opciones.map(([v, label, Icon]) => (
        <button key={v} type="button" aria-pressed={valor === v} onClick={() => onChange(v)}
          className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-blue ${valor === v ? "bg-white text-navy shadow-card" : "text-muted hover:text-navy"}`}>
          <Icon size={16} /> {label}
        </button>
      ))}
    </div>
  );
}

function Vacio({ onClear }: { onClear: () => void }) {
  return (
    <div className="mx-auto max-w-md text-center">
      <p className="text-xl font-semibold text-navy">No hay obras con esos filtros</p>
      <p className="mt-2 text-muted">Probá con otro departamento o sacá algún filtro.</p>
      <button type="button" onClick={onClear} className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-navy px-5 font-semibold text-white hover:bg-navy-700">Limpiar filtros</button>
    </div>
  );
}
