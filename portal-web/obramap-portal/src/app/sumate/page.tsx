import type { Metadata } from "next";
import Link from "next/link";
import { HardHat, Building2, Landmark, Check, UserPlus, ShieldCheck, Sparkles, Smartphone, ArrowRight } from "lucide-react";
import { Badge, ButtonLink, SectionHeading } from "@/components/ui";

export const metadata: Metadata = { title: "Sumate · ObraMap" };

/**
 * Página "Sumate" (reemplaza "Soy desarrollador" en el menú).
 * Explica qué gana cada tipo de cuenta y lleva al registro con el tipo ya elegido (/registro?tipo=...).
 * Las herramientas del desarrollador (reclamar obra, info comercial, solicitar destacado) viven en su Mi cuenta.
 */
const BLOQUES = [
  {
    id: "profesionales",
    tipo: "profesional",
    icon: HardHat,
    t: "Profesionales",
    quien: "Arquitectos, ingenieros, maestros mayores de obra, agrimensores y escribanos.",
    plan: "Plus o Premium",
    tone: "blue" as const,
    gana: [
      "Perfil verificado en el Directorio, con tu matrícula validada",
      "Botón de contacto directo por WhatsApp",
      "Tus obras vinculadas a tu perfil cuando figurás en la ficha",
      "Ficha completa de obras, alertas por email y observatorio",
      "Solicitud de campañas en Meta Ads (cotización aparte)",
    ],
    cta: "Crear cuenta de profesional",
  },
  {
    id: "desarrolladores",
    tipo: "empresa",
    icon: Building2,
    t: "Desarrolladores",
    quien: "Empresas desarrolladoras, constructoras e inmobiliarias con obras propias.",
    plan: "Premium",
    tone: "green" as const,
    destacado: true,
    gana: [
      "Reclamá tus obras publicadas en el mapa",
      "Cargá unidades, precios, fecha de entrega y contacto comercial",
      "Solicitá destacar tu desarrollo (aparece como Patrocinado)",
      "Perfil de empresa en el Directorio con todas tus obras",
      "Solicitud de campañas en Meta Ads (cotización aparte)",
    ],
    cta: "Crear cuenta de empresa",
  },
  {
    id: "organismos",
    tipo: "organismo",
    icon: Landmark,
    t: "Organismos",
    quien: "Municipios, colegios y consejos profesionales, entes públicos.",
    plan: "Cualquier plan, incluso Básico",
    tone: "navy" as const,
    gana: [
      "Figurás siempre en el Directorio, sin importar el plan",
      "Datos de contacto e información institucional visibles",
      "Seguimiento de obras de tu jurisdicción en el mapa",
      "Con Plus o Premium: ficha completa, alertas y observatorio",
    ],
    cta: "Crear cuenta de organismo",
  },
];

const PASOS = [
  { icon: UserPlus, t: "Creá tu cuenta", d: "Elegí el tipo de cuenta y completá tus datos y la documentación." },
  { icon: ShieldCheck, t: "Verificamos tus datos", d: "El equipo revisa la documentación y responde en un plazo de 7 días." },
  { icon: Sparkles, t: "Empezá a usar ObraMap", d: "Aparecés en el Directorio y accedés a las herramientas de tu cuenta desde Mi cuenta." },
];

export default function SumatePage() {
  return (
    <>
      <section className="bg-brand-gradient text-white">
        <div className="container-page py-14 text-center md:py-20">
          <Badge tone="green" className="mx-auto">Para profesionales, empresas y organismos</Badge>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-extrabold leading-tight text-balance md:text-5xl">Sumate a ObraMap</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/80">
            Mostrá tu trabajo donde se miran las obras de la provincia. Elegí cómo querés participar y creá tu cuenta en minutos.
          </p>
        </div>
      </section>

      <section className="container-page -mt-8 pb-16 md:-mt-10">
        <div className="grid gap-6 lg:grid-cols-3">
          {BLOQUES.map((b) => (
            <article
              key={b.id}
              id={b.id}
              className={`relative flex scroll-mt-24 flex-col rounded-3xl bg-white p-7 shadow-card ${b.destacado ? "ring-2 ring-green" : "ring-1 ring-line"}`}
            >
              {b.destacado && <span className="absolute -top-3 left-7 rounded-full bg-green px-3 py-1 text-xs font-bold text-white">Herramientas exclusivas</span>}
              <div className="flex items-center gap-3">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-blue/10 text-blue"><b.icon size={24} /></span>
                <div>
                  <h2 className="text-2xl font-bold text-navy">{b.t}</h2>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">Plan: {b.plan}</p>
                </div>
              </div>
              <p className="mt-4 text-sm text-muted">{b.quien}</p>
              <h3 className="mt-6 text-sm font-semibold text-navy">Qué ganás</h3>
              <ul className="mt-3 flex-1 space-y-2.5">
                {b.gana.map((g) => (
                  <li key={g} className="flex gap-2.5 text-sm text-ink">
                    <Check size={18} className="mt-0.5 shrink-0 text-green" /> {g}
                  </li>
                ))}
              </ul>
              <ButtonLink href={`/registro?tipo=${b.tipo}`} variant={b.destacado ? "primary" : "secondary"} className="mt-7 w-full">
                {b.cta}
              </ButtonLink>
            </article>
          ))}
        </div>
        <p className="mt-5 text-center text-sm text-muted">
          ¿Ya tenés cuenta? <Link href="/ingresar" className="font-semibold text-blue hover:underline">Ingresá</Link> y encontrá tus herramientas en Mi cuenta.
          {" "}Los precios de cada plan están en <Link href="/planes" className="font-semibold text-blue hover:underline">Planes</Link>.
        </p>
      </section>

      <section className="bg-surface py-16">
        <div className="container-page">
          <SectionHeading eyebrow="Cómo funciona" title="Tres pasos para aparecer en ObraMap" />
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {PASOS.map((p, i) => (
              <li key={p.t} className="rounded-2xl bg-white p-6 ring-1 ring-line">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-full bg-navy font-display text-sm font-bold text-white">{i + 1}</span>
                  <p.icon size={22} className="text-green" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-navy">{p.t}</h3>
                <p className="mt-1.5 text-sm text-muted">{p.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="flex flex-col items-start gap-6 rounded-3xl bg-navy p-8 text-white md:flex-row md:items-center md:p-10">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/10"><Smartphone size={28} className="text-green" /></span>
          <div className="flex-1">
            <h2 className="text-2xl font-bold">¿Querés relevar obras?</h2>
            <p className="mt-1.5 text-white/75">Los relevadores registran obras y avances desde la app y cobran por cada carga aprobada. Descargá la app y registrate como relevador.</p>
          </div>
          <ButtonLink href="/#relevadores" variant="light">Ver cómo ser relevador <ArrowRight size={16} /></ButtonLink>
        </div>
      </section>
    </>
  );
}
