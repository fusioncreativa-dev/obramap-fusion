"use client";

import Link from "next/link";
import { useState } from "react";
import { Megaphone, ClipboardList, Palette, Settings2, BarChart3, CheckCircle2, Info, Lock } from "lucide-react";
import { PlanView } from "@/app/(portal)/obras/[id]/plan-view";
import { ButtonLink } from "@/components/ui";
import { Check, Field, Input, Select, Textarea } from "@/components/form/fields";

/**
 * Solicitud de campañas en Meta Ads (documento guía, módulo 12).
 * Cualquier cuenta con plan Plus o Premium. La plataforma solo recibe la solicitud;
 * la campaña, los honorarios y el presupuesto de pauta se acuerdan por fuera.
 */
const OBJETIVOS = ["Generar consultas", "Agendar visitas", "Lanzamiento", "Reconocimiento"];
const DURACIONES = ["7 días", "15 días", "30 días"];
const RUBROS = ["Empresa desarrolladora", "Profesional", "Organismo"];
const EJEMPLO = "Contanos si necesitás que también editemos los videos, a qué zona querés apuntar la publicidad o cualquier otra información que sea importante";

const PASOS = [
  { icon: ClipboardList, t: "Revisión y brief comercial", d: "Analizamos tu desarrollo o servicio y definimos el mensaje." },
  { icon: Palette, t: "Diseño de anuncios", d: "Preparamos las piezas y te las mandamos para aprobar." },
  { icon: Settings2, t: "Configuración de campañas", d: "Respetando las restricciones de Meta para anuncios de vivienda." },
  { icon: BarChart3, t: "Reporte de resultados", d: "Te enviamos las consultas y los resultados de la campaña." },
];

const vacio = { rubro: "", promo: "", objetivo: "", presupuesto: "", duracion: "", videos: false, imagenes: false, comentarios: "" };

export function MetaAdsForm() {
  return (
    <PlanView label="Ver la solicitud como:" initial="plus">
      <section className="bg-brand-gradient text-white">
        <div className="container-page py-10 md:py-14">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold"><Megaphone size={14} className="text-green" /> Plus y Premium</span>
          <h1 className="mt-4 text-3xl font-extrabold md:text-4xl">Campañas en Meta Ads</h1>
          <p className="mt-2 max-w-2xl text-white/80">Promocioná tu desarrollo o tu servicio en Facebook e Instagram. Completá la solicitud y te contactamos con la cotización.</p>
        </div>
      </section>

      <section className="container-page grid gap-8 py-10 lg:grid-cols-[1fr_22rem]">
        <div>
          <div className="plan-full"><Formulario /></div>
          <div className="plan-lock">
            <div className="flex flex-col items-center gap-3 rounded-card border border-line bg-white p-10 text-center shadow-card">
              <span className="flex size-12 items-center justify-center rounded-full bg-navy text-white"><Lock size={20} /></span>
              <h2 className="text-xl font-bold text-navy">Disponible en los planes Plus y Premium</h2>
              <p className="max-w-md text-muted">Cualquier cuenta con plan Plus o Premium puede pedir una campaña: desarrolladores, profesionales u organismos.</p>
              <ButtonLink href="/planes">Ver planes</ButtonLink>
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-card border border-line bg-white p-6 shadow-card">
            <h2 className="font-bold text-navy">Cómo trabajamos</h2>
            <ol className="mt-4 space-y-4">
              {PASOS.map((p, i) => (
                <li key={p.t} className="flex gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green"><p.icon size={18} /></span>
                  <div><p className="text-sm font-semibold text-navy">{i + 1}. {p.t}</p><p className="text-sm text-muted">{p.d}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <p className="flex gap-2 rounded-xl bg-amber-50 p-4 text-sm text-[#8a6400]">
            <Info size={18} className="mt-0.5 shrink-0" /> Los honorarios de gestión y el presupuesto de pauta se cotizan aparte; no están incluidos en tu plan.
          </p>
        </aside>
      </section>
    </PlanView>
  );
}

function Formulario() {
  const [f, setF] = useState(vacio);
  const [err, setErr] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof vacio) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const n: Record<string, string> = {};
    if (!f.rubro) n.rubro = "Elegí tu rubro.";
    if (!f.promo.trim()) n.promo = "Contanos qué querés promocionar.";
    if (!f.objetivo) n.objetivo = "Elegí un objetivo.";
    if (!(Number(f.presupuesto) > 0)) n.presupuesto = "Ingresá un monto en USD.";
    if (!f.duracion) n.duracion = "Elegí la duración.";
    setErr(n);
    if (!Object.keys(n).length) setSent(true);
  };

  if (sent)
    return (
      <div className="rounded-card border border-line bg-white p-8 text-center shadow-card">
        <CheckCircle2 size={48} className="mx-auto text-green" />
        <h2 className="mt-4 text-2xl font-bold text-navy">Recibimos tu solicitud</h2>
        <p className="mx-auto mt-2 max-w-md text-muted">El equipo de ObraMap revisa la información y te contacta por email o WhatsApp con la cotización de la campaña.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={() => { setF(vacio); setSent(false); }} className="h-12 rounded-full px-6 font-semibold text-navy hover:bg-surface">Hacer otra solicitud</button>
          <Link href="/mi-cuenta" className="flex h-12 items-center rounded-full bg-green px-6 font-semibold text-white hover:bg-green-600">Ir a Mi cuenta</Link>
        </div>
      </div>
    );

  return (
    <form onSubmit={enviar} noValidate className="rounded-card border border-line bg-white p-6 shadow-card md:p-8">
      <h2 className="text-xl font-bold text-navy">Solicitud de campaña</h2>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <Field label="Rubro" error={err.rubro}>
          <Select value={f.rubro} onChange={set("rubro")} invalid={!!err.rubro}>
            <option value="">Elegí una opción</option>
            {RUBROS.map((r) => <option key={r}>{r}</option>)}
          </Select>
        </Field>
        <Field label="Desarrollo o servicio a promocionar" error={err.promo}>
          <Input value={f.promo} onChange={set("promo")} invalid={!!err.promo} placeholder="Ej.: Terrazas de Chacras" />
        </Field>
        <Field label="Objetivo" error={err.objetivo}>
          <Select value={f.objetivo} onChange={set("objetivo")} invalid={!!err.objetivo}>
            <option value="">Elegí un objetivo</option>
            {OBJETIVOS.map((o) => <option key={o}>{o}</option>)}
          </Select>
        </Field>
        <Field label="Duración" error={err.duracion}>
          <Select value={f.duracion} onChange={set("duracion")} invalid={!!err.duracion}>
            <option value="">Elegí la duración</option>
            {DURACIONES.map((d) => <option key={d}>{d}</option>)}
          </Select>
        </Field>
        <Field label="Presupuesto de pauta (USD)" error={err.presupuesto} hint="Lo que querés invertir en anuncios. No incluye los honorarios de gestión.">
          <Input type="number" min={1} inputMode="numeric" value={f.presupuesto} onChange={set("presupuesto")} invalid={!!err.presupuesto} placeholder="Ej.: 500" />
        </Field>
        <fieldset>
          <legend className="mb-1.5 block text-sm font-semibold text-navy">Material disponible</legend>
          <div className="flex h-12 flex-wrap items-center gap-x-6 gap-y-2">
            <Check checked={f.videos} onChange={(v) => setF({ ...f, videos: v })}>Ya tengo los videos</Check>
            <Check checked={f.imagenes} onChange={(v) => setF({ ...f, imagenes: v })}>Ya tengo las imágenes</Check>
          </div>
        </fieldset>
        <Field label="Comentarios" className="md:col-span-2">
          <Textarea rows={6} value={f.comentarios} onChange={set("comentarios")} placeholder={EJEMPLO} />
        </Field>
      </div>
      <div className="mt-6 flex flex-col-reverse items-stretch gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">Te contactamos a los datos de tu cuenta.</p>
        <button type="submit" className="h-12 rounded-full bg-green px-8 font-semibold text-white hover:bg-green-600">Enviar solicitud</button>
      </div>
    </form>
  );
}
