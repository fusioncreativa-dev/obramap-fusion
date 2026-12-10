"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, BadgeCheck, MapPin, MessageCircle, Building2, HardHat, Landmark, X, Star, Globe, Phone, ArrowRight } from "lucide-react";
import { DEPARTAMENTOS, DESARROLLADORAS, ORGANISMOS, PROFESIONALES, PROFESIONES } from "@/lib/data";
import { ButtonLink } from "@/components/ui";

type Tab = "profesionales" | "desarrolladores" | "organismos";
const TABS: { id: Tab; label: string; icon: typeof HardHat; count: number }[] = [
  { id: "profesionales", label: "Profesionales", icon: HardHat, count: PROFESIONALES.length },
  { id: "desarrolladores", label: "Desarrolladores", icon: Building2, count: DESARROLLADORAS.length },
  { id: "organismos", label: "Organismos", icon: Landmark, count: ORGANISMOS.length },
];

const selectCls =
  "h-11 w-full min-w-0 rounded-full border border-line bg-white pl-4 pr-9 text-sm font-medium text-navy outline-none focus-visible:border-blue appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%235b6b80%22 stroke-width=%223%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[right_0.9rem_center] bg-no-repeat";

const initials = (n: string) => n.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/**
 * Directorio: profesionales (Arquitectos, Ingenieros, MMO, Agrimensores, Escribanos),
 * empresas desarrolladoras y organismos en una sola página con pestañas.
 * Profesionales: solo perfiles verificados con plan Plus o Premium, con WhatsApp.
 * Organismos: figuran siempre, con cualquier plan.
 */
export function DirectorioExplorer() {
  const [tab, setTab] = useState<Tab>("profesionales");
  const [q, setQ] = useState("");
  const [profesion, setProfesion] = useState("");
  const [zona, setZona] = useState("");

  const match = (...f: string[]) => !q || norm(f.join(" ")).includes(norm(q));
  const pros = useMemo(() => PROFESIONALES.filter((p) => match(p.nombre, p.titulo, p.detalle) && (!profesion || p.profesion === profesion) && (!zona || p.zona === zona)), [q, profesion, zona]); // eslint-disable-line react-hooks/exhaustive-deps
  const devs = useMemo(() => DESARROLLADORAS.filter((d) => match(d.nombre, d.detalle) && (!zona || d.zona === zona)), [q, zona]); // eslint-disable-line react-hooks/exhaustive-deps
  const orgs = useMemo(() => ORGANISMOS.filter((o) => match(o.nombre, o.tipo, o.detalle) && (!zona || o.zona === zona)), [q, zona]); // eslint-disable-line react-hooks/exhaustive-deps
  const total = tab === "profesionales" ? pros.length : tab === "desarrolladores" ? devs.length : orgs.length;
  const hasFilters = q || profesion || zona;
  const clear = () => { setQ(""); setProfesion(""); setZona(""); };

  return (
    <div data-tab={tab}>
      <section className="bg-brand-gradient text-white">
        <div className="container-page py-10 md:py-14">
          <h1 className="text-3xl font-extrabold md:text-4xl">Directorio</h1>
          <p className="mt-2 max-w-2xl text-white/80">Profesionales verificados, empresas desarrolladoras y organismos vinculados a la construcción en Mendoza.</p>

          <div role="tablist" aria-label="Categorías" className="mt-7 flex gap-2 overflow-x-auto pb-1">
            {TABS.map(({ id, label, icon: Icon, count }) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => { setTab(id); setProfesion(""); }}
                className={`flex h-11 shrink-0 items-center gap-2 rounded-full px-5 font-semibold transition ${tab === id ? "bg-white text-navy" : "bg-white/10 text-white hover:bg-white/20"}`}>
                <Icon size={18} className={tab === id ? "text-green" : ""} /> {label}
                <span className={`rounded-full px-2 text-xs ${tab === id ? "bg-green-50 text-green-600" : "bg-white/15"}`}>{count}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="border-b border-line bg-white">
        <form onSubmit={(e) => e.preventDefault()} className="container-page grid grid-cols-2 gap-2 py-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <label className="relative col-span-2 lg:col-span-1">
            <span className="sr-only">Buscar</span>
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)}
              placeholder={tab === "profesionales" ? "Nombre o especialidad" : tab === "desarrolladores" ? "Nombre de la empresa" : "Nombre del organismo"}
              className="h-11 w-full rounded-full border border-line bg-surface pl-11 pr-4 text-base outline-none focus-visible:border-blue" />
          </label>
          {tab === "profesionales" ? (
            <select aria-label="Profesión" value={profesion} onChange={(e) => setProfesion(e.target.value)} className={selectCls}>
              <option value="">Todas las profesiones</option>
              {PROFESIONES.map((p) => <option key={p}>{p}</option>)}
            </select>
          ) : null}
          <select aria-label="Zona" value={zona} onChange={(e) => setZona(e.target.value)} className={`${selectCls} ${tab !== "profesionales" ? "col-span-2" : ""}`}>
            <option value="">Todas las zonas</option>
            {DEPARTAMENTOS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </form>
      </div>

      <section className="bg-surface py-8">
        <div className="container-page">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted"><strong className="text-navy">{total}</strong> {tab === "profesionales" ? "profesionales verificados" : tab === "desarrolladores" ? "empresas desarrolladoras" : "organismos"}</p>
            {hasFilters && <button onClick={clear} className="flex items-center gap-1 text-sm font-semibold text-blue hover:underline"><X size={14} /> Limpiar filtros</button>}
          </div>

          {tab === "profesionales" && (
            <>
              <div className="mb-5 flex flex-wrap gap-2">
                <Chip active={!profesion} onClick={() => setProfesion("")}>Todas</Chip>
                {PROFESIONES.map((p) => <Chip key={p} active={profesion === p} onClick={() => setProfesion(p)}>{p}</Chip>)}
              </div>
              <Grid empty={!pros.length} onClear={clear}>
                {pros.map((p) => (
                  <Card key={p.id} initials={initials(p.nombre)} title={p.nombre} subtitle={`${p.titulo} · ${p.matricula}`} zona={p.zona} detalle={p.detalle} verified
                    actions={<>
                      <a href="#" className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-green text-sm font-semibold text-white hover:bg-green-600"><MessageCircle size={16} /> WhatsApp</a>
                      <Link href={`/directorio/${p.id}`} className="flex h-10 items-center rounded-full border border-line px-4 text-sm font-semibold text-navy hover:bg-surface">Ver perfil</Link>
                    </>} />
                ))}
              </Grid>
            </>
          )}

          {tab === "desarrolladores" && (
            <Grid empty={!devs.length} onClear={clear}>
              {devs.map((d) => (
                <Card key={d.id} initials={initials(d.nombre)} square title={d.nombre} subtitle={`${d.obras} obras publicadas`} zona={d.zona} detalle={d.detalle} verified
                  badge={d.destacada ? <span className="inline-flex items-center gap-1 rounded-full bg-amber px-2 py-0.5 text-[11px] font-bold text-navy"><Star size={10} fill="currentColor" /> Patrocinado</span> : undefined}
                  actions={<>
                    <Link href={`/directorio/${d.id}`} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-navy text-sm font-semibold text-white hover:bg-navy-700">Ver perfil y obras</Link>
                    <a href="#" aria-label="WhatsApp comercial" className="flex size-10 items-center justify-center rounded-full border border-line text-green hover:bg-surface"><MessageCircle size={18} /></a>
                  </>} />
              ))}
            </Grid>
          )}

          {tab === "organismos" && (
            <Grid empty={!orgs.length} onClear={clear}>
              {orgs.map((o) => (
                <Card key={o.id} initials={initials(o.nombre)} square tone="blue" title={o.nombre} subtitle={o.tipo} zona={o.zona} detalle={o.detalle}
                  actions={<>
                    <a href="#" className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full border border-line text-sm font-semibold text-navy hover:bg-surface"><Globe size={16} /> Sitio web</a>
                    <a href="#" className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full border border-line text-sm font-semibold text-navy hover:bg-surface"><Phone size={16} /> Teléfono</a>
                  </>} />
              ))}
            </Grid>
          )}
          <p className="mt-6 text-xs text-muted">Nombres y datos de muestra para el diseño.</p>
        </div>
      </section>

      {/* Sumarse */}
      <section className="container-page py-14">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: HardHat, t: "¿Sos profesional?", d: "Publicá tu perfil verificado con contacto por WhatsApp. Disponible en Plus y Premium.", cta: "Registrarme", href: "/registro?tipo=profesional" },
            { icon: Building2, t: "¿Sos desarrollador?", d: "Reclamá tus obras, cargá unidades y precios, y pedí un destacado. Plan Premium.", cta: "Registrar empresa", href: "/registro?tipo=empresa" },
            { icon: Landmark, t: "¿Representás a un organismo?", d: "Los organismos figuran siempre en el directorio, con cualquier plan.", cta: "Registrar organismo", href: "/registro?tipo=organismo" },
          ].map(({ icon: Icon, t, d, cta, href }) => (
            <div key={t} className="flex flex-col rounded-card border border-line bg-white p-6 shadow-card">
              <span className="flex size-11 items-center justify-center rounded-xl bg-green-50 text-green"><Icon size={22} /></span>
              <p className="mt-4 font-display text-lg font-semibold text-navy">{t}</p>
              <p className="mt-1 flex-1 text-sm text-muted">{d}</p>
              <ButtonLink href={href} variant="outline" size="sm" className="mt-5 self-start">{cta} <ArrowRight size={14} /></ButtonLink>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Grid({ empty, onClear, children }: { empty: boolean; onClear: () => void; children: React.ReactNode }) {
  if (empty)
    return (
      <div className="rounded-card border border-dashed border-line bg-white p-10 text-center">
        <p className="font-semibold text-navy">No encontramos resultados</p>
        <p className="mt-1 text-sm text-muted">Probá con otra zona o quitá algún filtro.</p>
        <button onClick={onClear} className="mt-4 text-sm font-semibold text-green hover:underline">Limpiar filtros</button>
      </div>
    );
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{children}</div>;
}

function Card({ initials, title, subtitle, zona, detalle, verified, square, tone = "navy", badge, actions }: {
  initials: string; title: string; subtitle: string; zona: string; detalle: string; verified?: boolean; square?: boolean; tone?: "navy" | "blue"; badge?: React.ReactNode; actions: React.ReactNode;
}) {
  return (
    <article className="flex flex-col rounded-card border border-line bg-white p-5 shadow-card">
      <div className="flex items-start gap-3">
        <span className={`flex size-14 shrink-0 items-center justify-center font-display text-lg font-bold text-white ${square ? "rounded-xl" : "rounded-full"} ${tone === "blue" ? "bg-blue" : "bg-navy"}`}>{initials}</span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="font-display font-semibold leading-tight text-navy">{title}</h2>
            {verified && <BadgeCheck size={18} className="shrink-0 text-blue" aria-label="Verificado" />}
          </div>
          <p className="text-sm text-muted">{subtitle}</p>
          {badge && <div className="mt-1">{badge}</div>}
        </div>
      </div>
      <p className="mt-3 flex items-center gap-1 text-sm text-ink/80"><MapPin size={14} className="text-green" /> {zona}</p>
      <p className="mt-1 flex-1 text-sm text-muted">{detalle}</p>
      <div className="mt-4 flex gap-2">{actions}</div>
    </article>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={active}
      className={`h-9 shrink-0 rounded-full px-4 text-sm font-semibold transition ${active ? "bg-green text-white" : "border border-line bg-white text-navy hover:border-green"}`}>
      {children}
    </button>
  );
}
