import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Heart, Share2, MapPin, Building, CalendarClock, Layers, Home as HomeIcon, Signpost, UserRound,
  Briefcase, ChevronRight, Images, Flag, Check, Lock, BadgeCheck,
} from "lucide-react";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { OBRAS, ETAPAS, getObra, fotoObra, type Etapa, type Obra, type TipoObra } from "@/lib/data";
import type { Database } from "@/lib/supabase/database.types";
import { ObraArt } from "@/components/obra-art";
import { ObrasMap } from "@/components/obras-map";
import { EtapaBadge, ObraCard } from "@/components/obra-card";
import { ButtonLink, Card, PlanLock } from "@/components/ui";
import { PlanView } from "./plan-view";

export const instant = false;

export function generateStaticParams() {
  return OBRAS.map((o) => ({ id: o.id }));
}

const CARTEL_MAP: Record<string, Obra["cartel"]> = {
  tecnico: "Técnico",
  comercial: "Comercial",
  ambos: "Ambos",
  ninguno: "Ninguno",
};

async function fetchObra(id: string): Promise<Obra | undefined> {
  const local = getObra(id);
  if (local) return local;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return undefined;

  const supabase = createSupabaseClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data } = await supabase
    .from("v_obras_publicas")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!data) return undefined;

  const miniUrl = data.miniatura_path
    ? supabase.storage.from("fotos-miniaturas").getPublicUrl(data.miniatura_path).data.publicUrl
    : undefined;
  const tipoNombre = (data.tipo ?? "Casa") as TipoObra;

  return {
    id: data.id ?? id,
    direccion: data.direccion ?? "",
    departamento: (data.departamento ?? "Capital") as Obra["departamento"],
    localidad: data.localidad ?? data.departamento ?? "",
    tipo: tipoNombre,
    etapa: (data.etapa ?? "Estructura") as Etapa,
    actualizada: data.actualizado_en
      ? new Date(data.actualizado_en).toLocaleDateString("es-AR")
      : "",
    x: 50,
    y: 50,
    foto: tipoNombre.toLowerCase().includes("edificio")
      ? "torre"
      : tipoNombre.toLowerCase().includes("casa")
        ? "casa"
        : "complejo",
    fotos: data.cantidad_fotos ?? 0,
    cartel: data.cartel ? CARTEL_MAP[data.cartel] : "Ninguno",
    miniaturaUrl: miniUrl,
  };
}

export async function generateMetadata({ params }: PageProps<"/obras/[id]">): Promise<Metadata> {
  const o = await fetchObra((await params).id);
  return { title: o ? `${o.tipo} en ${o.direccion} · ObraMap` : "Obra · ObraMap" };
}

/**
 * Ficha pública de obra (documento guía, módulo 3).
 * Básico/sin cuenta: foto principal, dirección, tipo, etapa y localidad.
 * Plus/Premium: además galería, bitácora de avances, cartel, profesional y empresa.
 */
export default async function FichaObra({ params }: PageProps<"/obras/[id]">) {
  const obra = await fetchObra((await params).id);
  if (!obra) notFound();
  const enObra = obra.etapa !== "Finalizada";
  const cercanas = OBRAS.filter((o) => o.id !== obra.id && o.departamento === obra.departamento).concat(OBRAS.filter((o) => o.id !== obra.id)).slice(0, 3);
  const bitacora = obra.bitacora ?? [{ fecha: obra.actualizada, etapa: obra.etapa }];
  const idxEtapa = ETAPAS.indexOf(obra.etapa);

  const datos = [
    { icon: MapPin, l: "Dirección", v: obra.direccion },
    { icon: Layers, l: "Departamento", v: obra.departamento },
    { icon: HomeIcon, l: "Localidad", v: obra.localidad },
    { icon: Building, l: "Tipo de obra", v: obra.tipo },
    { icon: Signpost, l: "Etapa actual", v: obra.etapa },
    { icon: CalendarClock, l: "Última actualización", v: obra.actualizada },
  ];
  const ampliados = [
    { icon: Flag, l: "Cartel visible", v: obra.cartel ?? "Ninguno" },
    { icon: UserRound, l: "Profesional a cargo", v: obra.profesional ?? "Sin confirmar" },
    { icon: Briefcase, l: "Empresa", v: obra.empresa ?? "Sin confirmar" },
  ];

  return (
    <PlanView>
      <div className="container-page py-6 md:py-8">
        {/* Migas */}
        <nav aria-label="Ruta" className="mb-4 flex flex-wrap items-center gap-1 text-sm text-muted">
          <Link href="/obras" className="hover:text-navy">Obras</Link><ChevronRight size={14} />
          <Link href={`/obras?departamento=${encodeURIComponent(obra.departamento)}`} className="hover:text-navy">{obra.departamento}</Link><ChevronRight size={14} />
          <span className="font-medium text-navy">{obra.direccion}</span>
        </nav>

        {/* Encabezado */}
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue">{obra.tipo}</span>
              <EtapaBadge etapa={obra.etapa} />
            </div>
            <h1 className="text-3xl font-bold text-navy md:text-4xl">{obra.direccion}</h1>
            <p className="mt-1 flex items-center gap-1 text-muted"><MapPin size={16} /> {obra.localidad}, {obra.departamento}, Mendoza</p>
          </div>
          <div className="flex gap-2">
            <button className="flex h-11 items-center gap-2 rounded-full border-2 border-navy px-4 font-semibold text-navy hover:bg-blue-50"><Heart size={18} /> Guardar</button>
            <button aria-label="Compartir" className="flex size-11 items-center justify-center rounded-full border-2 border-line text-navy hover:bg-surface"><Share2 size={18} /></button>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="min-w-0 space-y-8">
            {/* Galería */}
            <section aria-label="Fotos">
              <div className="grid gap-2 md:grid-cols-[2fr_1fr] md:grid-rows-2">
                <div className="relative overflow-hidden rounded-card md:row-span-2">
                  <ObraArt src={obra.miniaturaUrl ?? fotoObra(obra.id)} variant={obra.foto} enObra={enObra} className="aspect-[16/10] size-full md:aspect-auto md:min-h-[24rem]" />
                  <span className="absolute bottom-3 left-3 rounded-full bg-navy/85 px-3 py-1 text-xs font-semibold text-white">Foto principal</span>
                  <span className="plan-full absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-navy/85 px-3 py-1 text-xs font-semibold text-white"><Images size={14} /> 1 / {obra.fotos}</span>
                </div>
                {[0, 1].map((i) => (
                  <div key={i} className="relative hidden overflow-hidden rounded-card md:block">
                    <ObraArt src={obra.miniaturaUrl ?? (obra.id === "1048" ? fotoObra(obra.id, i + 2) : fotoObra(obra.id))} variant={obra.foto} enObra={enObra} tone={i ? "dusk" : "day"} className="size-full" />
                    <div className="plan-lock absolute inset-0 flex flex-col items-center justify-center gap-1 bg-navy/60 text-center text-white backdrop-blur-md">
                      <Lock size={20} />
                      {i === 1 && <span className="px-3 text-sm font-semibold">+{obra.fotos - 1} fotos en Plus y Premium</span>}
                    </div>
                    {i === 1 && <span className="plan-full absolute inset-0 flex items-center justify-center bg-navy/45 font-semibold text-white">Ver las {obra.fotos} fotos</span>}
                  </div>
                ))}
              </div>
              <p className="plan-lock mt-2 flex items-center gap-1.5 text-sm text-muted md:hidden"><Lock size={14} /> La galería completa ({obra.fotos} fotos) es de los planes Plus y Premium. <Link href="/planes" className="font-semibold text-green">Ver planes</Link></p>
            </section>

            {/* Datos */}
            <section>
              <h2 className="mb-4 text-xl font-bold text-navy">Datos de la obra</h2>
              <Card className="divide-y divide-line">
                <dl className="grid grid-cols-2 lg:grid-cols-3">
                  {datos.map(({ icon: Icon, l, v }) => (
                    <div key={l} className="flex gap-3 p-3 sm:p-4">
                      <Icon size={20} className="mt-0.5 shrink-0 text-green" />
                      <div><dt className="text-xs text-muted">{l}</dt><dd className="font-semibold text-navy">{v}</dd></div>
                    </div>
                  ))}
                </dl>
                <div className="p-4">
                  <p className="mb-3 text-sm font-semibold text-navy">Datos ampliados</p>
                  <div className="plan-full">
                    <dl className="grid gap-4 sm:grid-cols-3">
                      {ampliados.map(({ icon: Icon, l, v }) => (
                        <div key={l} className="flex gap-3">
                          <Icon size={20} className="mt-0.5 shrink-0 text-blue" />
                          <div><dt className="text-xs text-muted">{l}</dt><dd className={`font-semibold ${v === "Sin confirmar" ? "text-muted" : "text-navy"}`}>{v}</dd></div>
                        </div>
                      ))}
                    </dl>
                    {!obra.empresa && <p className="mt-3 text-xs text-muted">La empresa se completa cuando el desarrollador reclama la obra y el equipo lo aprueba.</p>}
                  </div>
                  <div className="plan-lock">
                    <PlanLock compact>
                      <dl className="grid min-h-44 gap-4 p-2 sm:grid-cols-3">
                        {ampliados.map(({ l }) => (
                          <div key={l}><dt className="text-xs text-muted">{l}</dt><dd className="font-semibold text-navy">Dato reservado</dd></div>
                        ))}
                      </dl>
                    </PlanLock>
                  </div>
                </div>
              </Card>
            </section>

            {/* Observaciones */}
            {obra.observaciones && (
              <section>
                <h2 className="mb-3 text-xl font-bold text-navy">Observaciones del relevamiento</h2>
                <p className="max-w-[68ch] text-[17px] leading-relaxed text-ink/85">{obra.observaciones}</p>
              </section>
            )}

            {/* Bitácora */}
            <section>
              <h2 className="mb-4 text-xl font-bold text-navy">Bitácora de avances</h2>
              {/* Barra de etapas: pública, muestra solo la etapa actual */}
              <ol className="mb-5 grid grid-cols-7 gap-1" aria-label="Etapas de la obra">
                {ETAPAS.slice(0, 7).map((e, i) => (
                  <li key={e} className="min-w-0">
                    <span className={`block h-2 rounded-full ${i <= idxEtapa ? "bg-green" : "bg-line"}`} />
                    <span className={`mt-1.5 hidden truncate text-[11px] sm:block ${i === idxEtapa ? "font-semibold text-navy" : "text-muted"}`}>{e}</span>
                  </li>
                ))}
              </ol>
              <div className="plan-full">
                <Card className="p-5">
                  <ol className="relative space-y-5 border-l-2 border-green-100 pl-6">
                    {[...bitacora].reverse().map((a, i) => (
                      <li key={a.fecha} className="relative">
                        <span className={`absolute -left-[33px] top-0.5 flex size-5 items-center justify-center rounded-full ${i === 0 ? "bg-green text-white" : "bg-green-100 text-green-600"}`}><Check size={12} strokeWidth={3} /></span>
                        <p className="text-sm text-muted">{a.fecha}</p>
                        <p className="font-semibold text-navy">{a.etapa}</p>
                        {a.nota && <p className="mt-1 text-sm text-ink/80">{a.nota}</p>}
                      </li>
                    ))}
                  </ol>
                </Card>
              </div>
              <div className="plan-lock">
                <PlanLock>
                  <Card className="space-y-4 p-5">
                    {bitacora.map((a) => (
                      <div key={a.fecha}><p className="text-sm text-muted">{a.fecha}</p><p className="font-semibold text-navy">{a.etapa}</p></div>
                    ))}
                  </Card>
                </PlanLock>
              </div>
            </section>
          </div>

          {/* Columna lateral */}
          <aside className="space-y-5">
            <Card className="overflow-hidden">
              <ObrasMap obras={[obra]} selectedId={obra.id} className="h-48 [&>div:last-child]:hidden" />
              <div className="p-4">
                <p className="font-semibold text-navy">{obra.direccion}</p>
                <p className="text-sm text-muted">{obra.localidad}, {obra.departamento}</p>
                <Link href="/obras" className="mt-2 inline-block text-sm font-semibold text-green hover:underline">Ver obras cercanas en el mapa</Link>
              </div>
            </Card>

            <div className="plan-lock rounded-card bg-navy p-5 text-white shadow-card">
              <p className="font-display text-lg font-semibold">Mirá la ficha completa</p>
              <ul className="mt-3 space-y-2 text-sm text-white/85">
                {["Todas las fotos de la obra", "Bitácora de avances con fechas", "Profesional a cargo y empresa", "Alertas por zona por email"].map((t) => (
                  <li key={t} className="flex gap-2"><Check size={16} className="mt-0.5 text-green" /> {t}</li>
                ))}
              </ul>
              <ButtonLink href="/planes" className="mt-5 w-full">Ver planes Plus y Premium</ButtonLink>
              <p className="mt-2 text-center text-xs text-white/60">Desde $79.000 por mes · Sin permanencia</p>
            </div>

            <Card className="p-5">
              <div className="flex items-center gap-2">
                <BadgeCheck size={20} className="text-blue" />
                <p className="font-display font-semibold text-navy">¿Sos el desarrollador?</p>
              </div>
              <p className="mt-2 text-sm text-muted">Reclamá la obra para sumar unidades, precios, fecha de entrega y contacto comercial.</p>
              <ButtonLink href={`/mi-cuenta?tab=desarrollador&obra=${obra.id}`} variant="secondary" className="mt-4 w-full">Soy el desarrollador</ButtonLink>
              <p className="mt-2 text-xs text-muted">Requiere cuenta de empresa verificada y plan Premium.</p>
            </Card>

            <Link href={`/retiro?obra=${obra.id}`} className="flex items-center justify-between gap-3 rounded-card border border-line p-4 text-sm hover:bg-surface">
              <span><span className="block font-semibold text-navy">¿Es tu propiedad?</span><span className="text-muted">Pedir retiro de la obra</span></span>
              <ChevronRight size={18} className="text-muted" />
            </Link>
          </aside>
        </div>
      </div>

      <section className="bg-surface py-12">
        <div className="container-page">
          <h2 className="mb-6 text-2xl font-bold text-navy">Otras obras en la zona</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {cercanas.map((o) => <ObraCard key={o.id} obra={o} />)}
          </div>
        </div>
      </section>
    </PlanView>
  );
}
