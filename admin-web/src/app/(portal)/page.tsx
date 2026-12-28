import Image from "next/image";
import Link from "next/link";
import {
  Search, MapPin, BellRing, BarChart3, Building2, Star, Megaphone, HardHat,
  ChevronDown, Smartphone, ArrowRight, Map as MapIcon,
} from "lucide-react";
import { HeroScene } from "@/components/hero-scene";
import { HomeObrasRecientes } from "@/components/home-obras-recientes";
import { HomeV2MapaPreview } from "@/components/home-v2-mapa-preview";
import { ObraArt } from "@/components/obra-art";
import { Badge, ButtonLink, Card, PlanLock, SectionHeading } from "@/components/ui";
import { DEPARTAMENTOS, DESTACADOS, HERO_IMG, PROVINCIAS, STATS } from "@/lib/data";
import { PlanCards } from "@/components/plan-cards";

/** Seis tarjetas de acceso del documento guía (módulo 1), en ese orden. */
const ACCESOS = [
  { icon: BellRing, t: "Alertas por zona", d: "Recibí por email cada obra nueva que coincida con tu zona, tipo y etapa.", href: "/alertas", plan: "Plus y Premium" },
  { icon: BarChart3, t: "Observatorio", d: "Obras por departamento, tipología y etapa, con datos propios del relevamiento.", href: "/observatorio" },
  { icon: Building2, t: "Desarrolladores", d: "Reclamá tu obra y sumá unidades, precios, entrega y contacto comercial.", href: "/sumate", plan: "Premium" },
  { icon: Star, t: "Destacados", d: "Desarrollos en promoción, siempre identificados como patrocinados.", href: "/destacados" },
  { icon: Megaphone, t: "Campañas Meta", d: "Pedí una campaña en Facebook e Instagram adaptada al rubro.", href: "/meta-ads", plan: "Plus y Premium" },
  { icon: HardHat, t: "Directorio", d: "Profesionales verificados, empresas desarrolladoras y organismos.", href: "/directorio" },
];

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-navy text-white">
        {/* Foto del encabezado (IMAGENES.md, punto 1). Sin foto se ve la ilustración de marca. */}
        {HERO_IMG ? (
          <>
            <Image src={HERO_IMG} alt="" fill priority sizes="100vw" className="-z-20 object-cover object-[70%_center]" />
            <div aria-hidden className="absolute inset-0 -z-10 bg-navy/80 md:bg-transparent md:bg-[linear-gradient(90deg,rgba(0,41,85,0.96)_0%,rgba(0,41,85,0.88)_38%,rgba(0,41,85,0.25)_68%,rgba(0,41,85,0)_100%)]" />
          </>
        ) : <div aria-hidden className="absolute inset-0 -z-10 bg-brand-gradient" />}
        <div className="container-page pb-28 pt-8 md:pb-36 md:pt-10">
          <div className="relative z-10 lg:max-w-2xl">
            <Badge tone="green" className="mb-3.5 !bg-white/10 !text-white">
              <MapPin size={14} className="text-green" /> Obras relevadas en la vía pública
            </Badge>
            <h1 className="text-[2rem] font-extrabold leading-[1.08] md:text-[2.65rem]">
              Descubrí dónde se construye. <br className="hidden sm:block" /><span className="text-green">Conectá con oportunidades.</span>
            </h1>
            <p className="mt-3 max-w-xl text-base text-white/80 md:text-[17px]">
              El mapa de las obras en marcha en tu zona: qué se construye, en qué etapa está y quién está detrás.
            </p>
          </div>

          {/* Buscador + botones en la misma fila */}
          <div className="relative z-10 mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <form action="/obras" className="flex flex-1 flex-col gap-2 rounded-2xl bg-white p-1.5 shadow-float sm:flex-row sm:items-center sm:rounded-full lg:max-w-2xl">
              <label className="relative flex items-center sm:w-44 sm:border-r sm:border-line">
                <span className="sr-only">Provincia</span>
                <MapPin size={18} className="pointer-events-none absolute left-3 text-green" />
                <select name="provincia" defaultValue="Mendoza" className="h-11 w-full appearance-none rounded-full bg-transparent pl-10 pr-8 text-[15px] font-semibold text-navy outline-none">
                  {PROVINCIAS.map((p) => <option key={p}>{p}</option>)}
                </select>
                <ChevronDown size={16} className="pointer-events-none absolute right-3 text-muted" />
              </label>
              <label className="relative flex flex-1 items-center">
                <span className="sr-only">Buscar</span>
                <Search size={18} className="pointer-events-none absolute left-3 text-muted" />
                <input name="q" placeholder="Calle, departamento o localidad" className="h-11 w-full rounded-full bg-transparent pl-10 pr-3 text-base text-ink outline-none placeholder:text-muted" />
              </label>
              <button className="h-11 rounded-full bg-green px-6 font-semibold text-white hover:bg-green-600">Buscar</button>
            </form>

            <div className="flex shrink-0 flex-wrap gap-3">
              <ButtonLink href="/obras" variant="light" size="lg"><MapIcon size={18} /> Ver mapa de obras</ButtonLink>
              <ButtonLink href="/destacados" size="lg" className="!bg-navy/75 border-2 border-white/50 !text-white backdrop-blur-xs hover:!bg-navy/90"><Star size={18} /> Ver destacados</ButtonLink>
            </div>
          </div>

          <dl className="relative z-10 mt-5 flex flex-wrap items-center gap-6 lg:gap-8">
            {[
              [STATS.obras.toLocaleString("es-AR"), "obras aprobadas"],
              [STATS.departamentos, "departamentos"],
              [`+${STATS.nuevasMes}`, "nuevas este mes"],
            ].map(([n, l]) => (
              <div key={l as string}>
                <dt className="sr-only">{l}</dt>
                <dd className="font-display text-2xl font-bold leading-none md:text-[26px]">{n}</dd>
                <dd className="mt-1 text-xs text-white/75">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
        {!HERO_IMG && <HeroScene className="pointer-events-none mt-6 block w-full lg:absolute lg:bottom-0 lg:right-0 lg:mt-0 lg:w-[60%] lg:max-w-[64rem] lg:[mask-image:linear-gradient(to_right,transparent,black_22%)]" />}
      </section>

      {/* MAPA REAL + RECIÉN APROBADAS (superpuesto al Hero igual que v2) */}
      <HomeV2MapaPreview />

      {/* ACCESOS */}
      <section className="container-page py-16 md:py-20">
        <SectionHeading eyebrow="Todo en un lugar" title="¿Qué querés hacer hoy?" subtitle="Seguí obras, analizá el mercado o promocioná tu desarrollo." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ACCESOS.map(({ icon: Icon, t, d, href, plan }) => (
            <Link key={t} href={href} className="group flex gap-4 rounded-card border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:border-green hover:shadow-float">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green group-hover:bg-green group-hover:text-white">
                <Icon size={24} />
              </span>
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-lg font-semibold text-navy">{t}</span>
                  {plan && <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue">{plan}</span>}
                </span>
                <span className="mt-1 block text-sm text-muted">{d}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* OBRAS RECIENTES + MAPA */}
      <section className="bg-surface py-16 md:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Recién publicadas"
            title="Obras nuevas en Mendoza"
            subtitle="Cada obra pasa por la revisión del equipo antes de aparecer en el mapa."
            action={<ButtonLink href="/obras" variant="outline">Ver todas en el mapa <ArrowRight size={16} /></ButtonLink>}
          />
          <HomeObrasRecientes />
          <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-muted">
            <span className="font-semibold text-navy">Explorar por departamento:</span>
            {DEPARTAMENTOS.map((d) => (
              <Link key={d} href={`/obras?departamento=${encodeURIComponent(d)}`} className="rounded-full border border-line bg-white px-3 py-1.5 font-medium text-navy hover:border-green hover:text-green">{d}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* DESTACADOS */}
      <section className="container-page py-16 md:py-20">
        <SectionHeading eyebrow="Patrocinado" title="Desarrollos destacados" action={<ButtonLink href="/destacados" variant="ghost">Ver todos <ArrowRight size={16} /></ButtonLink>} />
        <div className="grid gap-5 md:grid-cols-2">
          {DESTACADOS.slice(0, 2).map((d) => (
            <Link key={d.id} href={`/obras/${d.obraId}`} className="group relative grid overflow-hidden rounded-card bg-navy text-white shadow-card sm:grid-cols-[1fr_1.1fr]">
              <div className="relative order-2 p-6 sm:order-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber px-2.5 py-1 text-xs font-bold text-navy"><Star size={12} fill="currentColor" /> Patrocinado</span>
                <h3 className="mt-4 text-2xl font-bold">{d.nombre}</h3>
                <p className="mt-1 flex items-center gap-1 text-sm text-white/75"><MapPin size={14} /> {d.zona}</p>
                <p className="mt-3 text-sm text-white/85">{d.unidades}{d.precio ? ` · Desde ${d.precio}` : ""} · Entrega {d.entrega}</p>
                <span className="mt-5 inline-flex items-center gap-1 font-semibold text-green group-hover:underline">Ver proyecto <ArrowRight size={16} /></span>
              </div>
              <div className="order-1 aspect-[16/10] sm:order-2 sm:aspect-auto">
                <ObraArt src={d.imagen} variant={d.foto} tone="dusk" enObra className="size-full" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* OBSERVATORIO (vista Básico) */}
      <section className="bg-surface py-16 md:py-20">
        <div className="container-page grid items-center gap-10 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <SectionHeading eyebrow="Observatorio de la construcción" title="El pulso de la obra, con datos propios" subtitle="Indicadores generales para todos. Los gráficos por departamento, tipología y etapa son de los planes Plus y Premium." />
            <div className="grid grid-cols-2 gap-4">
              <Card className="p-5">
                <p className="font-display text-3xl font-bold text-navy">{STATS.obras.toLocaleString("es-AR")}</p>
                <p className="text-sm text-muted">obras aprobadas</p>
              </Card>
              <Card className="p-5">
                <p className="font-display text-3xl font-bold text-navy">{STATS.departamentos}</p>
                <p className="text-sm text-muted">departamentos representados</p>
              </Card>
            </div>
            <ButtonLink href="/observatorio" variant="outline" className="mt-6">Ir al observatorio</ButtonLink>
          </div>
          <PlanLock>
            <Card className="p-6">
              <p className="mb-4 font-semibold text-navy">Obras por departamento</p>
              <div className="space-y-3">
                {[["Luján de Cuyo", 92], ["Godoy Cruz", 74], ["Guaymallén", 66], ["Maipú", 51], ["Capital", 43], ["Las Heras", 30]].map(([d, v]) => (
                  <div key={d} className="grid grid-cols-[7rem_1fr] items-center gap-3 text-sm">
                    <span className="text-muted">{d}</span>
                    <span className="h-3 rounded-full bg-green" style={{ width: `${v}%` }} />
                  </div>
                ))}
              </div>
            </Card>
          </PlanLock>
        </div>
      </section>

      {/* PLANES */}
      <section className="container-page py-16 md:py-20">
        <SectionHeading eyebrow="Planes" title="Elegí cómo usar ObraMap" subtitle="Sin permanencia. Cobro mensual con Mercado Pago. Cambiás o das de baja tu plan desde Mi cuenta." />
        <PlanCards />
      </section>

      {/* RELEVADORES */}
      <section id="relevadores" className="scroll-mt-20 container-page pb-16 md:pb-20">
        <div className="grid items-center gap-8 overflow-hidden rounded-[1.5rem] bg-green-50 p-6 md:grid-cols-[1.4fr_1fr] md:p-10">
          <div>
            <Badge tone="green"><Smartphone size={14} /> App para relevadores</Badge>
            <h2 className="mt-4 text-2xl font-bold text-navy md:text-3xl">¿Recorrés la ciudad? Sumate como relevador</h2>
            <p className="mt-3 max-w-xl text-muted">
              Registrá obras y avances desde la app con GPS y fotos, incluso sin señal. Cobrás por cada obra y cada avance aprobado. Tu cuenta se habilita después de la revisión del equipo.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="#" variant="secondary">Descargar para Android</ButtonLink>
              <ButtonLink href="#" variant="outline">Descargar para iPhone</ButtonLink>
            </div>
          </div>
          <div className="relative mx-auto w-48 rotate-3 rounded-[2rem] border-[6px] border-navy bg-white p-2 shadow-float">
            <div className="overflow-hidden rounded-[1.4rem]">
              <div className="bg-navy px-3 py-2 text-center text-[11px] font-semibold text-white">Registrar obra · Paso 1 de 3</div>
              <ObraArt src="/img/inicio/relevador.jpg" variant="casa" className="aspect-[4/3] w-full" />
              <div className="space-y-1.5 p-3">
                <div className="h-2 w-3/4 rounded bg-line" />
                <div className="h-2 w-1/2 rounded bg-line" />
                <div className="mt-3 rounded-full bg-green py-1.5 text-center text-[11px] font-semibold text-white">Usar mi ubicación</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
