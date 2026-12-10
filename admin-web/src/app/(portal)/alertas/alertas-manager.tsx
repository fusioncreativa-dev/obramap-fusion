"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BellRing, Mail, Pencil, Trash2, Plus, Lock, Check, MapPin, CalendarClock } from "lucide-react";
import { DEPARTAMENTOS, ETAPAS, OBRAS, TIPOS_OBRA, type Obra } from "@/lib/data";
import { PlanView } from "@/app/(portal)/obras/[id]/plan-view";
import { EtapaBadge } from "@/components/obra-card";
import { ButtonLink } from "@/components/ui";
import { Field, Input, Select } from "@/components/form/fields";

/**
 * Alertas inteligentes por zona (documento guía, módulo 7). Plus y Premium.
 * Cada alerta: nombre, departamento, tipo de obra y etapa. Aviso por email al terminar
 * cada revisión del equipo, con las obras aprobadas que coinciden. Sin tope de alertas.
 * Básico con cuenta: resumen mensual por email, sin filtros.
 */
type Alerta = { id: string; nombre: string; departamento: string; tipo: string; etapa: string; activa: boolean };

const INICIALES: Alerta[] = [
  { id: "a1", nombre: "Edificios en Godoy Cruz", departamento: "Godoy Cruz", tipo: "Edificio", etapa: "", activa: true },
  { id: "a2", nombre: "Todo Luján de Cuyo", departamento: "Luján de Cuyo", tipo: "", etapa: "", activa: true },
  { id: "a3", nombre: "Locales en Guaymallén", departamento: "Guaymallén", tipo: "Local comercial", etapa: "", activa: false },
];

const coincide = (a: Pick<Alerta, "departamento" | "tipo" | "etapa">, o: Obra) =>
  (!a.departamento || o.departamento === a.departamento) && (!a.tipo || o.tipo === a.tipo) && (!a.etapa || o.etapa === a.etapa);

const vacio = { nombre: "", departamento: "", tipo: "", etapa: "" };

export function AlertasManager() {
  return (
    <PlanView label="Ver alertas como:" initial="plus">
      <section className="bg-brand-gradient text-white">
        <div className="container-page py-10 md:py-14">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold"><BellRing size={14} className="text-green" /> Plus y Premium</span>
          <h1 className="mt-4 text-3xl font-extrabold md:text-4xl">Alertas por zona</h1>
          <p className="mt-2 max-w-2xl text-white/80">Elegí departamento, tipo de obra y etapa. Cuando el equipo aprueba obras que coinciden, te avisamos por email.</p>
        </div>
      </section>
      <div className="plan-full"><Gestor /></div>
      <div className="plan-lock"><Bloqueo /></div>
    </PlanView>
  );
}

export function Gestor() {
  const [alertas, setAlertas] = useState<Alerta[]>(INICIALES);
  const [form, setForm] = useState(vacio);
  const [editId, setEditId] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [borrar, setBorrar] = useState<string | null>(null);
  const [ok, setOk] = useState("");
  const [abierta, setAbierta] = useState<string | null>("a1");

  const preview = useMemo(() => OBRAS.filter((o) => coincide(form, o)).length, [form]);
  const set = (k: keyof typeof vacio) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });
  const flash = (t: string) => { setOk(t); setTimeout(() => setOk(""), 2500); };

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre.trim()) return setErr("Poné un nombre para reconocer la alerta.");
    setErr("");
    if (editId) { setAlertas(alertas.map((a) => (a.id === editId ? { ...a, ...form } : a))); flash("Alerta actualizada"); }
    else { const id = `a${Date.now()}`; setAlertas([{ id, ...form, activa: true }, ...alertas]); setAbierta(id); flash("Alerta creada"); }
    setForm(vacio); setEditId(null);
  };
  const editar = (a: Alerta) => { setEditId(a.id); setForm({ nombre: a.nombre, departamento: a.departamento, tipo: a.tipo, etapa: a.etapa }); setErr(""); window.scrollTo({ top: 200, behavior: "smooth" }); };

  return (
    <section className="bg-surface py-8 md:py-12">
      <div className="container-page grid gap-6 lg:grid-cols-[24rem_1fr]">
        {/* Crear / editar */}
        <form onSubmit={guardar} noValidate className="self-start rounded-card border border-line bg-white p-5 shadow-card lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-navy">{editId ? "Editar alerta" : "Nueva alerta"}</h2>
          <div className="mt-4 space-y-4">
            <Field label="Nombre" error={err}><Input value={form.nombre} onChange={set("nombre")} invalid={!!err} placeholder="Ej.: Edificios en Capital" /></Field>
            <Field label="Departamento">
              <Select value={form.departamento} onChange={set("departamento")}>
                <option value="">Todos los departamentos</option>{DEPARTAMENTOS.map((d) => <option key={d}>{d}</option>)}
              </Select>
            </Field>
            <Field label="Tipo de obra">
              <Select value={form.tipo} onChange={set("tipo")}>
                <option value="">Todos los tipos</option>{TIPOS_OBRA.map((d) => <option key={d}>{d}</option>)}
              </Select>
            </Field>
            <Field label="Etapa">
              <Select value={form.etapa} onChange={set("etapa")}>
                <option value="">Todas las etapas</option>{ETAPAS.map((d) => <option key={d}>{d}</option>)}
              </Select>
            </Field>
          </div>
          <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue">Hoy coinciden <strong>{preview}</strong> obras publicadas con estos filtros.</p>
          <p className="mt-3 flex gap-2 text-xs text-muted"><Mail size={14} className="mt-0.5 shrink-0" /> Te avisamos por email al terminar cada revisión del equipo, solo si hay obras nuevas que coinciden.</p>
          <div className="mt-5 flex gap-2">
            {editId && <button type="button" onClick={() => { setEditId(null); setForm(vacio); setErr(""); }} className="h-11 flex-1 rounded-full font-semibold text-navy hover:bg-surface">Cancelar</button>}
            <button className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-green font-semibold text-white hover:bg-green-600">{editId ? <><Check size={18} /> Guardar cambios</> : <><Plus size={18} /> Crear alerta</>}</button>
          </div>
        </form>

        {/* Mis alertas */}
        <div>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-navy">Mis alertas <span className="text-base font-medium text-muted">({alertas.length})</span></h2>
            {ok && <span role="status" className="flex items-center gap-1 rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-green-600"><Check size={14} /> {ok}</span>}
          </div>
          {alertas.length === 0 ? (
            <div className="rounded-card border border-dashed border-line bg-white p-10 text-center">
              <BellRing className="mx-auto text-muted" />
              <p className="mt-2 font-semibold text-navy">Todavía no tenés alertas</p>
              <p className="mt-1 text-sm text-muted">Creá la primera con el formulario.</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {alertas.map((a) => {
                const res = OBRAS.filter((o) => coincide(a, o));
                const filtros = [a.departamento || "Todos los departamentos", a.tipo || "Todos los tipos", a.etapa || "Todas las etapas"];
                return (
                  <li key={a.id} className={`rounded-card border bg-white shadow-card ${editId === a.id ? "border-green ring-2 ring-green/30" : "border-line"}`}>
                    <div className="flex flex-wrap items-start gap-3 p-4">
                      <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${a.activa ? "bg-green-50 text-green" : "bg-surface text-muted"}`}><BellRing size={20} /></span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display font-semibold text-navy">{a.nombre}</h3>
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${a.activa ? "bg-green-50 text-green-600" : "bg-surface text-muted"}`}>{a.activa ? "Activa" : "Pausada"}</span>
                        </div>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {filtros.map((f) => <span key={f} className="rounded-full bg-surface px-2.5 py-0.5 text-xs text-muted">{f}</span>)}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button role="switch" aria-checked={a.activa} aria-label={a.activa ? "Pausar alerta" : "Activar alerta"} onClick={() => setAlertas(alertas.map((x) => (x.id === a.id ? { ...x, activa: !x.activa } : x)))}
                          className={`relative mr-1 h-6 w-11 rounded-full transition-colors ${a.activa ? "bg-green" : "bg-line"}`}>
                          <span className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform ${a.activa ? "translate-x-5" : ""}`} />
                        </button>
                        <button onClick={() => editar(a)} aria-label="Editar" className="flex size-9 items-center justify-center rounded-full text-navy hover:bg-surface"><Pencil size={16} /></button>
                        <button onClick={() => setBorrar(a.id)} aria-label="Borrar" className="flex size-9 items-center justify-center rounded-full text-danger hover:bg-danger/10"><Trash2 size={16} /></button>
                      </div>
                    </div>

                    {borrar === a.id && (
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-danger/5 px-4 py-3 text-sm">
                        <span className="font-medium text-ink">¿Borrar “{a.nombre}”? No se puede deshacer.</span>
                        <span className="flex gap-2">
                          <button onClick={() => setBorrar(null)} className="h-9 rounded-full px-4 font-semibold text-navy hover:bg-white">Cancelar</button>
                          <button onClick={() => { setAlertas(alertas.filter((x) => x.id !== a.id)); setBorrar(null); if (editId === a.id) { setEditId(null); setForm(vacio); } flash("Alerta borrada"); }} className="h-9 rounded-full bg-danger px-4 font-semibold text-white">Borrar</button>
                        </span>
                      </div>
                    )}

                    <div className="border-t border-line px-4 py-3">
                      <button onClick={() => setAbierta(abierta === a.id ? null : a.id)} className="flex w-full items-center justify-between text-sm font-semibold text-blue">
                        Últimas coincidencias ({res.length})
                        <span className="text-muted">{abierta === a.id ? "Ocultar" : "Ver"}</span>
                      </button>
                      {abierta === a.id && (
                        res.length ? (
                          <ul className="mt-3 divide-y divide-line">
                            {res.slice(0, 4).map((o) => (
                              <li key={o.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm">
                                <span className="min-w-0 flex-1">
                                  <span className="block font-semibold text-navy">{o.direccion}</span>
                                  <span className="flex items-center gap-1 text-xs text-muted"><MapPin size={12} /> {o.localidad} · {o.tipo} · <CalendarClock size={12} /> {o.actualizada}</span>
                                </span>
                                <EtapaBadge etapa={o.etapa} />
                                <Link href={`/obras/${o.id}`} className="font-semibold text-green hover:underline">Ver ficha</Link>
                              </li>
                            ))}
                          </ul>
                        ) : <p className="mt-2 text-sm text-muted">Todavía no hay obras publicadas que coincidan. Te avisamos cuando aparezcan.</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

function Bloqueo() {
  return (
    <section className="bg-surface py-10 md:py-14">
      <div className="container-page grid items-center gap-8 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-card">
          <div aria-hidden className="pointer-events-none select-none space-y-3 blur-[5px]">
            {INICIALES.map((a) => (
              <div key={a.id} className="rounded-card border border-line bg-white p-4 shadow-card">
                <p className="font-semibold text-navy">{a.nombre}</p>
                <p className="text-sm text-muted">{a.departamento} · {a.tipo || "Todos los tipos"}</p>
              </div>
            ))}
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/50 p-4 text-center">
            <span className="flex size-11 items-center justify-center rounded-full bg-navy text-white"><Lock size={20} /></span>
            <p className="font-semibold text-navy">Disponible en los planes Plus y Premium</p>
            <ButtonLink href="/planes" size="sm">Ver planes</ButtonLink>
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-navy">Enterate primero de las obras nuevas de tu zona</h2>
          <ul className="mt-4 space-y-2.5 text-ink/85">
            {["Alertas sin límite por departamento, tipo de obra y etapa", "Aviso por email con cada revisión del equipo", "Acceso directo a la ficha completa de cada obra"].map((t) => (
              <li key={t} className="flex gap-2"><Check size={18} className="mt-0.5 shrink-0 text-green" /> {t}</li>
            ))}
          </ul>
          <div className="mt-6 rounded-xl border border-line bg-white p-4 text-sm">
            <p className="font-semibold text-navy">¿Tenés cuenta Básico?</p>
            <p className="mt-1 text-muted">Ya recibís por email un resumen mensual con todas las obras nuevas publicadas, sin filtros.</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/planes">Ver planes Plus y Premium</ButtonLink>
            <ButtonLink href="/registro" variant="outline">Crear cuenta gratis</ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
