import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Heart, Share2, ChevronRight, Images, Lock, Check, ArrowUpRight } from "lucide-react";
import { OBRAS, ETAPAS, GRUPOS, getObra, fotoObra, grupoDeEtapa, type Obra } from "@/lib/data";
import { ObraArt } from "@/components/obra-art";
import { ObrasMap } from "@/components/obras-map";
import { ButtonLink, PlanLock } from "@/components/ui";
import { PlanView } from "../../obras/[id]/plan-view";

export function generateStaticParams() {
  return OBRAS.map((o) => ({ id: o.id }));
}

export async function generateMetadata({ params }: PageProps<"/obras-nuevo/[id]">): Promise<Metadata> {
  const o = getObra((await params).id);
  return {
    title: o ? `${o.tipo} en ${o.direccion} (propuesta) · ObraMap` : "Obra · ObraMap",
    robots: { index: false, follow: false },
  };
}

const lugar = (o: Obra) => (o.localidad === o.departamento ? o.departamento : `${o.localidad}, ${o.departamento}`);
/** Las 7 etapas reales de una obra (sin "Desconocido"). */
const PASOS = ETAPAS.filter((e) => e !== "Desconocido");

/**
 * Propuesta de la ficha de obra (documento guía, módulo 3) con el lenguaje del nuevo inicio.
 * Mismas reglas que /obras/[id]: Básico o sin cuenta ve foto principal, dirección, tipo, etapa y localidad;
 * Plus y Premium suman galería, bitácora, cartel, profesional y empresa.
 */
export default async function FichaNueva({ params }: PageProps<"/obras-nuevo/[id]">) {
  const obra = getObra((await params).id);
  if (!obra) notFound();
  const enObra = obra.etapa !== "Finalizada";
  const g = GRUPOS[grupoDeEtapa(obra.etapa)];
  const paso = PASOS.indexOf(obra.etapa as (typeof PASOS)[number]);
  const bitacora = obra.bitacora ?? [{ fecha: obra.actualizada, etapa: obra.etapa }];
  const cercanas = [...OBRAS.filter((o) => o.id !== obra.id && o.departamento === obra.departamento), ...OBRAS.filter((o) => o.id !== obra.id && o.departamento !== obra.departamento)].slice(0, 3);
  const fotoN = (n: number) => (obra.id === "1048" ? fotoObra(obra.id, n) : fotoObra(obra.id));

  const datos: [string, string][] = [
    ["Tipo de obra", obra.tipo],
    ["Etapa actual", obra.etapa],
    ["Localidad", obra.localidad],
    ["Departamento", obra.departamento],
    ["Última actualización", obra.actualizada],
    ["Fotos del relevamiento", String(obra.fotos)],
  ];
  const ampliados: [string, string][] = [
    ["Cartel de obra", obra.cartel ?? "Ninguno"],
    ["Profesional a cargo", obra.profesional ?? "Sin confirmar"],
    ["Empresa", obra.empresa ?? "Sin confirmar"],
  ];

  return (
    <PlanView>
      {/* ENCABEZADO azul marino: ruta, dirección y acciones */}
      <section className="bg-navy text-white">
        <div className="container-page pb-8 pt-6 md:pb-10">
          <nav aria-label="Ruta" className="flex flex-wrap items-center gap-1 text-sm text-white/70">
            <Link href="/obras-nuevo" className="inline-flex min-h-11 items-center hover:text-white">Obras</Link>
            <ChevronRight size={14} />
            <Link href={`/obras-nuevo?departamento=${encodeURIComponent(obra.departamento)}`} className="inline-flex min-h-11 items-center hover:text-white">{obra.departamento}</Link>
            <ChevronRight size={14} />
            <span aria-current="page" className="text-white">{obra.direccion}</span>
          </nav>

          <div className="mt-3 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              <p className="text-white/75">{obra.tipo}</p>
              <h1 className="mt-1 text-[2.25rem] font-semibold leading-[1.05] tracking-[-0.025em] md:text-[3.25rem]">{obra.direccion}</h1>
              <p className="mt-2 text-lg text-white/80">{lugar(obra)}, Mendoza</p>
            </div>
            <div className="flex shrink-0 gap-2">
              <button type="button" className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-5 font-semibold text-navy hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                <Heart size={18} /> Guardar
              </button>
              <button type="button" aria-label="Compartir" className="inline-flex size-12 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                <Share2 size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FOTOS: la principal grande, las demás bloqueadas en Básico */}
      <section aria-label="Fotos de la obra" className="container-page -mt-px pt-6">
        <div className="grid gap-2 md:h-[30rem] md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] md:grid-rows-2">
          <div className="relative overflow-hidden rounded-[1.25rem] md:row-span-2">
            <ObraArt src={fotoObra(obra.id)} alt={`${obra.tipo} en ${obra.direccion}, etapa ${obra.etapa.toLowerCase()}`} variant={obra.foto} enObra={enObra} className="aspect-[4/3] size-full md:aspect-auto" />
            <span className="plan-full absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-navy/85 px-3 py-1.5 text-sm font-semibold text-white"><Images size={15} /> 1 de {obra.fotos}</span>
          </div>
          {[2, 3].map((n, i) => (
            <div key={n} className="relative hidden overflow-hidden rounded-[1.25rem] md:block">
              <ObraArt src={fotoN(n)} alt="" variant={obra.foto} enObra={enObra} tone={i ? "dusk" : "day"} className="size-full" />
              <div className="plan-lock absolute inset-0 flex flex-col items-center justify-center gap-2 bg-navy/60 px-4 text-center text-white backdrop-blur-md">
                <Lock size={20} />
                {i === 1 && <span className="text-sm font-semibold">{obra.fotos - 1} fotos más en Plus y Premium</span>}
              </div>
              {i === 1 && <span className="plan-full absolute inset-0 flex items-center justify-center bg-navy/45 font-semibold text-white">Ver las {obra.fotos} fotos</span>}
            </div>
          ))}
        </div>
        <p className="plan-lock mt-3 flex flex-wrap items-center gap-x-2 text-sm text-muted md:hidden">
          <Lock size={14} /> Las otras {obra.fotos - 1} fotos son de los planes Plus y Premium.
          <Link href="/planes" className="inline-flex min-h-11 items-center font-semibold text-navy underline underline-offset-4">Ver planes</Link>
        </p>
      </section>

      {/* ETAPA: el recorrido de la obra, público para todos */}
      <section aria-labelledby="etapa-t" className="container-page pt-10 md:pt-14">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <h2 id="etapa-t" className="text-2xl font-semibold tracking-[-0.02em] text-navy md:text-3xl">
            {obra.etapa === "Desconocido" ? "Etapa sin confirmar" : obra.etapa}
          </h2>
          {paso >= 0 && <p className="text-muted">Etapa {paso + 1} de {PASOS.length}, actualizada el {obra.actualizada}</p>}
        </div>
        <ol className="mt-5 grid grid-cols-7 gap-1.5" aria-label="Etapas de la obra">
          {PASOS.map((e, i) => {
            const hecha = paso >= 0 && i <= paso;
            const actual = i === paso;
            return (
              <li key={e} className="min-w-0" aria-current={actual ? "step" : undefined}>
                <span className={`block h-2.5 rounded-full ${hecha ? "" : "bg-line"}`} style={hecha ? { background: g.color } : undefined} />
                <span className={`mt-2 hidden text-[13px] leading-tight sm:block ${actual ? "font-semibold text-navy" : "text-muted"}`}>{e}</span>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="container-page grid gap-12 py-10 md:py-14 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-12">
          {/* Datos públicos */}
          <section aria-labelledby="datos-t">
            <h2 id="datos-t" className="text-xl font-semibold text-navy">Datos de la obra</h2>
            <dl className="mt-4 grid border-t border-line sm:grid-cols-2">
              {datos.map(([l, v]) => (
                <div key={l} className="flex items-baseline justify-between gap-4 border-b border-line py-3.5 sm:odd:pr-6 sm:even:pl-6">
                  <dt className="text-muted">{l}</dt>
                  <dd className="text-right font-semibold text-navy">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Datos ampliados: Plus y Premium */}
          <section aria-labelledby="ampliados-t">
            <h2 id="ampliados-t" className="text-xl font-semibold text-navy">Quién está detrás</h2>
            <div className="plan-full">
              <dl className="mt-4 border-t border-line">
                {ampliados.map(([l, v]) => (
                  <div key={l} className="flex items-baseline justify-between gap-4 border-b border-line py-3.5">
                    <dt className="text-muted">{l}</dt>
                    <dd className={`text-right font-semibold ${v === "Sin confirmar" ? "text-muted" : "text-navy"}`}>{v}</dd>
                  </div>
                ))}
              </dl>
              {!obra.empresa && <p className="mt-3 text-sm text-muted">La empresa aparece cuando la desarrolladora reclama la obra y el equipo lo aprueba.</p>}
            </div>
            <div className="plan-lock mt-4">
              <PlanLock compact>
                <dl className="border-t border-line">
                  {ampliados.map(([l]) => (
                    <div key={l} className="flex justify-between gap-4 border-b border-line py-3.5">
                      <dt className="text-muted">{l}</dt><dd className="font-semibold text-navy">Dato reservado</dd>
                    </div>
                  ))}
                </dl>
              </PlanLock>
            </div>
          </section>

          {obra.observaciones && (
            <section aria-labelledby="obs-t">
              <h2 id="obs-t" className="text-xl font-semibold text-navy">Lo que vio el relevador</h2>
              <p className="mt-3 max-w-[65ch] text-[17px] leading-relaxed text-ink/85">{obra.observaciones}</p>
            </section>
          )}

          {/* Bitácora: Plus y Premium */}
          <section aria-labelledby="bitacora-t">
            <h2 id="bitacora-t" className="text-xl font-semibold text-navy">Bitácora de avances</h2>
            <div className="plan-full">
              <ol className="mt-5">
                {[...bitacora].reverse().map((a, i, arr) => (
                  <li key={a.fecha} className="relative grid grid-cols-[6.5rem_1.25rem_minmax(0,1fr)] gap-x-3 pb-6 last:pb-0">
                    <span className="pt-0.5 text-sm tabular-nums text-muted">{a.fecha}</span>
                    <span className="relative flex justify-center">
                      {i < arr.length - 1 && <span aria-hidden className="absolute top-5 h-[calc(100%+0.25rem)] w-0.5 bg-line" />}
                      <span className={`relative mt-1 flex size-4 items-center justify-center rounded-full ${i === 0 ? "bg-green" : "border-2 border-line bg-white"}`}>
                        {i === 0 && <Check size={10} strokeWidth={3.5} className="text-white" />}
                      </span>
                    </span>
                    <span>
                      <span className="block font-semibold text-navy">{a.etapa}</span>
                      {a.nota && <span className="mt-1 block text-[15px] text-ink/80">{a.nota}</span>}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="plan-lock mt-4">
              <PlanLock>
                <ol className="space-y-4 py-2">
                  {bitacora.map((a) => (
                    <li key={a.fecha} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3"><span className="text-muted">{a.fecha}</span><span className="font-semibold text-navy">{a.etapa}</span></li>
                  ))}
                </ol>
              </PlanLock>
            </div>
          </section>
        </div>

        {/* LATERAL */}
        <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
          <div className="overflow-hidden rounded-[1.25rem] border border-line">
            <ObrasMap obras={[obra]} selectedId={obra.id} className="h-52 [&>div:last-child]:hidden" />
            <Link href={`/obras-nuevo?departamento=${encodeURIComponent(obra.departamento)}`} className="flex min-h-14 items-center justify-between gap-3 px-4 font-semibold text-navy hover:bg-surface">
              Ver obras en {obra.departamento} <ArrowUpRight size={18} className="text-green" />
            </Link>
          </div>

          <div className="plan-lock rounded-[1.25rem] bg-navy p-6 text-white">
            <p className="text-lg font-semibold">Mirá la ficha completa</p>
            <ul className="mt-4 space-y-2.5 text-[15px] text-white/85">
              {["Todas las fotos de la obra", "Bitácora de avances con fechas", "Profesional a cargo y empresa", "Alertas por email de tu zona"].map((t) => (
                <li key={t} className="flex gap-2.5"><Check size={18} className="mt-0.5 shrink-0 text-green" /> {t}</li>
              ))}
            </ul>
            <ButtonLink href="/planes" className="mt-6 w-full !rounded-xl">Ver planes Plus y Premium</ButtonLink>
            <p className="mt-3 text-center text-sm text-white/65">Desde $79.000 por mes, sin permanencia</p>
          </div>

          <div className="divide-y divide-line rounded-[1.25rem] border border-line">
            <Link href={`/mi-cuenta?tab=desarrollador&obra=${obra.id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-surface">
              <span>
                <span className="block font-semibold text-navy">¿Sos la desarrolladora?</span>
                <span className="text-sm text-muted">Reclamá la obra y sumá unidades, precios y contacto. Plan Premium.</span>
              </span>
              <ChevronRight size={18} className="shrink-0 text-muted" />
            </Link>
            <Link href={`/retiro?obra=${obra.id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-surface">
              <span>
                <span className="block font-semibold text-navy">¿Es tu propiedad?</span>
                <span className="text-sm text-muted">Pedí que retiremos la obra del mapa.</span>
              </span>
              <ChevronRight size={18} className="shrink-0 text-muted" />
            </Link>
          </div>
        </aside>
      </div>

      {/* CERCANAS */}
      <section className="border-t border-line bg-surface py-12 md:py-16">
        <div className="container-page">
          <h2 className="text-2xl font-semibold tracking-[-0.02em] text-navy md:text-3xl">Otras obras cerca</h2>
          <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {cercanas.map((o) => {
              const gc = GRUPOS[grupoDeEtapa(o.etapa)];
              return (
                <li key={o.id}>
                  <Link href={`/obras-nuevo/${o.id}`} className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue">
                    <div className="relative overflow-hidden rounded-[1.25rem]">
                      <ObraArt src={fotoObra(o.id)} alt="" variant={o.foto} enObra={o.etapa !== "Finalizada"} className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />
                      <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1 text-xs font-semibold text-navy">
                        <span className="size-2 rounded-full" style={{ background: gc.color }} />{o.etapa}
                      </span>
                    </div>
                    <p className="mt-4 text-sm font-medium text-blue">{o.tipo}</p>
                    <h3 className="text-xl font-semibold text-navy group-hover:underline">{o.direccion}</h3>
                    <p className="text-muted">{lugar(o)}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </PlanView>
  );
}
