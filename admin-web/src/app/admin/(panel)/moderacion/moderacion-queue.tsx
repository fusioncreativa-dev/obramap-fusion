"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AlertTriangle, ArrowLeft, ArrowRight, Ban, CalendarClock, Check, CopyCheck, MapPin, Pencil, Search, Undo2, WifiOff, Camera, Inbox,
} from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { Modal, Tabs, useToast, inputClass, labelClass } from "@admin/components/admin-ui";
import { MiniMap } from "@admin/components/mini-map";
import { PageHeader } from "@admin/components/admin-shell";
import {
  DEPARTAMENTOS, ENVIOS, ETAPAS, GRUPOS, MAX_FOTOS, MOTIVOS_RECHAZO, OBRAS, TANDA, TIPOS_OBRA, VALOR_AVANCE, VALOR_OBRA,
  getRelevador, grupoDeEtapa, pesos, type Envio, type Etapa,
} from "@admin/lib/data";

type Filtro = "todos" | "obra" | "avance" | "cercanas";
type Resultado = { envio: Envio; accion: string };

const distancia = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.round(Math.hypot(a.x - b.x, a.y - b.y) * 18);

function EtapaBadge({ etapa }: { etapa: Etapa }) {
  const g = GRUPOS[grupoDeEtapa(etapa)];
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-ink">
      <span className="size-2 rounded-full" style={{ background: g.color }} /> {etapa}
    </span>
  );
}

export function ModeracionQueue() {
  const [items, setItems] = useState<Envio[]>(ENVIOS);
  const [hechos, setHechos] = useState<Resultado[]>([]);
  const [selId, setSelId] = useState<string>(ENVIOS[0].id);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [depto, setDepto] = useState("");
  const [q, setQ] = useState("");
  const [movilDetalle, setMovilDetalle] = useState(false);
  const [modal, setModal] = useState<null | "rechazar" | "duplicada" | "corregir">(null);
  const toast = useToast();

  const lista = useMemo(() => items.filter((e) =>
    (filtro === "todos" || (filtro === "cercanas" ? !!e.cercana : e.clase === filtro)) &&
    (!depto || e.departamento === depto) &&
    (!q || `${e.direccion} ${e.localidad} ${e.id} ${getRelevador(e.relevadorId)?.nombre}`.toLowerCase().includes(q.toLowerCase()))
  ), [items, filtro, depto, q]);

  const sel = items.find((e) => e.id === selId) ?? lista[0];
  const resueltas = TANDA.resueltas + hechos.length;
  const total = resueltas + items.length;

  const resolver = (envio: Envio, accion: string, aviso: string) => {
    const idx = lista.findIndex((e) => e.id === envio.id);
    const resto = lista.filter((e) => e.id !== envio.id);
    setItems((xs) => xs.filter((e) => e.id !== envio.id));
    setHechos((h) => [{ envio, accion }, ...h]);
    setSelId(resto[Math.min(idx, resto.length - 1)]?.id ?? "");
    setModal(null);
    toast.show(aviso);
  };
  const deshacer = (r: Resultado) => {
    setHechos((h) => h.filter((x) => x !== r));
    setItems((xs) => [r.envio, ...xs]);
    setSelId(r.envio.id);
    toast.show(`Se volvió a poner ${r.envio.id} en la cola`);
  };

  const counts = {
    todos: items.length,
    obra: items.filter((e) => e.clase === "obra").length,
    avance: items.filter((e) => e.clase === "avance").length,
    cercanas: items.filter((e) => e.cercana).length,
  };

  return (
    <>
      <PageHeader
        title="Moderación"
        subtitle="Obras nuevas y avances que cargaron los relevadores. Solo las aprobadas se ven en el portal y se pagan."
      />

      {/* Tanda quincenal */}
      <Card className="mb-5 flex flex-col gap-4 p-4 md:flex-row md:items-center md:gap-8 md:p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue"><CalendarClock size={22} /></span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Tanda en revisión</p>
            <p className="font-display text-lg font-bold text-navy">{TANDA.etiqueta}</p>
          </div>
        </div>
        <div className="flex-1">
          <div className="mb-1.5 flex justify-between text-sm">
            <span className="font-semibold text-navy">{resueltas} de {total} resueltos</span>
            <span className="text-muted">Cierra en {TANDA.diasRestantes} días ({TANDA.hasta.slice(0, 5)})</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-surface">
            <div className="h-full rounded-full bg-green transition-all" style={{ width: `${(resueltas / total) * 100}%` }} />
          </div>
        </div>
      </Card>

      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Tabs<Filtro> value={filtro} onChange={(f) => { setFiltro(f); setMovilDetalle(false); }} tabs={[
          { id: "todos", label: "Todos", count: counts.todos },
          { id: "obra", label: "Obras nuevas", count: counts.obra },
          { id: "avance", label: "Avances", count: counts.avance },
          { id: "cercanas", label: "Posibles duplicadas", count: counts.cercanas },
        ]} />
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative min-w-0 sm:flex-1 xl:w-64 xl:flex-none">
            <span className="sr-only">Buscar en la cola</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Dirección, código o relevador" className={`${inputClass} h-10 rounded-full pl-9 text-sm`} />
          </label>
          <select value={depto} onChange={(e) => setDepto(e.target.value)} aria-label="Departamento" className={`${inputClass} h-10 rounded-full text-sm sm:!w-auto`}>
            <option value="">Todos los departamentos</option>
            {DEPARTAMENTOS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>

      {items.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 border-dashed px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-green-50 text-green"><Check size={28} /></span>
          <h2 className="text-xl font-bold text-navy">¡Tanda terminada!</h2>
          <p className="max-w-md text-muted">No quedan envíos por revisar del {TANDA.etiqueta}. Los relevadores ya ven el resultado en Mis relevamientos.</p>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
          {/* Lista */}
          <div className={`${movilDetalle ? "hidden lg:block" : ""}`}>
            {lista.length === 0 ? (
              <Card className="border-dashed p-8 text-center">
                <Inbox className="mx-auto mb-2 text-muted" />
                <p className="font-semibold text-navy">No hay envíos con estos filtros</p>
                <button type="button" className="mt-2 text-sm font-semibold text-blue hover:underline" onClick={() => { setFiltro("todos"); setDepto(""); setQ(""); }}>Limpiar filtros</button>
              </Card>
            ) : (
              <ul className="space-y-2 lg:max-h-[calc(100vh-17rem)] lg:overflow-y-auto lg:pr-1">
                {lista.map((e) => {
                  const on = sel?.id === e.id;
                  const r = getRelevador(e.relevadorId);
                  return (
                    <li key={e.id}>
                      <button type="button" onClick={() => { setSelId(e.id); setMovilDetalle(true); }}
                        className={`flex w-full gap-3 rounded-card border p-3 text-left transition-colors ${on ? "border-blue bg-white ring-2 ring-blue-100" : "border-line bg-white hover:border-blue/40"}`}>
                        <Image src={e.fotos[0]} alt="" width={72} height={72} className="size-[72px] shrink-0 rounded-xl object-cover" />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5">
                            <Badge tone={e.clase === "obra" ? "blue" : "green"} className="!px-2 !py-0.5 text-[11px]">{e.clase === "obra" ? "Obra nueva" : "Avance"}</Badge>
                            {e.cercana && <AlertTriangle size={14} className="text-amber" aria-label="Posible duplicada" />}
                            {e.sinConexion && <WifiOff size={14} className="text-muted" aria-label="Cargada sin conexión" />}
                            <span className="ml-auto text-[11px] text-muted">{e.fecha.slice(0, 5)}</span>
                          </span>
                          <span className="mt-1 block truncate font-semibold text-navy">{e.direccion}</span>
                          <span className="block truncate text-xs text-muted">{e.tipo} · {e.departamento}</span>
                          <span className="block truncate text-xs text-muted">{r?.nombre}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Detalle */}
          {sel && (
            <div className={`${movilDetalle ? "" : "hidden lg:block"}`}>
              <button type="button" onClick={() => setMovilDetalle(false)} className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-blue lg:hidden">
                <ArrowLeft size={16} /> Volver a la lista
              </button>
              <Detalle key={sel.id} envio={sel} onAccion={setModal}
                onAprobar={() => {
                  const r = getRelevador(sel.relevadorId);
                  const valor = sel.clase === "obra" ? VALOR_OBRA[sel.tipo] : VALOR_AVANCE;
                  resolver(sel, "Aprobada", `${sel.id} aprobada · suma ${pesos(valor)} a ${r?.nombre} en diciembre`);
                }}
                onDescartarCercana={() => {
                  setItems((xs) => xs.map((e) => (e.id === sel.id ? { ...e, cercana: undefined } : e)));
                  toast.show("Marcada como obra distinta");
                }}
              />
            </div>
          )}
        </div>
      )}

      {hechos.length > 0 && (
        <Card className="mt-6 p-4 md:p-5">
          <h2 className="mb-3 text-base font-bold text-navy">Resueltos en esta sesión</h2>
          <ul className="divide-y divide-line">
            {hechos.map((h) => (
              <li key={h.envio.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm">
                <span className="font-semibold text-navy">{h.envio.id}</span>
                <span className="min-w-0 flex-1 truncate text-muted">{h.envio.direccion}</span>
                <Badge tone={h.accion === "Aprobada" || h.accion.startsWith("Corregida") ? "green" : h.accion === "Duplicada" ? "amber" : "gray"}>{h.accion}</Badge>
                <button type="button" onClick={() => deshacer(h)} className="flex items-center gap-1 font-semibold text-blue hover:underline">
                  <Undo2 size={14} /> Deshacer
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {sel && (
        <>
          <RechazarModal open={modal === "rechazar"} envio={sel} onClose={() => setModal(null)}
            onConfirm={(motivo) => resolver(sel, "Rechazada", `${sel.id} rechazada · ${motivo}`)} />
          <DuplicadaModal open={modal === "duplicada"} envio={sel} onClose={() => setModal(null)}
            onConfirm={(obraId, prevalece) => resolver(sel, "Duplicada", prevalece === "existente"
              ? `${sel.id} marcada como duplicada de #${obraId}`
              : `${sel.id} reemplaza a #${obraId}, que queda como duplicada`)} />
          <CorregirModal open={modal === "corregir"} envio={sel} onClose={() => setModal(null)}
            onSave={(cambios, aprobar) => {
              setItems((xs) => xs.map((e) => (e.id === sel.id ? { ...e, ...cambios } : e)));
              if (aprobar) resolver({ ...sel, ...cambios }, "Corregida y aprobada", `${sel.id} corregida y aprobada`);
              else { setModal(null); toast.show("Cambios guardados"); }
            }} />
        </>
      )}
      {toast.node}
    </>
  );
}

function Detalle({ envio, onAccion, onAprobar, onDescartarCercana }: {
  envio: Envio; onAccion: (m: "rechazar" | "duplicada" | "corregir") => void; onAprobar: () => void; onDescartarCercana: () => void;
}) {
  const [foto, setFoto] = useState(0);
  const r = getRelevador(envio.relevadorId);
  const cercana = envio.cercana && OBRAS.find((o) => o.id === envio.cercana!.obraId);
  const obraAvance = envio.obraId ? OBRAS.find((o) => o.id === envio.obraId) : undefined;
  const valor = envio.clase === "obra" ? VALOR_OBRA[envio.tipo] : VALOR_AVANCE;
  const pins = OBRAS.filter((o) => o.id !== envio.obraId).map((o) => ({ id: o.id, x: o.x, y: o.y, etapa: o.etapa, label: o.direccion }));

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-4">
        <span className="font-display text-lg font-bold text-navy">{envio.id}</span>
        <Badge tone={envio.clase === "obra" ? "blue" : "green"}>{envio.clase === "obra" ? "Obra nueva" : `Avance de la obra #${envio.obraId}`}</Badge>
        {envio.sinConexion && <Badge tone="gray"><WifiOff size={12} /> Cargada sin conexión</Badge>}
        <span className="ml-auto text-sm text-muted">Enviada el {envio.fecha}</span>
      </div>

      <div className="grid gap-6 p-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* Fotos */}
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface">
            <Image src={envio.fotos[foto]} alt={`Foto ${foto + 1} de ${envio.direccion}`} fill sizes="(min-width: 1280px) 40vw, 100vw" className="object-cover" />
            <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-navy/80 px-2.5 py-1 text-xs font-semibold text-white">
              <Camera size={13} /> {envio.fotos.length} de {MAX_FOTOS} fotos
            </span>
          </div>
          <div className="mt-2 flex gap-2 overflow-x-auto">
            {envio.fotos.map((src, i) => (
              <button key={i} type="button" onClick={() => setFoto(i)} aria-label={`Ver foto ${i + 1}`}
                className={`relative size-16 shrink-0 overflow-hidden rounded-lg ring-2 ${i === foto ? "ring-blue" : "ring-transparent hover:ring-line"}`}>
                <Image src={src} alt="" fill sizes="64px" className="object-cover" />
              </button>
            ))}
          </div>
          {envio.fotos.length < 2 && (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#8a6400]"><AlertTriangle size={14} /> Solo una foto: revisá si alcanza para identificar la obra.</p>
          )}

          {obraAvance && (
            <div className="mt-4 rounded-xl border border-line p-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Comparar con la última foto aprobada</p>
              <div className="grid grid-cols-2 gap-3">
                <figure>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-lg"><Image src={obraAvance.foto} alt="Foto anterior" fill sizes="200px" className="object-cover" /></div>
                  <figcaption className="mt-1 text-xs text-muted">Antes · {envio.etapaAnterior}</figcaption>
                </figure>
                <figure>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-lg"><Image src={envio.fotos[0]} alt="Foto nueva" fill sizes="200px" className="object-cover" /></div>
                  <figcaption className="mt-1 text-xs font-semibold text-navy">Ahora · {envio.etapa}</figcaption>
                </figure>
              </div>
            </div>
          )}
        </div>

        {/* Datos */}
        <div className="space-y-5">
          {cercana && envio.cercana && (
            <div className="rounded-xl border border-amber/60 bg-amber-50 p-4">
              <p className="flex items-center gap-2 font-semibold text-navy"><AlertTriangle size={18} className="text-amber" /> Hay una obra aprobada a {envio.cercana.distancia} m</p>
              <div className="mt-3 flex gap-3">
                <Image src={cercana.foto} alt="" width={64} height={64} className="size-16 rounded-lg object-cover" />
                <div className="text-sm">
                  <p className="font-semibold text-navy">#{cercana.id} · {cercana.direccion}</p>
                  <p className="text-muted">{cercana.tipo} · {cercana.etapa}</p>
                  <p className="text-muted">Registrada el {cercana.registrada} por {cercana.relevador}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => onAccion("duplicada")}><CopyCheck size={15} /> Comparar y marcar duplicada</Button>
                <Button size="sm" variant="ghost" onClick={onDescartarCercana}>Es otra obra</Button>
              </div>
            </div>
          )}

          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <div><dt className="text-muted">Tipo de obra</dt><dd className="font-semibold text-ink">{envio.tipo}</dd></div>
            <div><dt className="text-muted">Etapa</dt><dd>{envio.etapaAnterior ? <span className="flex flex-wrap items-center gap-1 text-sm"><span className="text-muted">{envio.etapaAnterior}</span><ArrowRight size={13} className="text-muted" /><EtapaBadge etapa={envio.etapa} /></span> : <EtapaBadge etapa={envio.etapa} />}</dd></div>
            <div className="col-span-2"><dt className="text-muted">Dirección</dt><dd className="font-semibold text-ink">{envio.direccion}, {envio.localidad}, {envio.departamento}</dd></div>
            <div><dt className="text-muted">GPS</dt><dd className="flex items-center gap-1 whitespace-nowrap font-mono text-xs text-ink"><MapPin size={13} className="text-blue" /> {envio.gps}</dd></div>
            {envio.cartel && <div><dt className="text-muted">Cartel de obra</dt><dd className="font-semibold text-ink">{envio.cartel}</dd></div>}
            {envio.nota && <div className="col-span-2"><dt className="text-muted">Nota del relevador</dt><dd className="rounded-lg bg-surface px-3 py-2 text-ink">{envio.nota}</dd></div>}
          </dl>

          <MiniMap center={{ x: envio.x, y: envio.y }} pins={pins} highlight={envio.cercana?.obraId} className="h-48" />

          {r && (
            <div className="flex items-center gap-3 rounded-xl border border-line p-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue">{r.nombre.split(" ").map((p) => p[0]).join("")}</span>
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-semibold text-navy">{r.nombre}</p>
                <p className="text-xs text-muted">Diciembre: {r.obrasMes} obras · {r.avancesMes} avances · {r.rechazadasMes} rechazadas</p>
              </div>
              <Link href="/admin/relevadores" className="text-sm font-semibold text-blue hover:underline">Ver</Link>
            </div>
          )}
        </div>
      </div>

      {/* Acciones */}
      <div className="sticky bottom-0 flex flex-col gap-3 border-t border-line bg-white/95 px-5 py-4 backdrop-blur sm:flex-row sm:items-center">
        <p className="text-sm text-muted">Si se aprueba, {r?.nombre.split(" ")[0]} cobra <span className="font-semibold text-navy">{pesos(valor)}</span> {envio.clase === "obra" ? `(${envio.tipo})` : "(avance)"}</p>
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          <Button variant="ghost" size="md" className="!text-danger hover:!bg-[#fdeaea]" onClick={() => onAccion("rechazar")}><Ban size={17} /> Rechazar</Button>
          {envio.clase === "obra" && <Button variant="outline" onClick={() => onAccion("duplicada")}><CopyCheck size={17} /> Duplicada</Button>}
          <Button variant="outline" onClick={() => onAccion("corregir")}><Pencil size={16} /> Corregir</Button>
          <Button onClick={onAprobar}><Check size={18} /> Aprobar</Button>
        </div>
      </div>
    </Card>
  );
}

function RechazarModal({ open, envio, onClose, onConfirm }: { open: boolean; envio: Envio; onClose: () => void; onConfirm: (motivo: string) => void }) {
  const [motivo, setMotivo] = useState<string>(MOTIVOS_RECHAZO[0]);
  const [detalle, setDetalle] = useState("");
  const otro = motivo === "Otro motivo";
  const ok = !otro || detalle.trim().length > 3;
  return (
    <Modal open={open} onClose={onClose} title={`Rechazar ${envio.id}`}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button className="!bg-danger hover:!bg-[#b92f2f]" disabled={!ok} onClick={() => onConfirm(otro ? detalle.trim() : motivo)}>Rechazar envío</Button>
      </>}>
      <p className="mb-4 text-sm text-muted">El relevador ve el motivo en Mis relevamientos. Un envío rechazado no se paga.</p>
      <fieldset className="space-y-2">
        <legend className={labelClass}>Motivo</legend>
        {MOTIVOS_RECHAZO.map((m) => (
          <label key={m} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${motivo === m ? "border-blue bg-blue-50 font-semibold text-navy" : "border-line hover:bg-surface"}`}>
            <input type="radio" name="motivo" checked={motivo === m} onChange={() => setMotivo(m)} className="accent-[#01559a]" /> {m}
          </label>
        ))}
      </fieldset>
      <label className="mt-4 block">
        <span className={labelClass}>Comentario para el relevador {otro ? "(obligatorio)" : "(opcional)"}</span>
        <textarea value={detalle} onChange={(e) => setDetalle(e.target.value)} rows={3} placeholder="Ej.: sacá una foto del frente completo donde se vea el número de la calle."
          className={`${inputClass} h-auto py-2.5`} />
      </label>
    </Modal>
  );
}

function DuplicadaModal({ open, envio, onClose, onConfirm }: { open: boolean; envio: Envio; onClose: () => void; onConfirm: (obraId: string, prevalece: "existente" | "nueva") => void }) {
  const cercanas = useMemo(() => OBRAS
    .map((o) => ({ ...o, d: envio.cercana?.obraId === o.id ? envio.cercana.distancia : distancia(o, envio) }))
    .sort((a, b) => a.d - b.d).slice(0, 4), [envio]);
  const [obraId, setObraId] = useState(envio.cercana?.obraId ?? cercanas[0]?.id);
  const [prevalece, setPrevalece] = useState<"existente" | "nueva">("existente");
  const [sumarFotos, setSumarFotos] = useState(true);
  const obra = cercanas.find((o) => o.id === obraId);
  return (
    <Modal open={open} onClose={onClose} wide title={`Marcar ${envio.id} como duplicada`}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button variant="secondary" disabled={!obra} onClick={() => obra && onConfirm(obra.id, prevalece)}>Confirmar duplicada</Button>
      </>}>
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <p className={labelClass}>1. Elegí la obra existente</p>
          <MiniMap center={{ x: envio.x, y: envio.y }} pins={cercanas.map((o) => ({ id: o.id, x: o.x, y: o.y, etapa: o.etapa, label: o.direccion }))}
            highlight={obraId} onPick={setObraId} className="mb-3 h-44" />
          <ul className="space-y-2">
            {cercanas.map((o) => (
              <li key={o.id}>
                <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-2.5 text-sm ${obraId === o.id ? "border-blue bg-blue-50" : "border-line hover:bg-surface"}`}>
                  <input type="radio" name="obra" checked={obraId === o.id} onChange={() => setObraId(o.id)} className="accent-[#01559a]" />
                  <Image src={o.foto} alt="" width={44} height={44} className="size-11 rounded-lg object-cover" />
                  <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-navy">#{o.id} · {o.direccion}</span><span className="text-xs text-muted">{o.tipo} · {o.etapa}</span></span>
                  <span className="whitespace-nowrap text-xs font-semibold text-muted">{o.d} m</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className={labelClass}>2. Compará las fotos</p>
          <div className="mb-4 grid grid-cols-2 gap-2">
            <figure>
              <div className="relative aspect-square overflow-hidden rounded-lg"><Image src={envio.fotos[0]} alt="Envío" fill sizes="200px" className="object-cover" /></div>
              <figcaption className="mt-1 text-xs text-muted">Este envío · {envio.fecha.slice(0, 10)}</figcaption>
            </figure>
            {obra && (
              <figure>
                <div className="relative aspect-square overflow-hidden rounded-lg"><Image src={obra.foto} alt={`Obra ${obra.id}`} fill sizes="200px" className="object-cover" /></div>
                <figcaption className="mt-1 text-xs text-muted">#{obra.id} · {obra.registrada}</figcaption>
              </figure>
            )}
          </div>
          <fieldset className="space-y-2">
            <legend className={labelClass}>3. ¿Cuál prevalece?</legend>
            <label className={`flex cursor-pointer gap-3 rounded-xl border p-3 text-sm ${prevalece === "existente" ? "border-blue bg-blue-50" : "border-line"}`}>
              <input type="radio" checked={prevalece === "existente"} onChange={() => setPrevalece("existente")} className="mt-0.5 accent-[#01559a]" />
              <span><span className="font-semibold text-navy">La obra existente {obra && `#${obra.id}`}</span><span className="block text-muted">Se registró primero{obra ? `, por ${obra.relevador}` : ""}. Este envío queda como Duplicada y no se paga.</span></span>
            </label>
            <label className={`flex cursor-pointer gap-3 rounded-xl border p-3 text-sm ${prevalece === "nueva" ? "border-blue bg-blue-50" : "border-line"}`}>
              <input type="radio" checked={prevalece === "nueva"} onChange={() => setPrevalece("nueva")} className="mt-0.5 accent-[#01559a]" />
              <span><span className="font-semibold text-navy">Este envío</span><span className="block text-muted">Por ejemplo, si tiene mejores datos. La obra existente pasa a Duplicada y se oculta del portal.</span></span>
            </label>
          </fieldset>
          <label className="mt-3 flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" checked={sumarFotos} onChange={(e) => setSumarFotos(e.target.checked)} className="size-4 accent-[#07b231]" />
            Sumar las fotos de la que no prevalece como versiones (no se borra ninguna)
          </label>
        </div>
      </div>
    </Modal>
  );
}

function CorregirModal({ open, envio, onClose, onSave }: {
  open: boolean; envio: Envio; onClose: () => void; onSave: (c: Partial<Envio>, aprobar: boolean) => void;
}) {
  const [tipo, setTipo] = useState(envio.tipo);
  const [etapa, setEtapa] = useState(envio.etapa);
  const [direccion, setDireccion] = useState(envio.direccion);
  const [departamento, setDepartamento] = useState(envio.departamento);
  const [localidad, setLocalidad] = useState(envio.localidad);
  const cambios = { tipo, etapa, direccion, departamento, localidad };
  const etapasPosibles = envio.etapaAnterior ? ETAPAS.slice(ETAPAS.indexOf(envio.etapaAnterior) + 1) : ETAPAS;
  return (
    <Modal open={open} onClose={onClose} title={`Corregir ${envio.id}`}
      footer={<>
        <Button variant="ghost" onClick={() => onSave(cambios, false)}>Solo guardar</Button>
        <Button onClick={() => onSave(cambios, true)}><Check size={17} /> Guardar y aprobar</Button>
      </>}>
      <p className="mb-4 text-sm text-muted">Corregí los datos que cargó el relevador. Queda registrado quién hizo el cambio y el relevador ve que su envío fue corregido.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={envio.clase === "avance" ? "opacity-60" : ""}>
          <span className={labelClass}>Tipo de obra</span>
          <select value={tipo} disabled={envio.clase === "avance"} onChange={(e) => setTipo(e.target.value as Envio["tipo"])} className={inputClass}>
            {TIPOS_OBRA.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label>
          <span className={labelClass}>Etapa</span>
          <select value={etapa} onChange={(e) => setEtapa(e.target.value as Etapa)} className={inputClass}>
            {etapasPosibles.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="sm:col-span-2">
          <span className={labelClass}>Dirección</span>
          <input value={direccion} disabled={envio.clase === "avance"} onChange={(e) => setDireccion(e.target.value)} className={inputClass} />
        </label>
        <label>
          <span className={labelClass}>Departamento</span>
          <select value={departamento} disabled={envio.clase === "avance"} onChange={(e) => setDepartamento(e.target.value as Envio["departamento"])} className={inputClass}>
            {DEPARTAMENTOS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </label>
        <label>
          <span className={labelClass}>Localidad</span>
          <input value={localidad} disabled={envio.clase === "avance"} onChange={(e) => setLocalidad(e.target.value)} className={inputClass} />
        </label>
      </div>
      {envio.clase === "avance" && <p className="mt-3 text-xs text-muted">En un avance solo se corrige la etapa (siempre posterior a la anterior). Los datos de la obra se editan en su ficha.</p>}
    </Modal>
  );
}
