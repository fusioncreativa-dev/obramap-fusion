"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, Ban, Check, CircleCheck, CircleDashed, Mail, MessageSquarePlus, Phone, Play, Receipt, Flag } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { Modal, Tabs, useToast, inputClass, labelClass } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import { useRol } from "@admin/components/role";
import { ESTADOS_ADS, SOLICITUDES_ADS, pesos, type EstadoAds, type SolicitudAds } from "@admin/lib/data";

const hoy = "04/12/2026";
const TONO: Record<EstadoAds, "amber" | "blue" | "green" | "navy" | "gray"> = { nueva: "amber", cotizada: "blue", curso: "green", terminada: "navy", descartada: "gray" };
const ETIQUETA: Record<EstadoAds, string> = { nueva: "Nueva", cotizada: "Cotizada", curso: "En curso", terminada: "Terminada", descartada: "Descartada" };
const PASOS: EstadoAds[] = ["nueva", "cotizada", "curso", "terminada"];

export function MetaAdsManager() {
  const [lista, setLista] = useState(SOLICITUDES_ADS);
  const [tab, setTab] = useState<EstadoAds>("nueva");
  const [selId, setSelId] = useState("");
  const [movil, setMovil] = useState(false);
  const [modal, setModal] = useState<null | "cotizar" | "iniciar" | "descartar">(null);
  const toast = useToast();
  const { rol } = useRol();
  const yo = rol === "super" ? "Marcos (super)" : "Lucía (admin)";

  const visibles = useMemo(() => lista.filter((s) => s.estado === tab), [lista, tab]);
  const sel = visibles.find((s) => s.id === selId) ?? visibles[0];
  const mover = (s: SolicitudAds, c: Partial<SolicitudAds>, nota: string, aviso: string) => {
    setLista((xs) => xs.map((x) => (x.id === s.id ? { ...x, ...c, notas: [...x.notas, { fecha: hoy, quien: yo, texto: nota }] } : x)));
    setModal(null); setSelId(""); toast.show(aviso);
  };
  const enCurso = lista.filter((s) => s.estado === "curso");

  return (
    <>
      <PageHeader title="Meta Ads"
        subtitle="Solicitudes de campañas en Facebook e Instagram de cuentas Plus y Premium. La cotización y el pago se acuerdan por fuera de la suscripción; acá se registra el seguimiento." />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <Card className="p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted">Por cotizar</p><p className="mt-1 font-display text-2xl font-bold text-navy">{lista.filter((s) => s.estado === "nueva").length}</p></Card>
        <Card className="p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted">Esperando respuesta</p><p className="mt-1 font-display text-2xl font-bold text-navy">{lista.filter((s) => s.estado === "cotizada").length}</p></Card>
        <Card className="p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted">Campañas en curso</p><p className="mt-1 font-display text-2xl font-bold text-green-600">{enCurso.length}</p><p className="text-xs text-muted">{enCurso.map((s) => `${s.cliente} hasta el ${s.fin?.slice(0, 5)}`).join(" · ") || "Ninguna"}</p></Card>
      </div>

      <div className="mb-5">
        <Tabs<EstadoAds> value={tab} onChange={(t) => { setTab(t); setSelId(""); setMovil(false); }}
          tabs={ESTADOS_ADS.map((e) => ({ id: e.id, label: e.label, count: lista.filter((s) => s.estado === e.id).length }))} />
      </div>

      {visibles.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 border-dashed px-6 py-14 text-center">
          <Check size={28} className="text-green" />
          <p className="font-semibold text-navy">No hay solicitudes en este estado.</p>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
          <ul className={`space-y-2 ${movil ? "hidden lg:block" : ""}`}>
            {visibles.map((s) => (
              <li key={s.id}>
                <button type="button" onClick={() => { setSelId(s.id); setMovil(true); }}
                  className={`w-full rounded-card border bg-white p-3.5 text-left transition-colors ${sel?.id === s.id ? "border-blue ring-2 ring-blue-100" : "border-line hover:border-blue/40"}`}>
                  <span className="flex items-center gap-2">
                    <Badge tone={s.plan === "Premium" ? "navy" : "blue"} className="!px-2 !py-0.5 text-[11px]">{s.plan}</Badge>
                    <span className="ml-auto text-[11px] text-muted">{s.fecha}</span>
                  </span>
                  <span className="mt-1.5 block truncate font-semibold text-navy">{s.cliente}</span>
                  <span className="block truncate text-xs text-muted">{s.objetivo} · {s.duracion}{s.desarrollo ? ` · ${s.desarrollo}` : ""}</span>
                </button>
              </li>
            ))}
          </ul>

          {sel && (
            <div className={movil ? "" : "hidden lg:block"}>
              <button type="button" onClick={() => setMovil(false)} className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-blue lg:hidden"><ArrowLeft size={16} /> Volver a la lista</button>
              <Detalle key={sel.id} s={sel} onAccion={setModal}
                onNota={(t) => setLista((xs) => xs.map((x) => (x.id === sel.id ? { ...x, notas: [...x.notas, { fecha: hoy, quien: yo, texto: t }] } : x)))}
                onTerminar={() => mover(sel, { estado: "terminada" }, "Campaña terminada.", `Campaña de ${sel.cliente} terminada`)} />
            </div>
          )}
        </div>
      )}

      {sel && (
        <>
          <CotizarModal key={`c-${sel.id}-${modal}`} open={modal === "cotizar"} s={sel} onClose={() => setModal(null)}
            onConfirm={(monto, nota) => mover(sel, { estado: "cotizada", cotizacion: monto }, `Cotización de ${pesos(monto)}${nota ? `: ${nota}` : ""}`, `Cotización registrada para ${sel.cliente}`)} />
          <IniciarModal key={`i-${sel.id}-${modal}`} open={modal === "iniciar"} s={sel} onClose={() => setModal(null)}
            onConfirm={(inicio, fin) => mover(sel, { estado: "curso", inicio, fin }, `Campaña del ${inicio} al ${fin}.`, `Campaña de ${sel.cliente} en curso`)} />
          <DescartarModal key={`d-${sel.id}-${modal}`} open={modal === "descartar"} onClose={() => setModal(null)}
            onConfirm={(m) => mover(sel, { estado: "descartada" }, `Descartada: ${m}`, "Solicitud descartada")} />
        </>
      )}
      {toast.node}
    </>
  );
}

function Detalle({ s, onAccion, onNota, onTerminar }: {
  s: SolicitudAds; onAccion: (m: "cotizar" | "iniciar" | "descartar") => void; onNota: (t: string) => void; onTerminar: () => void;
}) {
  const [nota, setNota] = useState("");
  const paso = PASOS.indexOf(s.estado);
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-4">
        <span className="font-display text-lg font-bold text-navy">{s.id}</span>
        <Badge tone={TONO[s.estado]}>{ETIQUETA[s.estado]}</Badge>
        <span className="ml-auto text-sm text-muted">Recibida el {s.fecha}</span>
      </div>

      {s.estado !== "descartada" && (
        <ol className="flex flex-wrap gap-x-6 gap-y-2 border-b border-line bg-surface px-5 py-3 text-sm">
          {PASOS.map((p, i) => (
            <li key={p} className={`flex items-center gap-1.5 ${i <= paso ? "font-semibold text-navy" : "text-muted"}`}>
              {i < paso ? <CircleCheck size={16} className="text-green" /> : i === paso ? <CircleDashed size={16} className="text-blue" /> : <CircleDashed size={16} />}
              {ETIQUETA[p]}
            </li>
          ))}
        </ol>
      )}

      <div className="grid gap-6 p-5 xl:grid-cols-2">
        <div className="space-y-5">
          <div className="text-sm">
            <p className="font-semibold text-navy">{s.cliente} <Badge tone={s.plan === "Premium" ? "navy" : "blue"} className="ml-1 !px-2 !py-0.5 text-[11px]">{s.plan}</Badge></p>
            <p className="text-muted">{s.contacto}</p>
            <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-ink">
              <span className="flex items-center gap-1 [overflow-wrap:anywhere]"><Mail size={13} className="text-muted" /> {s.email}</span>
              <span className="flex items-center gap-1 whitespace-nowrap"><Phone size={13} className="text-muted" /> {s.telefono}</span>
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <div><dt className="text-muted">Objetivo</dt><dd className="font-semibold text-ink">{s.objetivo}</dd></div>
            <div><dt className="text-muted">Duración</dt><dd className="font-semibold text-ink">{s.duracion}</dd></div>
            {s.desarrollo && <div><dt className="text-muted">Desarrollo</dt><dd className="font-semibold text-ink">{s.desarrollo}</dd></div>}
            <div className="col-span-2"><dt className="mb-1 text-muted">Materiales</dt><dd className="flex flex-wrap gap-2">
              <Badge tone={s.tieneVideos ? "green" : "gray"}>{s.tieneVideos ? <Check size={12} /> : null}{s.tieneVideos ? "Tiene videos" : "Sin videos"}</Badge>
              <Badge tone={s.tieneImagenes ? "green" : "gray"}>{s.tieneImagenes ? <Check size={12} /> : null}{s.tieneImagenes ? "Tiene imágenes" : "Sin imágenes"}</Badge>
            </dd></div>
          </dl>
          <div>
            <p className={labelClass}>Qué quiere promocionar</p>
            <p className="rounded-xl bg-surface px-3.5 py-3 text-sm text-ink">{s.descripcion}</p>
          </div>
          {(s.cotizacion || s.inicio) && (
            <dl className="grid grid-cols-2 gap-3 rounded-xl border border-line p-3.5 text-sm">
              {s.cotizacion && <div><dt className="text-muted">Cotización</dt><dd className="font-display text-lg font-bold text-navy">{pesos(s.cotizacion)}</dd></div>}
              {s.inicio && <div><dt className="text-muted">Campaña</dt><dd className="font-semibold text-ink">{s.inicio} al {s.fin}</dd></div>}
            </dl>
          )}
        </div>

        <div>
          <p className={labelClass}>Seguimiento</p>
          {s.notas.length > 0 ? (
            <ol className="mb-3 space-y-3">
              {s.notas.map((n, i) => (
                <li key={i} className="border-l-2 border-blue/40 pl-3 text-sm">
                  <p className="text-xs font-semibold text-muted">{n.fecha} · {n.quien}</p>
                  <p className="text-ink">{n.texto}</p>
                </li>
              ))}
            </ol>
          ) : <p className="mb-3 text-sm text-muted">Todavía no hay notas.</p>}
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (nota.trim()) { onNota(nota.trim()); setNota(""); } }}>
            <input value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Ej.: le mandé la propuesta por WhatsApp" aria-label="Nueva nota" className={`${inputClass} h-10 text-sm`} />
            <Button type="submit" size="sm" variant="outline" className="!h-10 shrink-0" disabled={!nota.trim()}><MessageSquarePlus size={15} /> Anotar</Button>
          </form>
          <p className="mt-1.5 text-xs text-muted">Solo las ve el equipo.</p>
        </div>
      </div>

      {(s.estado === "nueva" || s.estado === "cotizada" || s.estado === "curso") && (
        <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-4">
          {s.estado !== "curso" && <Button variant="ghost" className="!text-danger hover:!bg-[#fdeaea]" onClick={() => onAccion("descartar")}><Ban size={16} /> Descartar</Button>}
          {s.estado === "nueva" && <Button onClick={() => onAccion("cotizar")}><Receipt size={17} /> Registrar cotización</Button>}
          {s.estado === "cotizada" && <>
            <Button variant="outline" onClick={() => onAccion("cotizar")}><Receipt size={16} /> Cambiar cotización</Button>
            <Button onClick={() => onAccion("iniciar")}><Play size={16} /> Aceptada: iniciar campaña</Button>
          </>}
          {s.estado === "curso" && <Button variant="secondary" onClick={onTerminar}><Flag size={16} /> Marcar terminada</Button>}
        </div>
      )}
    </Card>
  );
}

function CotizarModal({ open, s, onClose, onConfirm }: { open: boolean; s: SolicitudAds; onClose: () => void; onConfirm: (monto: number, nota: string) => void }) {
  const [monto, setMonto] = useState(s.cotizacion ?? 0);
  const [nota, setNota] = useState("");
  return (
    <Modal open={open} onClose={onClose} title={`Cotización para ${s.cliente}`}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button disabled={!monto} onClick={() => onConfirm(monto, nota.trim())}>Guardar cotización</Button>
      </>}>
      <p className="mb-4 text-sm text-muted">La propuesta se envía por fuera (email o WhatsApp). Acá queda registrado el monto para el seguimiento.</p>
      <label className="block">
        <span className={labelClass}>Monto total</span>
        <span className="relative block">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">$</span>
          <input inputMode="numeric" value={monto ? monto.toLocaleString("es-AR") : ""} onChange={(e) => setMonto(Number(e.target.value.replace(/\D/g, "")) || 0)} className={`${inputClass} pl-7`} />
        </span>
      </label>
      <label className="mt-4 block">
        <span className={labelClass}>Detalle (opcional)</span>
        <textarea rows={3} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Ej.: incluye diseño de 3 piezas y presupuesto de pauta." className={`${inputClass} h-auto py-2.5`} />
      </label>
    </Modal>
  );
}

function IniciarModal({ open, s, onClose, onConfirm }: { open: boolean; s: SolicitudAds; onClose: () => void; onConfirm: (inicio: string, fin: string) => void }) {
  const [inicio, setInicio] = useState("2026-12-07");
  const [fin, setFin] = useState(s.duracion === "15 días" ? "2026-12-22" : s.duracion === "2 meses" ? "2027-02-07" : s.duracion === "3 meses" ? "2027-03-07" : "2027-01-07");
  const fmt = (v: string) => v.split("-").reverse().join("/");
  return (
    <Modal open={open} onClose={onClose} title="Iniciar campaña"
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button disabled={!inicio || !fin || fin <= inicio} onClick={() => onConfirm(fmt(inicio), fmt(fin))}><Play size={16} /> Iniciar</Button>
      </>}>
      <p className="mb-4 text-sm text-muted">Usalo cuando {s.cliente} aceptó la cotización y la campaña está aprobada en Meta. Duración pedida: {s.duracion}.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className={labelClass}>Desde</span><input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} className={inputClass} /></label>
        <label><span className={labelClass}>Hasta</span><input type="date" value={fin} onChange={(e) => setFin(e.target.value)} className={inputClass} /></label>
      </div>
    </Modal>
  );
}

function DescartarModal({ open, onClose, onConfirm }: { open: boolean; onClose: () => void; onConfirm: (m: string) => void }) {
  const opciones = ["No aceptó la cotización", "No respondió", "No corresponde al rubro", "Otro motivo"];
  const [m, setM] = useState(opciones[0]);
  return (
    <Modal open={open} onClose={onClose} title="Descartar solicitud"
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button className="!bg-danger hover:!bg-[#b92f2f]" onClick={() => onConfirm(m)}>Descartar</Button>
      </>}>
      <fieldset className="space-y-2">
        <legend className={labelClass}>Motivo (interno)</legend>
        {opciones.map((o) => (
          <label key={o} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${m === o ? "border-blue bg-blue-50 font-semibold text-navy" : "border-line hover:bg-surface"}`}>
            <input type="radio" checked={m === o} onChange={() => setM(o)} className="accent-[#01559a]" /> {o}
          </label>
        ))}
      </fieldset>
    </Modal>
  );
}
