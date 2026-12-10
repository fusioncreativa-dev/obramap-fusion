import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, MapPin, MessageCircle, Globe, CalendarCheck, ArrowLeft, Star, Building2, Briefcase } from "lucide-react";
import { DESARROLLADORAS, PROFESIONALES, perfilDesarrolladora, perfilProfesional } from "@/lib/data";
import { ObraCard } from "@/components/obra-card";
import { ObraArt } from "@/components/obra-art";

/**
 * Perfil público del Directorio (documento guía, módulo 11 y Mi cuenta → Perfil).
 * Profesionales: solo se publican verificados con plan Plus o Premium, con WhatsApp.
 * Empresas: perfil con sus obras y desarrollos destacados.
 */
export function generateStaticParams() {
  return [...PROFESIONALES, ...DESARROLLADORAS].map((x) => ({ id: x.id }));
}

const find = (id: string) => {
  const p = PROFESIONALES.find((x) => x.id === id);
  if (p) return { kind: "pro" as const, p };
  const d = DESARROLLADORAS.find((x) => x.id === id);
  if (d) return { kind: "dev" as const, d };
};

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const r = find((await params).id);
  return { title: `${r ? (r.kind === "pro" ? r.p.nombre : r.d.nombre) : "Perfil"} · Directorio ObraMap` };
}

const initials = (n: string) => n.split(" ").slice(0, 2).map((w) => w[0]).join("");

function Chips({ items }: { items: readonly string[] }) {
  return <ul className="flex flex-wrap gap-2">{items.map((i) => <li key={i} className="rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue">{i}</li>)}</ul>;
}

export default async function PerfilPage({ params }: { params: Promise<{ id: string }> }) {
  const r = find((await params).id);
  if (!r) notFound();

  const isPro = r.kind === "pro";
  const nombre = isPro ? r.p.nombre : r.d.nombre;
  const extra = isPro ? perfilProfesional(r.p) : perfilDesarrolladora(r.d);
  const sub = isPro ? `${r.p.titulo} · ${r.p.matricula}` : "Empresa desarrolladora";
  const zona = isPro ? r.p.zona : r.d.zona;

  return (
    <>
      <section className="bg-brand-gradient text-white">
        <div className="container-page py-8 md:py-12">
          <Link href="/directorio" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white"><ArrowLeft size={16} /> Volver al Directorio</Link>
          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-center">
            <span className={`flex size-24 shrink-0 items-center justify-center bg-white font-display text-3xl font-bold text-navy ${isPro ? "rounded-full" : "rounded-3xl"}`}>{initials(nombre)}</span>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-3xl font-extrabold md:text-4xl">{nombre}</h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-green px-2.5 py-1 text-xs font-bold"><BadgeCheck size={14} /> Verificado</span>
              </div>
              <p className="mt-1 text-white/85">{sub}</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-white/70"><MapPin size={14} /> {zona}, Mendoza</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href="#" className="flex h-12 items-center gap-2 rounded-full bg-green px-6 font-semibold hover:bg-green-600"><MessageCircle size={18} /> {isPro ? "Escribir por WhatsApp" : "Contacto comercial"}</a>
              <a href="#" className="flex h-12 items-center gap-2 rounded-full bg-white/10 px-5 font-semibold hover:bg-white/20"><Globe size={18} /> Sitio web</a>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page grid gap-8 py-10 lg:grid-cols-[1fr_20rem]">
        <div className="space-y-8">
          <div>
            <h2 className="text-xl font-bold text-navy">{isPro ? "Sobre mí" : "Sobre la empresa"}</h2>
            <p className="mt-3 leading-relaxed text-ink">{extra.descripcion}</p>
          </div>

          {!isPro && "destacados" in extra && extra.destacados.length > 0 && (
            <div>
              <h2 className="text-xl font-bold text-navy">Desarrollos destacados</h2>
              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                {extra.destacados.map((x) => (
                  <Link key={x.id} href={`/obras/${x.obraId}`} className="group overflow-hidden rounded-card border border-line bg-white shadow-card">
                    <div className="relative aspect-[16/10]">
                      <ObraArt src={x.imagen} variant={x.foto} tone="dusk" className="absolute inset-0 size-full" />
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber px-2 py-0.5 text-[11px] font-bold text-navy"><Star size={10} fill="currentColor" /> Patrocinado</span>
                    </div>
                    <div className="p-4">
                      <p className="font-display font-semibold text-navy group-hover:text-blue">{x.nombre}</p>
                      <p className="text-sm text-muted">{x.unidades}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div>
            <h2 className="text-xl font-bold text-navy">{isPro ? "Obras en las que participa" : "Obras de la empresa"}</h2>
            <p className="mt-1 text-sm text-muted">{isPro ? "Obras publicadas donde figura como profesional a cargo." : "Obras reclamadas y aprobadas por la empresa."}</p>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {extra.obras.map((o) => <ObraCard key={o.id} obra={o} />)}
            </div>
          </div>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-card border border-line bg-white p-6 shadow-card">
            {isPro && "especialidades" in extra ? (
              <>
                <h2 className="flex items-center gap-2 font-bold text-navy"><Briefcase size={18} className="text-green" /> Especialidades</h2>
                <div className="mt-3"><Chips items={extra.especialidades} /></div>
                <h2 className="mt-6 flex items-center gap-2 font-bold text-navy"><MapPin size={18} className="text-green" /> Zonas de trabajo</h2>
                <div className="mt-3"><Chips items={extra.zonas} /></div>
                <h2 className="mt-6 flex items-center gap-2 font-bold text-navy"><CalendarCheck size={18} className="text-green" /> Matrícula</h2>
                <p className="mt-2 text-sm text-ink">{r.kind === "pro" && r.p.matricula} · vigente hasta {extra.vence}</p>
              </>
            ) : "tipos" in extra ? (
              <>
                <h2 className="flex items-center gap-2 font-bold text-navy"><Building2 size={18} className="text-green" /> Tipo de desarrollos</h2>
                <div className="mt-3"><Chips items={extra.tipos} /></div>
                <h2 className="mt-6 flex items-center gap-2 font-bold text-navy"><MapPin size={18} className="text-green" /> Zona</h2>
                <p className="mt-2 text-sm text-ink">{zona}, Mendoza</p>
              </>
            ) : null}
            <h2 className="mt-6 flex items-center gap-2 font-bold text-navy"><Globe size={18} className="text-green" /> Sitio web</h2>
            <a href="#" className="mt-2 block text-sm font-semibold text-blue hover:underline">{extra.web}</a>
          </div>
          <p className="text-xs text-muted">Perfil verificado por el equipo de ObraMap. Nombres y datos de muestra para el diseño.</p>
        </aside>
      </section>
    </>
  );
}
