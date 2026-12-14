import Image from "next/image";
import Link from "next/link";
import {
  Search, MapPin, ChevronDown, ArrowUpRight, BellRing, BarChart3, Building2,
  Star, Megaphone, HardHat, Camera, WifiOff, Wallet, Check,
} from "lucide-react";
import { HeroScene } from "@/components/hero-scene";
import { HomeMap } from "@/components/home-map";
import { ObraArt } from "@/components/obra-art";
import { ButtonLink, PlanLock } from "@/components/ui";
import { DEPARTAMENTOS, DESTACADOS, GRUPOS, HERO_IMG, OBRAS, PLANES, PROVINCIAS, STATS, grupoDeEtapa } from "@/lib/data";

/**
 * Inicio del portal. Las seis entradas del documento guía (módulo 1) siguen todas,
 * agrupadas por para quién son en vez de en una grilla de tarjetas iguales.
 */
const SEGUIR = [
  { icon: BellRing, t: "Alertas por zona", d: "Un email cada vez que aparece una obra que coincide con tu zona, tipo y etapa.", href: "/alertas", plan: "Plus y Premium" },
  { icon: BarChart3, t: "Observatorio", d: "Cuántas obras hay por departamento, tipología y etapa, con datos propios del relevamiento.", href: "/observatorio" },
  { icon: HardHat, t: "Directorio", d: "Profesionales con matrícula verificada, empresas desarrolladoras y organismos.", href: "/directorio" },
];
const MOSTRAR = [
  { icon: Building2, t: "Reclamá tu obra", d: "Si sos la desarrolladora, sumá unidades, precios, fecha de entrega y contacto comercial.", href: "/sumate", plan: "Premium" },
  { icon: Star, t: "Destacá un desarrollo", d: "Aparecé primero en el inicio y en el mapa, siempre marcado como patrocinado.", href: "/destacados" },
  { icon: Megaphone, t: "Pedí una campaña en Meta", d: "Anuncios en Facebook e Instagram pensados para el rubro, cotizados aparte.", href: "/meta-ads", plan: "Plus y Premium" },
];

/** Reparto de muestra por departamento para el gráfico bloqueado del observatorio. */
const POR_DEPTO: [string, number][] = [["Luján de Cuyo", 92], ["Godoy Cruz", 74], ["Guaymallén", 66], ["Maipú", 51], ["Capital", 43], ["Las Heras", 30]];

export default function Home() {
  const recientes = OBRAS.slice(0, 6);
  const [principal, ...otros] = DESTACADOS;
  const porGrupo = (Object.keys(GRUPOS) as (keyof typeof GRUPOS)[]).map((k) => ({
    ...GRUPOS[k],
    n: OBRAS.filter((o) => grupoDeEtapa(o.etapa) === k).length,
  }));
  const totalMuestra = porGrupo.reduce((a, g) => a + g.n, 0);

  return (
    <>
      {/* PORTADA: foto de obra a lo ancho, titular y buscador */}
      <section className="relative isolate overflow-hidden bg-navy text-white">
        {HERO_IMG ? (
          <>
            <Image src={HERO_IMG} alt="" fill priority sizes="100vw" className="-z-20 object-cover object-[72%_center]" />
            <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,41,85,0.55)_0%,rgba(0,41,85,0.92)_100%)] md:bg-[linear-gradient(90deg,rgba(0,41,85,0.97)_0%,rgba(0,41,85,0.9)_34%,rgba(0,41,85,0.35)_62%,rgba(0,41,85,0.05)_100%)]" />
          </>
        ) : (
          <>
            <div aria-hidden className="absolute inset-0 -z-10 bg-brand-gradient" />
            <HeroScene className="pointer-events-none absolute bottom-0 right-0 -z-10 hidden w-[60%] lg:block" />
          </>
        )}

        <div className="container-page pb-40 pt-14 md:pb-48 md:pt-24">
          <div className="max-w-[40rem]">
            <p className="flex items-center gap-2 text-sm text-white/80">
              <span className="relative flex size-2.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-green opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2.5 rounded-full bg-green" />
              </span>
              {STATS.nuevasMes} obras nuevas en Mendoza este mes
            </p>
            <h1 className="mt-5 text-[2.5rem] font-semibold leading-[1.04] tracking-[-0.025em] text-balance sm:text-6xl lg:text-[4.25rem]">
              Cada obra de la ciudad, en un solo mapa.
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-white/80">
              Relevadores recorren la calle y registran qué se construye, en qué etapa está y quién está detrás. Vos lo ves todo antes que nadie.
            </p>

            <form action="/obras" className="mt-9 flex flex-col gap-1.5 rounded-2xl bg-white p-1.5 text-ink shadow-float sm:flex-row sm:items-center">
              <label className="relative flex items-center sm:w-44 sm:border-r sm:border-line">
                <span className="sr-only">Provincia</span>
                <MapPin size={18} className="pointer-events-none absolute left-3.5 text-green" />
                <select name="provincia" defaultValue="Mendoza" className="h-12 w-full appearance-none rounded-xl bg-transparent pl-10 pr-8 text-[15px] font-semibold text-navy outline-none focus-visible:ring-2 focus-visible:ring-blue">
                  {PROVINCIAS.map((p) => <option key={p}>{p}</option>)}
                </select>
                <ChevronDown size={16} className="pointer-events-none absolute right-3 text-muted" />
              </label>
              <label className="relative flex flex-1 items-center">
                <span className="sr-only">Buscar</span>
                <Search size={18} className="pointer-events-none absolute left-3.5 text-muted" />
                <input name="q" placeholder="Calle, barrio o departamento" className="h-12 w-full rounded-xl bg-transparent pl-10 pr-3 text-base outline-none placeholder:text-muted focus-visible:ring-2 focus-visible:ring-blue" />
              </label>
              <button className="h-12 rounded-xl bg-green px-7 font-semibold text-white transition-colors hover:bg-green-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Buscar obras</button>
            </form>
            <p className="mt-4 text-sm text-white/65">
              Probá con{" "}
              {["Chacras de Coria", "Godoy Cruz", "Av. San Martín"].map((q, i) => (
                <span key={q}>
                  {i > 0 && ", "}
                  <Link href={`/obras?q=${encodeURIComponent(q)}`} className="font-medium text-white underline decoration-white/30 underline-offset-4 hover:decoration-green">{q}</Link>
                </span>
              ))}
            </p>
          </div>
        </div>
      </section>

      {/* MAPA EN VIVO: sube sobre la portada, es la pieza central del inicio */}
      <section className="relative z-10 -mt-28 md:-mt-32">
        <div className="container-page">
          <div className="rounded-[1.5rem] bg-white p-2 shadow-[0_24px_64px_-12px_rgb(0_41_85/0.35)]">
            <HomeMap obras={OBRAS} recientes={recientes} />
          </div>

          <div className="mt-10 grid gap-8 border-b border-line pb-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:items-end md:pb-20">
            <dl className="flex flex-wrap gap-x-12 gap-y-6">
              <div>
                <dt className="text-sm text-muted">Obras aprobadas</dt>
                <dd className="font-display text-4xl font-semibold tracking-tight text-navy tabular-nums">{STATS.obras.toLocaleString("es-AR")}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted">Departamentos</dt>
                <dd className="font-display text-4xl font-semibold tracking-tight text-navy tabular-nums">{STATS.departamentos}</dd>
              </div>
            </dl>
            <div>
              <p className="text-sm text-muted">Buscá por departamento</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {DEPARTAMENTOS.map((d) => (
                  <Link key={d} href={`/obras?departamento=${encodeURIComponent(d)}`} className="rounded-lg border border-line px-3.5 py-2 text-sm font-medium text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white">
                    {d}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PARA QUIÉN: dos columnas por perfil, filas en vez de tarjetas */}
      <section className="container-page py-16 md:py-24">
        <h2 className="max-w-2xl text-3xl font-semibold leading-tight tracking-[-0.02em] text-navy md:text-[2.75rem]">
          Para quien sigue el mercado y para quien construye.
        </h2>
        <div className="mt-12 grid gap-x-16 gap-y-12 lg:grid-cols-2">
          {[
            { titulo: "Si buscás oportunidades", sub: "Inmobiliarias, proveedores, inversores y profesionales.", items: SEGUIR },
            { titulo: "Si tenés una obra", sub: "Desarrolladoras y empresas constructoras.", items: MOSTRAR },
          ].map((col) => (
            <div key={col.titulo}>
              <h3 className="text-xl font-semibold text-navy">{col.titulo}</h3>
              <p className="mt-1 text-muted">{col.sub}</p>
              <ul className="mt-6 border-t border-line">
                {col.items.map(({ icon: Icon, t, d, href, plan }) => (
                  <li key={t} className="border-b border-line">
                    <Link href={href} className="group grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-start gap-4 py-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue">
                      <span className="flex size-10 items-center justify-center rounded-lg bg-navy text-white transition-colors group-hover:bg-green">
                        <Icon size={20} strokeWidth={1.75} />
                      </span>
                      <span>
                        <span className="block font-semibold text-navy">{t}</span>
                        <span className="mt-0.5 block text-[15px] leading-relaxed text-muted">{d}</span>
                        {plan && <span className="mt-2 block text-xs font-medium text-blue">Incluido en {plan}</span>}
                      </span>
                      <ArrowUpRight size={20} className="mt-2 text-line transition-colors group-hover:text-green" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* DESTACADOS: uno grande y tres chicos, sobre azul marino */}
      <section className="bg-navy py-16 text-white md:py-24">
        <div className="container-page">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-3xl font-semibold tracking-[-0.02em] md:text-[2.75rem]">Desarrollos destacados</h2>
              <p className="mt-2 text-white/70">Espacios patrocinados por las desarrolladoras. Siempre los vas a ver marcados.</p>
            </div>
            <Link href="/destacados" className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-green">
              Ver todos <ArrowUpRight size={18} />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <Link href={`/obras/${principal.obraId}`} className="group relative isolate flex min-h-[26rem] flex-col justify-end overflow-hidden rounded-[1.25rem] p-6 md:min-h-[32rem] md:p-8">
              <ObraArt src={principal.imagen} variant={principal.foto} tone="dusk" enObra className="absolute inset-0 -z-20 size-full transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none" />
              <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,41,85,0)_35%,rgba(0,41,85,0.92)_100%)]" />
              <Patrocinado />
              <h3 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">{principal.nombre}</h3>
              <p className="mt-1 text-white/80">{principal.empresa}, {principal.zona}</p>
              <div className="mt-5 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/20 pt-4 text-sm">
                <span><span className="block text-white/60">Unidades</span>{principal.unidades}</span>
                {principal.precio && <span><span className="block text-white/60">Desde</span>{principal.precio}</span>}
                <span><span className="block text-white/60">Entrega</span>{principal.entrega}</span>
              </div>
            </Link>

            <ul className="grid gap-5">
              {otros.map((d) => (
                <li key={d.id}>
                  <Link href={`/obras/${d.obraId}`} className="group grid grid-cols-[7.5rem_minmax(0,1fr)] gap-4 rounded-[1.25rem] bg-white/[0.06] p-3 transition-colors hover:bg-white/[0.12] sm:grid-cols-[10rem_minmax(0,1fr)]">
                    <ObraArt src={d.imagen} variant={d.foto} tone="dusk" enObra className="aspect-square size-full rounded-xl sm:aspect-[4/3]" />
                    <span className="flex min-w-0 flex-col justify-center py-1 pr-2">
                      <Patrocinado />
                      <span className="mt-2 block text-lg font-semibold leading-snug">{d.nombre}</span>
                      <span className="block truncate text-sm text-white/70">{d.zona}</span>
                      <span className="mt-2 block text-sm text-white/90">{d.precio ? `Desde ${d.precio}` : d.unidades}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* OBSERVATORIO */}
      <section className="container-page py-16 md:py-24">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-center">
          <div>
            <h2 className="text-3xl font-semibold leading-tight tracking-[-0.02em] text-navy md:text-[2.75rem]">
              El observatorio mide la construcción con datos de la calle, no con permisos.
            </h2>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted">
              Todos ven el estado general. Los cortes por departamento, tipología y etapa son parte de los planes Plus y Premium.
            </p>

            <div className="mt-10">
              <p className="text-sm text-muted">Obras por etapa en la muestra</p>
              <div className="mt-3 flex h-4 overflow-hidden rounded-full">
                {porGrupo.map((g) => (
                  <span key={g.label} style={{ width: `${(g.n / totalMuestra) * 100}%`, background: g.color }} />
                ))}
              </div>
              <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-sm">
                {porGrupo.map((g) => (
                  <li key={g.label} className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full" style={{ background: g.color }} />
                    <span className="text-navy">{g.label}</span>
                    <span className="font-semibold tabular-nums text-navy">{Math.round((g.n / totalMuestra) * 100)}%</span>
                  </li>
                ))}
              </ul>
            </div>
            <ButtonLink href="/observatorio" variant="outline" className="mt-10">Abrir el observatorio</ButtonLink>
          </div>

          <PlanLock>
            <div className="rounded-[1.25rem] border border-line bg-white p-6">
              <p className="mb-5 font-semibold text-navy">Obras por departamento</p>
              <div className="space-y-3.5">
                {POR_DEPTO.map(([d, v]) => (
                  <div key={d} className="grid grid-cols-[7.5rem_minmax(0,1fr)_2rem] items-center gap-3 text-sm">
                    <span className="text-muted">{d}</span>
                    <span className="h-3 rounded-full bg-blue" style={{ width: `${v}%` }} />
                    <span className="text-right tabular-nums text-navy">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </PlanLock>
        </div>
      </section>

      {/* PLANES: tres columnas, Premium en azul marino */}
      <section className="border-t border-line bg-surface py-16 md:py-24">
        <div className="container-page">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-3xl font-semibold tracking-[-0.02em] text-navy md:text-[2.75rem]">Planes</h2>
              <p className="mt-2 max-w-xl text-muted">Sin permanencia. Pagás por mes con Mercado Pago y cambiás o das de baja el plan desde Mi cuenta.</p>
            </div>
            <Link href="/planes" className="inline-flex items-center gap-1.5 font-semibold text-navy hover:text-green">
              Comparar en detalle <ArrowUpRight size={18} />
            </Link>
          </div>

          <div className="mt-10 grid overflow-hidden rounded-[1.25rem] border border-line bg-white md:grid-cols-3">
            {PLANES.map((p, i) => (
              <div key={p.id} className={`flex flex-col p-7 ${p.destacado ? "bg-navy text-white" : ""} ${i > 0 && !p.destacado ? "border-t border-line md:border-l md:border-t-0" : ""}`}>
                <div className="flex items-center justify-between gap-3">
                  <h3 className={`text-lg font-semibold ${p.destacado ? "text-white" : "text-navy"}`}>{p.nombre}</h3>
                  {p.destacado && <span className="rounded-md bg-green px-2 py-0.5 text-xs font-semibold text-white">Para desarrolladoras</span>}
                </div>
                <p className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-display text-[2.5rem] font-semibold leading-none tracking-tight whitespace-nowrap">{p.precio}</span>
                  <span className={`text-sm ${p.destacado ? "text-white/70" : "text-muted"}`}>{p.nota}</span>
                </p>
                <ul className="mt-6 flex-1 space-y-2.5 text-[15px]">
                  {p.items.map((it) => (
                    <li key={it} className="flex gap-2.5"><Check size={18} className="mt-0.5 shrink-0 text-green" /> {it}</li>
                  ))}
                </ul>
                <ButtonLink
                  href={p.id === "basico" ? "/registro" : `/mi-cuenta?tab=plan&plan=${p.id}`}
                  variant={p.destacado ? "primary" : p.id === "plus" ? "secondary" : "outline"}
                  className="mt-8 w-full !rounded-xl"
                >
                  {p.id === "basico" ? "Crear cuenta gratis" : `Elegir ${p.nombre}`}
                </ButtonLink>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RELEVADORES: foto a sangre y llamado a la app */}
      <section id="relevadores" className="scroll-mt-20 bg-brand-gradient text-white">
        <div className="container-page grid items-center gap-10 py-16 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:py-0">
          <div className="md:py-24">
            <h2 className="text-3xl font-semibold leading-tight tracking-[-0.02em] md:text-[2.75rem]">
              ¿Recorrés la ciudad? Cobrá por cada obra que registres.
            </h2>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-white/80">
              Con la app cargás obras y avances con GPS y fotos. El equipo revisa tu cuenta antes de habilitarla, y cada obra o avance aprobado suma a tu liquidación del mes.
            </p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                { icon: Camera, t: "Fotos y ubicación desde el celular" },
                { icon: WifiOff, t: "Funciona sin señal y sincroniza después" },
                { icon: Wallet, t: "Liquidación mensual a tu alias" },
              ].map(({ icon: Icon, t }) => (
                <li key={t} className="flex gap-3 text-sm text-white/90 sm:flex-col sm:gap-2">
                  <Icon size={22} strokeWidth={1.75} className="shrink-0 text-green" /> {t}
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="#" className="!rounded-xl">Descargar para Android</ButtonLink>
              <ButtonLink href="#" variant="light" className="!rounded-xl">Descargar para iPhone</ButtonLink>
            </div>
          </div>
          <div className="relative h-72 overflow-hidden rounded-[1.25rem] md:my-16 md:h-auto md:self-stretch md:min-h-[28rem]">
            <ObraArt src="/img/inicio/relevador.jpg" variant="casa" className="absolute inset-0 size-full" />
          </div>
        </div>
      </section>
    </>
  );
}

function Patrocinado() {
  return (
    <span className="inline-flex w-fit items-center gap-1 rounded-md bg-amber px-2 py-0.5 text-xs font-semibold text-navy">
      <Star size={11} fill="currentColor" /> Patrocinado
    </span>
  );
}
