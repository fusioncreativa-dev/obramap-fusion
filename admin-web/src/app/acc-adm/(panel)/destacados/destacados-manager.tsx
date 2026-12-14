"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Ban, CalendarDays, Check, Eye, MessageCircle, Square, Star, X } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { Modal, Tabs, useToast, inputClass, labelClass } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import { DESTACADOS_ADMIN, type DestacadoAdmin, type EstadoDestacado } from "@admin/lib/data";

const HOY = "2026-12-04";
const fmt = (v: string) => v.split("-").reverse().join("/");

/** Cómo se ve en el portal: siempre con la insignia Patrocinado. */
function TarjetaPortal({ d }: { d: DestacadoAdmin }) {
  return (
    <div className="overflow-hidden rounded-card border border-line bg-white shadow-card">
      <div className="relative aspect-[16/10]">
        <Image src={d.imagen} alt={d.nombre} fill sizes="360px" className="object-cover" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber px-2.5 py-1 text-xs font-bold text-navy shadow-sm"><Star size={12} fill="currentColor" /> Patrocinado</span>
      </div>
      <div className="p-4">
        <p className="font-display text-lg font-bold text-navy">{d.nombre}</p>
        <p className="text-sm text-muted">{d.empresa} · {d.zona}</p>
        <p className="mt-2 text-sm text-ink">{d.unidades}</p>
        <div className="mt-3 flex items-center justify-between text-sm">
          {d.precio ? <span>Desde <b className="text-navy">{d.precio}</b></span> : <span className="text-muted">Consultar precio</span>}
          <span className="text-muted">Entrega {d.entrega}</span>
        </div>
      </div>
    </div>
  );
}

export function DestacadosManager() {
  const [lista, setLista] = useState(DESTACADOS_ADMIN);
  const [tab, setTab] = useState<EstadoDestacado>("solicitud");
  const [selId, setSelId] = useState("");
  const [movil, setMovil] = useState(false);
  const [modal, setModal] = useState<null | "activar" | "rechazar">(null);
  const [finalizar, setFinalizar] = useState<DestacadoAdmin | null>(null);
  const toast = useToast();

  const de = (e: EstadoDestacado) => lista.filter((d) => d.estado === e);
  const solicitudes = de("solicitud");
  const sel = solicitudes.find((d) => d.id === selId) ?? solicitudes[0];
  const actualizar = (id: string, c: Partial<DestacadoAdmin>) => setLista((xs) => xs.map((d) => (d.id === id ? { ...d, ...c } : d)));
  const activoDeEmpresa = (d: DestacadoAdmin) => lista.find((x) => x.empresa === d.empresa && x.estado === "activo" && x.id !== d.id);

  return (
    <>
      <PageHeader title="Destacados"
        subtitle="Desarrollos patrocinados que se muestran en el inicio y en la página Destacados del portal. El plan Premium incluye 1 destacado activo. Siempre se identifican como Patrocinado." />

      <div data-tour="destacados-tabs" className="mb-5">
        <Tabs<EstadoDestacado> value={tab} onChange={(t) => { setTab(t); setMovil(false); }} tabs={[
          { id: "solicitud", label: "Solicitudes", count: solicitudes.length },
          { id: "activo", label: "Activos", count: de("activo").length },
          { id: "programado", label: "Programados", count: de("programado").length },
          { id: "finalizado", label: "Finalizados", count: de("finalizado").length },
        ]} />
      </div>

      {tab === "solicitud" && (
        solicitudes.length === 0 ? (
          <Card className="flex flex-col items-center gap-2 border-dashed px-6 py-14 text-center"><Check size={28} className="text-green" /><p className="font-semibold text-navy">No hay solicitudes pendientes.</p></Card>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
            <ul data-tour="destacados-lista" className={`space-y-2 ${movil ? "hidden lg:block" : ""}`}>
              {solicitudes.map((d) => (
                <li key={d.id}>
                  <button type="button" onClick={() => { setSelId(d.id); setMovil(true); }}
                    className={`flex w-full gap-3 rounded-card border bg-white p-3 text-left ${sel?.id === d.id ? "border-blue ring-2 ring-blue-100" : "border-line hover:border-blue/40"}`}>
                    <Image src={d.imagen} alt="" width={64} height={64} className="size-16 shrink-0 rounded-xl object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-navy">{d.nombre}</span>
                      <span className="block truncate text-xs text-muted">{d.empresa}</span>
                      <span className="block text-xs text-muted">Pedido el {d.fecha}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {sel && (() => {
              const otro = activoDeEmpresa(sel);
              const req = [
                { ok: sel.plan === "Premium", t: `Plan ${sel.plan}`, d: sel.plan === "Premium" ? "Incluye 1 destacado activo." : "Destacados solo con Premium." },
                { ok: sel.obraReclamada, t: "Obra reclamada y vinculada a la empresa", d: sel.obraReclamada ? `Obra #${sel.obraId}.` : `La obra #${sel.obraId} todavía no está vinculada: revisá su reclamo.`, link: !sel.obraReclamada },
                { ok: !otro, t: "Sin otro destacado activo", d: otro ? `Ya tiene activo "${otro.nombre}". Para activar este, finalizá el otro.` : "Puede activar este." },
              ];
              const listo = req.every((r) => r.ok);
              return (
                <div className={movil ? "" : "hidden lg:block"}>
                  <button type="button" onClick={() => setMovil(false)} className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-blue lg:hidden"><ArrowLeft size={16} /> Volver a la lista</button>
                  <Card className="overflow-hidden">
                    <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-4">
                      <span className="font-display text-lg font-bold text-navy">{sel.id}</span>
                      <Badge tone="amber">Solicitud</Badge>
                      <span className="ml-auto text-sm text-muted">Pedido el {sel.fecha} por {sel.contacto}</span>
                    </div>
                    <div className="grid gap-6 p-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                      <div>
                        <p className={labelClass}>Así se va a ver en el portal</p>
                        <TarjetaPortal d={sel} />
                      </div>
                      <div className="space-y-5">
                        <div>
                          <p className={labelClass}>Requisitos</p>
                          <ul className="space-y-2">
                            {req.map((r) => (
                              <li key={r.t} className={`flex gap-3 rounded-xl border p-3 text-sm ${r.ok ? "border-green/40 bg-green-50" : "border-amber/60 bg-amber-50"}`}>
                                {r.ok ? <Check size={18} className="shrink-0 text-green" /> : <X size={18} className="shrink-0 text-[#8a6400]" />}
                                <span><span className="block font-semibold text-navy">{r.t}</span><span className="text-ink">{r.d}</span>
                                  {r.link && <Link href="/acc-adm/reclamos" className="ml-1 font-semibold text-blue hover:underline">Ir a Reclamos</Link>}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        {sel.comentario && (
                          <div>
                            <p className={labelClass}>Comentario</p>
                            <p className="rounded-xl bg-surface px-3.5 py-3 text-sm text-ink">{sel.comentario}</p>
                          </div>
                        )}
                        <p className="text-xs text-muted">Los datos de la tarjeta salen de la información comercial que cargó la empresa en su Mi cuenta.</p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-3 border-t border-line px-5 py-4 sm:flex-row sm:items-center">
                      <p className="text-sm text-muted">{listo ? "Cumple todos los requisitos." : "Falta cumplir requisitos para activarlo."}</p>
                      <div className="flex flex-wrap gap-2 sm:ml-auto">
                        <Button variant="ghost" className="!text-danger hover:!bg-[#fdeaea]" onClick={() => setModal("rechazar")}><Ban size={16} /> Rechazar</Button>
                        <Button disabled={!listo} onClick={() => setModal("activar")}><Star size={16} /> Activar destacado</Button>
                      </div>
                    </div>
                  </Card>
                </div>
              );
            })()}
          </div>
        )
      )}

      {tab !== "solicitud" && (
        de(tab).length === 0 ? (
          <Card className="border-dashed p-10 text-center font-semibold text-navy">No hay destacados en este estado.</Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {de(tab).map((d) => (
              <Card key={d.id} className="flex flex-col overflow-hidden">
                <div className="relative aspect-[16/9]">
                  <Image src={d.imagen} alt={d.nombre} fill sizes="400px" className="object-cover" />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber px-2.5 py-1 text-xs font-bold text-navy"><Star size={12} fill="currentColor" /> Patrocinado</span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="font-display text-lg font-bold text-navy">{d.nombre}</p>
                  <p className="text-sm text-muted">{d.empresa}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-ink"><CalendarDays size={15} className="text-muted" /> {d.inicio}{d.fin ? ` al ${d.fin}` : " · mientras tenga Premium"}</p>
                  {d.vistas !== undefined && (
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-surface px-3 py-2"><p className="flex items-center gap-1 text-xs text-muted"><Eye size={13} /> Vistas</p><p className="font-display font-bold text-navy">{d.vistas.toLocaleString("es-AR")}</p></div>
                      <div className="rounded-xl bg-surface px-3 py-2"><p className="flex items-center gap-1 text-xs text-muted"><MessageCircle size={13} /> Contactos</p><p className="font-display font-bold text-navy">{d.contactos}</p></div>
                    </div>
                  )}
                  {(tab === "activo" || tab === "programado") && (
                    <Button size="sm" variant="ghost" className="mt-4 self-start !text-danger hover:!bg-[#fdeaea]" onClick={() => setFinalizar(d)}>
                      <Square size={14} /> {tab === "activo" ? "Finalizar ahora" : "Cancelar"}
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )
      )}

      {sel && (
        <>
          <ActivarModal key={`a-${sel.id}-${modal}`} open={modal === "activar"} d={sel} onClose={() => setModal(null)}
            onConfirm={(inicio, fin) => {
              const programado = inicio > HOY;
              actualizar(sel.id, { estado: programado ? "programado" : "activo", inicio: fmt(inicio), fin: fin ? fmt(fin) : undefined, vistas: programado ? undefined : 0, contactos: programado ? undefined : 0 });
              setModal(null); setSelId("");
              toast.show(programado ? `${sel.nombre} programado desde el ${fmt(inicio)}` : `${sel.nombre} ya se ve en el portal`);
            }} />
          <RechazarModal key={`r-${sel.id}-${modal}`} open={modal === "rechazar"} onClose={() => setModal(null)}
            onConfirm={() => { setLista((xs) => xs.filter((x) => x.id !== sel.id)); setModal(null); setSelId(""); toast.show("Solicitud rechazada: se le avisa por email"); }} />
        </>
      )}
      <Modal open={!!finalizar} onClose={() => setFinalizar(null)} title={finalizar?.estado === "activo" ? "Finalizar destacado" : "Cancelar destacado programado"}
        footer={<>
          <Button variant="ghost" onClick={() => setFinalizar(null)}>Volver</Button>
          <Button className="!bg-danger hover:!bg-[#b92f2f]" onClick={() => { if (finalizar) { actualizar(finalizar.id, { estado: "finalizado", fin: "04/12/2026" }); toast.show(`${finalizar.nombre} dejó de mostrarse`); } setFinalizar(null); }}>Confirmar</Button>
        </>}>
        <p className="text-ink">{finalizar?.nombre} deja de mostrarse en el portal. La empresa puede pedir otro destacado.</p>
      </Modal>
      {toast.node}
    </>
  );
}

function ActivarModal({ open, d, onClose, onConfirm }: { open: boolean; d: DestacadoAdmin; onClose: () => void; onConfirm: (inicio: string, fin?: string) => void }) {
  const [inicio, setInicio] = useState(HOY);
  const [modo, setModo] = useState<"premium" | "fecha">("premium");
  const [fin, setFin] = useState("2027-02-04");
  const ok = useMemo(() => inicio && (modo === "premium" || fin > inicio), [inicio, modo, fin]);
  return (
    <Modal open={open} onClose={onClose} title={`Activar ${d.nombre}`}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button disabled={!ok} onClick={() => onConfirm(inicio, modo === "fecha" ? fin : undefined)}><Star size={16} /> {inicio > HOY ? "Programar" : "Activar"}</Button>
      </>}>
      {d.comentario && <p className="mb-4 rounded-xl bg-surface px-3.5 py-3 text-sm text-ink">Pidió: “{d.comentario}”</p>}
      <label className="block"><span className={labelClass}>Desde</span><input type="date" value={inicio} min={HOY} onChange={(e) => setInicio(e.target.value)} className={inputClass} /></label>
      <fieldset className="mt-4 space-y-2">
        <legend className={labelClass}>Hasta</legend>
        <label className={`flex cursor-pointer gap-3 rounded-xl border p-3 text-sm ${modo === "premium" ? "border-blue bg-blue-50" : "border-line"}`}>
          <input type="radio" checked={modo === "premium"} onChange={() => setModo("premium")} className="mt-0.5 accent-[#01559a]" />
          <span><span className="font-semibold text-navy">Mientras tenga plan Premium</span><span className="block text-muted">Si da de baja el plan, deja de mostrarse.</span></span>
        </label>
        <label className={`flex cursor-pointer gap-3 rounded-xl border p-3 text-sm ${modo === "fecha" ? "border-blue bg-blue-50" : "border-line"}`}>
          <input type="radio" checked={modo === "fecha"} onChange={() => setModo("fecha")} className="mt-0.5 accent-[#01559a]" />
          <span className="flex-1"><span className="font-semibold text-navy">Hasta una fecha</span>
            {modo === "fecha" && <input type="date" value={fin} min={inicio} onChange={(e) => setFin(e.target.value)} className={`${inputClass} mt-2`} />}
          </span>
        </label>
      </fieldset>
      <p className="mt-4 text-xs text-muted">Le llega un email a {d.email} con la fecha.</p>
    </Modal>
  );
}

function RechazarModal({ open, onClose, onConfirm }: { open: boolean; onClose: () => void; onConfirm: (m: string) => void }) {
  const [m, setM] = useState("");
  return (
    <Modal open={open} onClose={onClose} title="Rechazar solicitud"
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button className="!bg-danger hover:!bg-[#b92f2f]" disabled={m.trim().length < 4} onClick={() => onConfirm(m.trim())}>Rechazar</Button>
      </>}>
      <label className="block">
        <span className={labelClass}>Motivo (le llega por email)</span>
        <textarea rows={3} value={m} onChange={(e) => setM(e.target.value)} placeholder="Ej.: faltan fotos del desarrollo en la información comercial." className={`${inputClass} h-auto py-2.5`} />
      </label>
    </Modal>
  );
}
