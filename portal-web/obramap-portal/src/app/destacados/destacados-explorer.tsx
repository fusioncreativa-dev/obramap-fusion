"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Star, MapPin, MessageCircle, Building, CalendarClock, BadgeDollarSign, X, Megaphone, CheckCircle2, Info } from "lucide-react";
import { DEPARTAMENTOS, DESTACADOS, ETAPAS, TIPOS_OBRA } from "@/lib/data";
import { ObraArt } from "@/components/obra-art";
import { EtapaBadge } from "@/components/obra-card";
import { ButtonLink } from "@/components/ui";
import { Field, Select } from "@/components/form/fields";

const selectCls =
  "h-11 w-full min-w-0 rounded-full border border-line bg-white pl-4 pr-9 text-sm font-medium text-navy outline-none focus-visible:border-blue appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%235b6b80%22 stroke-width=%223%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[right_0.9rem_center] bg-no-repeat";

/**
 * Desarrollos destacados (documento guía, módulo 10): espacios pagos con tarjeta, imagen y acceso
 * a la ficha, siempre identificados como "Patrocinado". "Solicitar destacado" es para cuentas Premium;
 * la campaña en Meta Ads se pide aparte.
 */
export function DestacadosExplorer() {
  const [zona, setZona] = useState("");
  const [tipo, setTipo] = useState("");
  const [etapa, setEtapa] = useState("");
  const [modal, setModal] = useState(false);

  const lista = useMemo(() => DESTACADOS.filter((d) => (!zona || d.departamento === zona) && (!tipo || d.tipo === tipo) && (!etapa || d.etapa === etapa)), [zona, tipo, etapa]);
  const clear = () => { setZona(""); setTipo(""); setEtapa(""); };

  return (
    <>
      <section className="bg-navy text-white">
        <div className="container-page py-10 md:py-14">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber px-3 py-1 text-xs font-bold text-navy"><Star size={12} fill="currentColor" /> Patrocinado</span>
          <h1 className="mt-4 text-3xl font-extrabold md:text-4xl">Desarrollos destacados</h1>
          <p className="mt-2 max-w-2xl text-white/80">Proyectos que sus desarrolladores eligieron promocionar en ObraMap. Toda la información comercial la carga cada empresa.</p>
        </div>
      </section>

      <div className="border-b border-line bg-white">
        <div className="container-page grid grid-cols-2 gap-2 py-4 md:grid-cols-[repeat(3,minmax(0,1fr))_auto]">
          <select aria-label="Zona" value={zona} onChange={(e) => setZona(e.target.value)} className={`${selectCls} col-span-2 md:col-span-1`}>
            <option value="">Todas las zonas</option>{DEPARTAMENTOS.map((d) => <option key={d}>{d}</option>)}
          </select>
          <select aria-label="Tipo de obra" value={tipo} onChange={(e) => setTipo(e.target.value)} className={selectCls}>
            <option value="">Tipo de obra</option>{TIPOS_OBRA.map((d) => <option key={d}>{d}</option>)}
          </select>
          <select aria-label="Etapa" value={etapa} onChange={(e) => setEtapa(e.target.value)} className={selectCls}>
            <option value="">Etapa</option>{ETAPAS.map((d) => <option key={d}>{d}</option>)}
          </select>
          {(zona || tipo || etapa) && <button onClick={clear} className="col-span-2 flex items-center justify-center gap-1 text-sm font-semibold text-blue hover:underline md:col-span-1"><X size={14} /> Limpiar</button>}
        </div>
      </div>

      <section className="bg-surface py-8">
        <div className="container-page">
          <p className="mb-5 text-sm text-muted"><strong className="text-navy">{lista.length}</strong> desarrollos destacados</p>
          {lista.length ? (
            <div className="grid gap-6 lg:grid-cols-2">
              {lista.map((d) => (
                <article key={d.id} className="flex flex-col overflow-hidden rounded-card border border-line bg-white shadow-card sm:flex-row">
                  <div className="relative aspect-[16/10] sm:aspect-auto sm:w-[46%] sm:shrink-0">
                    <ObraArt src={d.imagen} variant={d.foto} tone="dusk" className="absolute inset-0 size-full" />
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber px-2.5 py-1 text-xs font-bold text-navy shadow"><Star size={12} fill="currentColor" /> Patrocinado</span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue">{d.tipo}</span>
                      <EtapaBadge etapa={d.etapa} />
                    </div>
                    <h2 className="mt-3 text-xl font-bold text-navy">{d.nombre}</h2>
                    <p className="text-sm text-muted">{d.empresa}</p>
                    <p className="mt-1 flex items-center gap-1 text-sm text-ink/80"><MapPin size={14} className="text-green" /> {d.zona}</p>
                    <ul className="mt-3 space-y-1.5 text-sm text-ink/85">
                      <li className="flex gap-2"><Building size={16} className="mt-0.5 shrink-0 text-blue" /> {d.unidades}</li>
                      {d.precio && <li className="flex gap-2"><BadgeDollarSign size={16} className="mt-0.5 shrink-0 text-blue" /> Desde <strong className="whitespace-nowrap text-navy">{d.precio}</strong></li>}
                      <li className="flex gap-2"><CalendarClock size={16} className="mt-0.5 shrink-0 text-blue" /> Entrega estimada: {d.entrega}</li>
                    </ul>
                    <p className="mt-3 flex-1 text-sm text-muted">{d.detalle}</p>
                    <div className="mt-4 flex gap-2">
                      <Link href={`/obras/${d.obraId}`} className="flex h-11 flex-1 items-center justify-center rounded-full bg-navy text-sm font-semibold text-white hover:bg-navy-700">Ver ficha</Link>
                      <a href="#" className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-green text-sm font-semibold text-white hover:bg-green-600"><MessageCircle size={16} /> Consultar</a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-card border border-dashed border-line bg-white p-10 text-center">
              <p className="font-semibold text-navy">No hay destacados con esos filtros</p>
              <button onClick={clear} className="mt-3 text-sm font-semibold text-green hover:underline">Limpiar filtros</button>
            </div>
          )}
          <p className="mt-6 text-xs text-muted">Nombres, precios y datos de muestra para el diseño.</p>
        </div>
      </section>

      {/* Destacar mi desarrollo */}
      <section className="container-page py-14">
        <div className="grid items-center gap-8 rounded-[1.5rem] bg-green-50 p-6 md:grid-cols-[1.4fr_1fr] md:p-10">
          <div>
            <h2 className="text-2xl font-bold text-navy md:text-3xl">¿Querés destacar tu desarrollo?</h2>
            <p className="mt-3 max-w-xl text-muted">Con el plan Premium tenés 1 desarrollo destacado activo: aparece en esta página y en el inicio, con tu información comercial y contacto directo.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => setModal(true)} className="flex h-11 items-center gap-2 rounded-full bg-green px-6 font-semibold text-white hover:bg-green-600"><Star size={16} /> Solicitar destacado</button>
              <ButtonLink href="/meta-ads" variant="outline"><Megaphone size={16} /> Campaña en Meta Ads</ButtonLink>
            </div>
            <p className="mt-3 text-xs text-muted">Solicitar destacado: plan Premium. Meta Ads: planes Plus y Premium, con cotización aparte.</p>
          </div>
          <ul className="space-y-3 text-sm">
            {["Tarjeta con foto, unidades, precio y entrega", "Siempre identificado como Patrocinado", "El equipo de ObraMap lo activa después de revisarlo"].map((t) => (
              <li key={t} className="flex gap-2 rounded-xl bg-white p-3 shadow-card"><CheckCircle2 size={18} className="shrink-0 text-green" /> {t}</li>
            ))}
          </ul>
        </div>
      </section>

      {modal && <SolicitudModal onClose={() => setModal(false)} />}
    </>
  );
}

/** Formulario "Solicitar destacado": envía la solicitud al administrador, que activa el destacado. */
export function SolicitudModal({ onClose }: { onClose: () => void }) {
  const [obra, setObra] = useState("");
  const [nota, setNota] = useState("");
  const [err, setErr] = useState("");
  const [sent, setSent] = useState(false);
  const send = () => { if (!obra) return setErr("Elegí cuál de tus desarrollos querés destacar."); setErr(""); setSent(true); };
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="sol-t" className="fixed inset-0 z-50 flex items-end justify-center bg-navy/50 p-0 sm:items-center sm:p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-lg rounded-t-[1.5rem] bg-white p-6 shadow-float sm:rounded-[1.5rem]">
        <div className="flex items-start justify-between gap-4">
          <h2 id="sol-t" className="text-xl font-bold text-navy">{sent ? "Solicitud enviada" : "Solicitar destacado"}</h2>
          <button onClick={onClose} aria-label="Cerrar" className="text-muted hover:text-navy"><X /></button>
        </div>
        {sent ? (
          <>
            <p className="mt-3 text-muted">El equipo de ObraMap revisa la información y activa el destacado. Te avisamos por email.</p>
            <button onClick={onClose} className="mt-6 h-12 w-full rounded-full bg-green font-semibold text-white hover:bg-green-600">Listo</button>
          </>
        ) : (
          <>
            <p className="mt-2 flex gap-2 rounded-xl bg-blue-50 p-3 text-sm text-blue"><Info size={18} className="mt-0.5 shrink-0" /> Disponible para cuentas Premium con al menos una obra reclamada y aprobada.</p>
            <div className="mt-4 space-y-4">
              <Field label="Desarrollo a destacar" error={err}>
                <Select value={obra} onChange={(e) => setObra(e.target.value)} invalid={!!err}>
                  <option value="">Elegí uno de tus desarrollos</option>
                  <option>Terrazas de Chacras · Viamonte 4520</option>
                  <option>Torre San Martín · Av. San Martín 1320</option>
                </Select>
              </Field>
              <Field label="Comentarios (opcional)">
                <textarea value={nota} onChange={(e) => setNota(e.target.value)} rows={3} className="w-full rounded-xl border border-line px-4 py-3 text-base outline-none focus:border-blue focus:ring-4 focus:ring-blue/10" placeholder="Por ejemplo: desde qué fecha querés que aparezca." />
              </Field>
            </div>
            <div className="mt-6 flex gap-3">
              <button onClick={onClose} className="h-12 flex-1 rounded-full font-semibold text-navy hover:bg-surface">Cancelar</button>
              <button onClick={send} className="h-12 flex-1 rounded-full bg-green font-semibold text-white hover:bg-green-600">Enviar solicitud</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
