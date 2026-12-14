"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AlertTriangle, ArrowLeft, Ban, Building2, Check, Eraser, EyeOff, FileText, Image as ImageIcon, Link2, Mail, MessageSquarePlus, Phone, PhoneCall, RotateCcw, UserRound } from "lucide-react";
import { Badge, Button, Card } from "./ui";
import { Modal, Tabs, useToast, inputClass, labelClass } from "./admin-ui";
import { PageHeader } from "./admin-shell";
import { useRol } from "./role";
import { OBRAS, type Documento, type EstadoSolicitud, type Solicitud } from "@admin/lib/data";

type Tipo = "reclamo" | "retiro";
const hoy = "04/12/2026";

const CFG = {
  reclamo: {
    titulo: "Reclamos de obra",
    subtitulo: "Desarrolladores con plan Premium que dicen ser dueños de una obra. Se verifica por fuera (llamada, documentación) y se resuelve acá.",
    estados: { nueva: "Nuevo", gestion: "En gestión", aceptada: "Vinculada", rechazada: "Rechazado" } as Record<EstadoSolicitud, string>,
    aceptar: "Aceptar y vincular",
    aceptarTitulo: "Vincular la obra a la empresa",
    aceptarTexto: (s: Solicitud) => `La obra queda a nombre de ${s.nombre}. Desde su Mi cuenta puede cargar información comercial y solicitar destacado.`,
    aceptarResolucion: (s: Solicitud) => `Obra vinculada a ${s.nombre}.`,
    rechazoTexto: "Le llega un email con el motivo. Puede volver a reclamar con otra documentación.",
    icono: Building2,
    vacio: "No hay reclamos abiertos.",
  },
  retiro: {
    titulo: "Pedidos de retiro",
    subtitulo: "Pedidos que llegan desde el portal para sacar una obra. Al aceptarlo, la obra pasa a Oculta y deja de verse en el portal.",
    estados: { nueva: "Nuevo", gestion: "En gestión", aceptada: "Obra oculta", rechazada: "Rechazado" } as Record<EstadoSolicitud, string>,
    aceptar: "Ocultar obra",
    aceptarTitulo: "Ocultar la obra del portal",
    aceptarTexto: () => "La obra pasa a estado Oculta y no se ve en el portal. No se borra nada: podés volver a publicarla desde Resueltos.",
    aceptarResolucion: () => "Obra oculta del portal.",
    rechazoTexto: "Le llega un email con el motivo. La obra sigue publicada.",
    icono: UserRound,
    vacio: "No hay pedidos de retiro abiertos.",
  },
};

const tonoEstado = (e: EstadoSolicitud) => (e === "nueva" ? "amber" : e === "gestion" ? "blue" : e === "aceptada" ? "green" : "gray") as "amber" | "blue" | "green" | "gray";
const hace = (d: number) => (d === 0 ? "Hoy" : d === 1 ? "Ayer" : `Hace ${d} días`);

export function SolicitudesView({ tipo, inicial }: { tipo: Tipo; inicial: Solicitud[] }) {
  const cfg = CFG[tipo];
  const [lista, setLista] = useState(inicial);
  const [tab, setTab] = useState<"abiertas" | "resueltas">("abiertas");
  const [selId, setSelId] = useState("");
  const [movil, setMovil] = useState(false);
  const [modal, setModal] = useState<null | "aceptar" | "rechazar">(null);
  const toast = useToast();
  const { rol } = useRol();
  const yo = rol === "super" ? "Marcos (super)" : "Lucía (admin)";

  const abiertas = useMemo(() => lista.filter((s) => s.estado === "nueva" || s.estado === "gestion"), [lista]);
  const resueltas = useMemo(() => lista.filter((s) => s.estado === "aceptada" || s.estado === "rechazada"), [lista]);
  const visibles = tab === "abiertas" ? abiertas : resueltas;
  const sel = visibles.find((s) => s.id === selId) ?? visibles[0];
  const actualizar = (id: string, c: Partial<Solicitud>) => setLista((xs) => xs.map((s) => (s.id === id ? { ...s, ...c } : s)));
  const resolver = (s: Solicitud, estado: EstadoSolicitud, resolucion: string, aviso: string) => {
    actualizar(s.id, { estado, resolucion, notas: [...s.notas, { fecha: hoy, quien: yo, texto: resolucion }] });
    setModal(null); setSelId(""); toast.show(aviso);
  };

  return (
    <>
      <PageHeader title={cfg.titulo} subtitle={cfg.subtitulo} />
      <div data-tour="solicitudes-tabs" className="mb-5">
        <Tabs value={tab} onChange={(t) => { setTab(t); setSelId(""); setMovil(false); }} tabs={[
          { id: "abiertas", label: "Abiertos", count: abiertas.length },
          { id: "resueltas", label: "Resueltos", count: resueltas.length },
        ]} />
      </div>

      {visibles.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 border-dashed px-6 py-14 text-center">
          <Check size={28} className="text-green" />
          <p className="font-semibold text-navy">{tab === "abiertas" ? cfg.vacio : "Todavía no hay resueltos."}</p>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
          <ul data-tour="solicitudes-lista" className={`space-y-2 ${movil ? "hidden lg:block" : ""}`}>
            {visibles.map((s) => {
              const obra = OBRAS.find((o) => o.id === s.obraId);
              const on = sel?.id === s.id;
              return (
                <li key={s.id}>
                  <button type="button" onClick={() => { setSelId(s.id); setMovil(true); }}
                    className={`flex w-full gap-3 rounded-card border bg-white p-3 text-left transition-colors ${on ? "border-blue ring-2 ring-blue-100" : "border-line hover:border-blue/40"}`}>
                    {obra && <Image src={obra.foto} alt="" width={64} height={64} className="size-16 shrink-0 rounded-xl object-cover" />}
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <Badge tone={tonoEstado(s.estado)} className="!px-2 !py-0.5 text-[11px]">{cfg.estados[s.estado]}</Badge>
                        {s.alerta && <AlertTriangle size={14} className="text-amber" aria-label="Tiene un aviso" />}
                        <span className="ml-auto text-[11px] text-muted">{hace(s.diasDesde)}</span>
                      </span>
                      <span className="mt-1 block truncate font-semibold text-navy">{s.nombre}</span>
                      <span className="block truncate text-xs text-muted">#{s.obraId} · {obra?.direccion}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {sel && (
            <div data-tour="solicitudes-detalle" className={movil ? "" : "hidden lg:block"}>
              <button type="button" onClick={() => setMovil(false)} className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-blue lg:hidden"><ArrowLeft size={16} /> Volver a la lista</button>
              <Detalle key={sel.id} s={sel} tipo={tipo}
                onNota={(texto) => actualizar(sel.id, { notas: [...sel.notas, { fecha: hoy, quien: yo, texto }] })}
                onGestion={() => { actualizar(sel.id, { estado: "gestion" }); toast.show("Marcado como en gestión"); }}
                onAccion={setModal}
                onRepublicar={() => resolver(sel, "rechazada", "Se volvió a publicar la obra.", "La obra se ve de nuevo en el portal")} />
            </div>
          )}
        </div>
      )}

      {sel && (
        <>
          <Modal open={modal === "aceptar"} onClose={() => setModal(null)} title={cfg.aceptarTitulo}
            footer={<>
              <Button variant="ghost" onClick={() => setModal(null)}>Cancelar</Button>
              <Button variant={tipo === "retiro" ? "secondary" : "primary"} onClick={() => resolver(sel, "aceptada", cfg.aceptarResolucion(sel), tipo === "reclamo" ? `Obra #${sel.obraId} vinculada a ${sel.nombre}` : `Obra #${sel.obraId} oculta del portal`)}>
                {tipo === "reclamo" ? <Link2 size={16} /> : <EyeOff size={16} />} {cfg.aceptar}
              </Button>
            </>}>
            <p className="text-ink">{cfg.aceptarTexto(sel)}</p>
            <p className="mt-3 text-sm text-muted">Le llega un email a {sel.email} avisándole.</p>
          </Modal>
          <RechazoModal key={`rz-${sel.id}-${modal}`} open={modal === "rechazar"} texto={cfg.rechazoTexto} onClose={() => setModal(null)}
            onConfirm={(m) => resolver(sel, "rechazada", m, tipo === "reclamo" ? "Reclamo rechazado" : "Pedido rechazado: la obra sigue publicada")} />
        </>
      )}
      {toast.node}
    </>
  );
}

function Detalle({ s, tipo, onNota, onGestion, onAccion, onRepublicar }: {
  s: Solicitud; tipo: Tipo; onNota: (t: string) => void; onGestion: () => void; onAccion: (m: "aceptar" | "rechazar") => void; onRepublicar: () => void;
}) {
  const cfg = CFG[tipo];
  const obra = OBRAS.find((o) => o.id === s.obraId);
  const [nota, setNota] = useState("");
  const [doc, setDoc] = useState<Documento | null>(null);
  const Icon = cfg.icono;
  const abierta = s.estado === "nueva" || s.estado === "gestion";

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-4">
        <span className="font-display text-lg font-bold text-navy">{s.id}</span>
        <Badge tone={tonoEstado(s.estado)}>{cfg.estados[s.estado]}</Badge>
        <span className="ml-auto text-sm text-muted">Recibido el {s.fecha}</span>
      </div>

      <div className="grid gap-6 p-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {obra && (
          <div>
            <p className={labelClass}>Obra</p>
            <div className="overflow-hidden rounded-xl border border-line">
              <div className="relative aspect-[16/10]"><Image src={obra.foto} alt={obra.direccion} fill sizes="400px" className="object-cover" /></div>
              <div className="space-y-1 p-3.5 text-sm">
                <p className="font-semibold text-navy">#{obra.id} · {obra.direccion}</p>
                <p className="text-muted">{obra.tipo} · {obra.etapa} · {obra.departamento}</p>
                <p className="text-muted">Relevada por {obra.relevador} el {obra.registrada}</p>
                <p className="pt-1">
                  {tipo === "retiro" && s.estado === "aceptada" ? <Badge tone="gray"><EyeOff size={12} /> Oculta</Badge> : <Badge tone="green">Aprobada · se ve en el portal</Badge>}
                </p>
              </div>
            </div>
            {tipo === "retiro" && (
              <Link href="/acc-adm/fotos" className="mt-3 flex items-center gap-2 text-sm font-semibold text-blue hover:underline"><Eraser size={15} /> Limpiar fotos en lugar de ocultar la obra</Link>
            )}
          </div>
        )}

        <div className="space-y-5">
          {s.alerta && (
            <p className="flex gap-2 rounded-xl border border-amber/60 bg-amber-50 p-3.5 text-sm text-ink"><AlertTriangle size={17} className="mt-0.5 shrink-0 text-amber" /> {s.alerta}</p>
          )}
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue"><Icon size={18} /></span>
            <div className="min-w-0 text-sm">
              <p className="font-semibold text-navy">{s.nombre} {s.plan && <Badge tone="navy" className="ml-1 !px-2 !py-0.5 text-[11px]">{s.plan}</Badge>}</p>
              <p className="text-muted">{s.detalle}</p>
              <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-ink">
                <span className="flex items-center gap-1 [overflow-wrap:anywhere]"><Mail size={13} className="text-muted" /> {s.email}</span>
                <span className="flex items-center gap-1 whitespace-nowrap"><Phone size={13} className="text-muted" /> {s.telefono}</span>
              </p>
            </div>
          </div>
          <div>
            <p className={labelClass}>{tipo === "reclamo" ? "Mensaje del desarrollador" : "Motivo del pedido"}</p>
            <p className="rounded-xl bg-surface px-3.5 py-3 text-sm text-ink">{s.mensaje}</p>
          </div>
          <div>
            <p className={labelClass}>Adjuntos</p>
            {s.adjuntos.length === 0 ? <p className="text-sm text-muted">No adjuntó documentación.</p> : (
              <ul className="space-y-2">
                {s.adjuntos.map((d) => (
                  <li key={d.nombre}>
                    <button type="button" onClick={() => setDoc(d)} className="flex w-full items-center gap-3 rounded-xl border border-line p-3 text-left text-sm hover:bg-surface">
                      <span className="flex size-9 items-center justify-center rounded-lg bg-surface text-blue">{d.tipo === "pdf" ? <FileText size={18} /> : <ImageIcon size={18} />}</span>
                      <span className="min-w-0 flex-1"><span className="block font-semibold text-navy">{d.etiqueta}</span><span className="text-xs text-muted">{d.nombre} · {d.peso}</span></span>
                      <span className="font-semibold text-blue">Ver</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <p className={labelClass}>Notas internas</p>
            {s.notas.length > 0 && (
              <ol className="mb-3 space-y-3">
                {s.notas.map((n, i) => (
                  <li key={i} className="border-l-2 border-blue/40 pl-3 text-sm">
                    <p className="text-xs font-semibold text-muted">{n.fecha} · {n.quien}</p>
                    <p className="text-ink">{n.texto}</p>
                  </li>
                ))}
              </ol>
            )}
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (nota.trim()) { onNota(nota.trim()); setNota(""); } }}>
              <input value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Ej.: llamé y quedó en mandar el plano" aria-label="Nueva nota interna" className={`${inputClass} h-10 text-sm`} />
              <Button type="submit" size="sm" variant="outline" className="!h-10 shrink-0" disabled={!nota.trim()}><MessageSquarePlus size={15} /> Anotar</Button>
            </form>
            <p className="mt-1.5 text-xs text-muted">Solo las ve el equipo.</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-line px-5 py-4 sm:flex-row sm:items-center">
        {abierta ? (
          <>
            {s.estado === "nueva" ? (
              <Button variant="ghost" size="sm" onClick={onGestion}><PhoneCall size={15} /> Marcar en gestión</Button>
            ) : <p className="text-sm text-muted">En gestión: resolvelo cuando termines de verificar.</p>}
            <div className="flex flex-wrap gap-2 sm:ml-auto">
              <Button variant="ghost" className="!text-danger hover:!bg-[#fdeaea]" onClick={() => onAccion("rechazar")}><Ban size={17} /> Rechazar</Button>
              <Button variant={tipo === "retiro" ? "secondary" : "primary"} onClick={() => onAccion("aceptar")}>
                {tipo === "reclamo" ? <Link2 size={17} /> : <EyeOff size={17} />} {cfg.aceptar}
              </Button>
            </div>
          </>
        ) : (
          <>
            <p className="text-sm text-muted">Resolución: <span className="font-semibold text-navy">{s.resolucion}</span></p>
            {tipo === "retiro" && s.estado === "aceptada" && (
              <Button variant="outline" size="sm" className="sm:ml-auto" onClick={onRepublicar}><RotateCcw size={15} /> Volver a publicar</Button>
            )}
          </>
        )}
      </div>

      <Modal open={!!doc} onClose={() => setDoc(null)} title={doc?.etiqueta ?? ""}>
        {doc && (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line bg-surface px-6 py-12 text-center">
            {doc.tipo === "pdf" ? <FileText size={40} className="text-blue" /> : <ImageIcon size={40} className="text-blue" />}
            <p className="font-semibold text-navy">{doc.nombre}</p>
            <p className="text-sm text-muted">En producción acá se ve el archivo adjunto, con zoom y descarga.</p>
          </div>
        )}
      </Modal>
    </Card>
  );
}

function RechazoModal({ open, texto, onClose, onConfirm }: { open: boolean; texto: string; onClose: () => void; onConfirm: (m: string) => void }) {
  const [m, setM] = useState("");
  return (
    <Modal open={open} onClose={onClose} title="Rechazar"
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button className="!bg-danger hover:!bg-[#b92f2f]" disabled={m.trim().length < 4} onClick={() => onConfirm(m.trim())}>Rechazar</Button>
      </>}>
      <p className="mb-4 text-sm text-muted">{texto}</p>
      <label className="block">
        <span className={labelClass}>Motivo (obligatorio)</span>
        <textarea rows={3} value={m} onChange={(e) => setM(e.target.value)} placeholder="Ej.: la documentación no corresponde a esta obra." className={`${inputClass} h-auto py-2.5`} />
      </label>
    </Modal>
  );
}
