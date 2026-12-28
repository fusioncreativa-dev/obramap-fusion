import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BellRing,
  Building2,
  Camera,
  ChevronDown,
  HardHat,
  Map as MapIcon,
  MapPin,
  Megaphone,
  Search,
  Smartphone,
  Star,
  Wallet,
  WifiOff,
} from "lucide-react";
import { HeroScene } from "@/components/hero-scene";
import { HomeV2MapaPreview } from "@/components/home-v2-mapa-preview";
import { ObraArt } from "@/components/obra-art";
import { PlanCards } from "@/components/plan-cards";
import { Badge, ButtonLink, PlanLock } from "@/components/ui";
import { DESTACADOS, HERO_IMG, PROVINCIAS, STATS } from "@/lib/data";

export const metadata: Metadata = {
  title: "ObraMap · Home v2",
};

const OPORTUNIDADES = [
  {
    icon: BellRing,
    t: "Alertas por zona",
    d: "Un email cada vez que aparece una obra que coincide con tu zona, tipo y etapa.",
    href: "/alertas",
    plan: "Incluido en Plus y Premium",
  },
  {
    icon: BarChart3,
    t: "Observatorio",
    d: "Cuántas obras hay por departamento, tipología y etapa, con datos propios del relevamiento.",
    href: "/observatorio",
  },
  {
    icon: HardHat,
    t: "Directorio",
    d: "Profesionales con matrícula verificada, empresas desarrolladoras y organismos.",
    href: "/directorio",
  },
];

const CONSTRUCTORES = [
  {
    icon: Building2,
    t: "Reclamá tu obra",
    d: "Si sos la desarrolladora, sumá unidades, precios, fecha de entrega y contacto comercial.",
    href: "/sumate",
    plan: "Incluido en Premium",
  },
  {
    icon: Star,
    t: "Destacá un desarrollo",
    d: "Aparecé primero en el inicio y en el mapa, siempre marcado como patrocinado.",
    href: "/destacados",
  },
  {
    icon: Megaphone,
    t: "Pedí una campaña en Meta",
    d: "Anuncios en Facebook e Instagram pensados para el rubro, cotizados aparte.",
    href: "/meta-ads",
    plan: "Incluido en Plus y Premium",
  },
];

export default function HomeV2() {
  const principal = DESTACADOS[0];
  const secundarios = DESTACADOS.slice(1, 4);

  return (
    <>
      {/* 1. HERO — idéntico a la versión 1 */}
      <section className="relative isolate overflow-hidden bg-navy text-white">
        {HERO_IMG ? (
          <>
            <Image
              src={HERO_IMG}
              alt=""
              fill
              priority
              sizes="100vw"
              className="-z-20 object-cover object-[70%_center]"
            />
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-navy/80 md:bg-transparent md:bg-[linear-gradient(90deg,rgba(0,41,85,0.96)_0%,rgba(0,41,85,0.88)_38%,rgba(0,41,85,0.25)_68%,rgba(0,41,85,0)_100%)]"
            />
          </>
        ) : (
          <div aria-hidden className="absolute inset-0 -z-10 bg-brand-gradient" />
        )}
        <div className="container-page pb-28 pt-8 md:pb-36 md:pt-10">
          <div className="relative z-10 lg:max-w-2xl">
            <div className="mb-3.5">
              <Badge tone="green" className="!bg-white/10 !text-white">
                <MapPin size={14} className="text-green" /> Obras relevadas en la vía pública
              </Badge>
            </div>
            <h1 className="text-[2rem] font-extrabold leading-[1.08] text-balance md:text-[2.65rem]">
              Descubrí dónde se construye. <span className="text-green">Conectá con oportunidades.</span>
            </h1>
            <p className="mt-3 max-w-xl text-base text-white/80 md:text-[17px]">
              El mapa de las obras en marcha en tu zona: qué se construye, en qué etapa está y quién está detrás.
            </p>
          </div>

          <div className="relative z-10 mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <form
                action="/obras"
                className="flex flex-1 flex-col gap-2 rounded-2xl bg-white p-1.5 shadow-float sm:flex-row sm:items-center sm:rounded-full lg:max-w-2xl"
              >
                <label className="relative flex items-center sm:w-44 sm:border-r sm:border-line">
                  <span className="sr-only">Provincia</span>
                  <MapPin size={18} className="pointer-events-none absolute left-3 text-green" />
                  <select
                    name="provincia"
                    defaultValue="Mendoza"
                    className="h-11 w-full appearance-none rounded-full bg-transparent pl-10 pr-8 text-[15px] font-semibold text-navy outline-none"
                  >
                    {PROVINCIAS.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="pointer-events-none absolute right-3 text-muted" />
                </label>
                <label className="relative flex flex-1 items-center">
                  <span className="sr-only">Buscar</span>
                  <Search size={18} className="pointer-events-none absolute left-3 text-muted" />
                  <input
                    name="q"
                    placeholder="Calle, departamento o localidad"
                    className="h-11 w-full rounded-full bg-transparent pl-10 pr-3 text-base text-ink outline-none placeholder:text-muted"
                  />
                </label>
                <button className="h-11 rounded-full bg-green px-6 font-semibold text-white hover:bg-green-600">
                  Buscar
                </button>
              </form>

              <div className="flex shrink-0 flex-wrap gap-3">
                <ButtonLink href="/obras" variant="light" size="lg">
                  <MapIcon size={18} /> Ver mapa de obras
                </ButtonLink>
                <ButtonLink
                  href="/destacados"
                  size="lg"
                  className="!bg-navy/75 border-2 border-white/50 !text-white backdrop-blur-xs hover:!bg-navy/90"
                >
                  <Star size={18} /> Ver destacados
                </ButtonLink>
              </div>
            </div>

            <dl className="relative z-10 mt-5 flex flex-wrap items-center gap-6 lg:gap-8">
              {[
                [STATS.obras.toLocaleString("es-AR"), "obras aprobadas"],
                [STATS.departamentos, "departamentos"],
                [`+${STATS.nuevasMes}`, "nuevas este mes"],
              ].map(([n, l]) => (
                <div key={String(l)}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-display text-2xl font-bold leading-none md:text-[26px]">{n}</dd>
                  <dd className="mt-1 text-xs text-white/75">{l}</dd>
                </div>
              ))}
            </dl>
          {!HERO_IMG && (
            <div className="mt-10 hidden lg:block lg:flex-1">
              <HeroScene />
            </div>
          )}
        </div>
      </section>

      {/* 1B. MAPA REAL + RECIÉN APROBADAS */}
      <HomeV2MapaPreview />

      {/* 2. PARA QUIEN SIGUE EL MERCADO Y PARA QUIEN CONSTRUYE */}
      <section className="bg-white py-16 md:py-24">
        <div className="container-page">
          <h2 className="max-w-xl font-display text-3xl font-extrabold leading-tight text-navy md:text-4xl">
            Para quien sigue el mercado y para quien construye.
          </h2>

          <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h3 className="font-display text-base font-bold text-navy">Si buscás oportunidades</h3>
              <p className="mt-0.5 text-sm text-muted">
                Inmobiliarias, proveedoras, inversores y profesionales.
              </p>
              <ul className="mt-5 divide-y divide-line border-t border-line">
                {OPORTUNIDADES.map(({ icon: Icon, t, d, href, plan }) => (
                  <li key={t}>
                    <Link
                      href={href}
                      className="group flex items-start gap-4 py-5 transition-colors hover:bg-surface/60"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy text-white">
                        <Icon size={18} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-sm font-bold text-navy group-hover:underline">
                          {t}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-muted">{d}</span>
                        {plan && (
                          <span className="mt-1.5 inline-block text-[11px] font-semibold text-blue">
                            {plan}
                          </span>
                        )}
                      </span>
                      <ArrowRight
                        size={16}
                        className="mt-1 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-navy"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-base font-bold text-navy">Si tenés una obra</h3>
              <p className="mt-0.5 text-sm text-muted">
                Desarrolladoras y empresas constructoras.
              </p>
              <ul className="mt-5 divide-y divide-line border-t border-line">
                {CONSTRUCTORES.map(({ icon: Icon, t, d, href, plan }) => (
                  <li key={t}>
                    <Link
                      href={href}
                      className="group flex items-start gap-4 py-5 transition-colors hover:bg-surface/60"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy text-white">
                        <Icon size={18} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-sm font-bold text-navy group-hover:underline">
                          {t}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-muted">{d}</span>
                        {plan && (
                          <span className="mt-1.5 inline-block text-[11px] font-semibold text-blue">
                            {plan}
                          </span>
                        )}
                      </span>
                      <ArrowRight
                        size={16}
                        className="mt-1 shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-navy"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. DESARROLLOS DESTACADOS (fondo navy oscuro) */}
      {principal && (
        <section className="bg-navy py-16 text-white md:py-24">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-extrabold md:text-4xl">
                  Desarrollos destacados
                </h2>
                <p className="mt-1 text-sm text-white/70">
                  Espacios patrocinados por las desarrolladoras. Siempre los vas a ver marcados.
                </p>
              </div>
              <Link
                href="/destacados"
                className="inline-flex items-center gap-1 text-sm font-semibold text-white/90 hover:text-green"
              >
                Ver todos <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
              {/* Destacado principal grande */}
              <Link
                href={`/obras/${principal.obraId}`}
                className="group relative flex min-h-[24rem] flex-col justify-end overflow-hidden rounded-2xl border border-white/10 p-6 md:min-h-[28rem] md:p-8"
              >
                <ObraArt
                  src={principal.imagen}
                  variant={principal.foto}
                  className="absolute inset-0 size-full transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-navy via-navy/55 to-transparent"
                />
                <div className="relative z-10">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber px-2.5 py-0.5 text-[11px] font-bold text-navy">
                    <Star size={11} fill="currentColor" /> Patrocinado
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-extrabold md:text-3xl">
                    {principal.nombre}
                  </h3>
                  <p className="mt-1 text-sm text-white/80">
                    {principal.empresa} · {principal.zona}
                  </p>
                  <div className="mt-5 grid grid-cols-3 gap-4 border-t border-white/20 pt-4 text-xs">
                    <div>
                      <p className="text-white/60">Unidades</p>
                      <p className="mt-0.5 font-semibold text-white">{principal.unidades}</p>
                    </div>
                    <div>
                      <p className="text-white/60">Desde</p>
                      <p className="mt-0.5 font-semibold text-white">{principal.precio}</p>
                    </div>
                    <div>
                      <p className="text-white/60">Entrega</p>
                      <p className="mt-0.5 font-semibold text-white">{principal.entrega}</p>
                    </div>
                  </div>
                </div>
              </Link>

              {/* 3 destacados secundarios apilados */}
              <div className="flex flex-col gap-4">
                {secundarios.map((d) => (
                  <Link
                    key={d.id}
                    href={`/obras/${d.obraId}`}
                    className="group flex flex-1 items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 transition-colors hover:bg-white/[0.11]"
                  >
                    <ObraArt
                      src={d.imagen}
                      variant={d.foto}
                      className="h-24 w-28 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber px-2 py-0.5 text-[10px] font-bold text-navy">
                        <Star size={10} fill="currentColor" /> Patrocinado
                      </span>
                      <h3 className="mt-1.5 truncate font-display text-base font-bold text-white group-hover:underline">
                        {d.nombre}
                      </h3>
                      <p className="truncate text-xs text-white/70">{d.zona}</p>
                      <p className="mt-1 text-xs font-semibold text-white/90">
                        {d.precio}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. OBSERVATORIO */}
      <section className="bg-white py-16 md:py-24">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="font-display text-3xl font-extrabold leading-tight text-navy md:text-4xl">
              El observatorio mide la construcción con datos de la calle, no con permisos.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted md:text-base">
              Todos ven el estado general. Los cortes por departamento, tipología y etapa son parte de los planes Plus y Premium.
            </p>
            <ButtonLink href="/observatorio" variant="outline" className="mt-7">
              Abrir el observatorio
            </ButtonLink>
          </div>

          <div className="overflow-hidden rounded-2xl border border-line bg-surface p-6">
            <PlanLock>
              <div className="space-y-4">
                {[
                  ["Capital", 86],
                  ["Luján de Cuyo", 72],
                  ["Guaymallén", 64],
                  ["Godoy Cruz", 58],
                  ["Maipú", 44],
                ].map(([nombre, pct]) => (
                  <div key={String(nombre)}>
                    <div className="mb-1 flex justify-between text-xs font-semibold text-navy">
                      <span>{nombre}</span>
                      <span>{pct} obras</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-white">
                      <div className="h-full rounded-full bg-blue" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </PlanLock>
          </div>
        </div>
      </section>

      {/* 5. PLANES (4 columnas con Mercado Pago) */}
      <section className="bg-surface py-16 md:py-24">
        <div className="container-page">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-extrabold text-navy md:text-4xl">
                Planes
              </h2>
              <p className="mt-1 text-sm text-muted">
                Sin permanencia. Pagás por mes con Mercado Pago y cambiás o das de baja el plan desde Mi cuenta.
              </p>
            </div>
            <Link
              href="/planes"
              className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:text-green"
            >
              Comparar en detalle <ArrowUpRight size={16} />
            </Link>
          </div>

          <PlanCards />
          <p className="mt-6 text-center text-xs text-muted">
            Precios finales en pesos argentinos, por mes.
          </p>
        </div>
      </section>

      {/* 6. RELEVADORES */}
      <section className="bg-brand-gradient py-16 text-white md:py-24">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <h2 className="font-display text-3xl font-extrabold leading-tight md:text-4xl">
              ¿Recorrés la ciudad? Cobrá por cada obra y avance aprobados.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/80 md:text-base">
              Con la app cargás obras y avances con GPS y fotos. El equipo revisa tu cuenta antes de habilitarla, y cada obra o avance aprobado suma a tu liquidación del mes.
            </p>

            <div className="mt-8 grid gap-5 sm:grid-cols-3">
              {[
                { icon: Camera, t: "Fotos y ubicación desde el celular" },
                { icon: WifiOff, t: "Funciona sin señal y sincroniza después" },
                { icon: Wallet, t: "Liquidación mensual a tu alias" },
              ].map(({ icon: Icon, t }) => (
                <div key={t} className="space-y-2">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-white/10 text-green">
                    <Icon size={18} />
                  </span>
                  <p className="text-xs font-medium leading-snug text-white/90">{t}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 border-t border-white/15 pt-5">
              <p className="flex items-center gap-2 text-sm font-bold text-white">
                <Smartphone size={16} className="text-green" /> La app llega muy pronto a Android y iPhone.
              </p>
              <p className="mt-1 text-xs text-white/70">
                El registro de relevadores se hace desde la app.
              </p>
            </div>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/15 bg-navy/40 shadow-float">
            <Image
              src="/images/relevador-app.jpg"
              alt="Relevador tomando foto de una obra con la app de ObraMap"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>
    </>
  );
}
