"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { AlertTriangle, ArrowLeft, ChevronLeft, ChevronRight, Eye, EyeOff, History, RotateCcw, Search, Star } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { Tabs, useToast, inputClass, labelClass } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import { FOTOS_OBRAS, MAX_FOTOS, OBRAS, type FotoVersion, type ObraFotos } from "@admin/lib/data";

type Filtro = "revisar" | "todas";

export function FotosManager() {
  const [lista, setLista] = useState(FOTOS_OBRAS);
  const [filtro, setFiltro] = useState<Filtro>("revisar");
  const [q, setQ] = useState("");
  const [selId, setSelId] = useState("");
  const [movil, setMovil] = useState(false);
  const toast = useToast();

  const visibles = useMemo(() => lista.filter((o) => {
    const obra = OBRAS.find((x) => x.id === o.obraId);
    return (filtro === "todas" || o.motivo) && (!q || `${o.obraId} ${obra?.direccion}`.toLowerCase().includes(q.toLowerCase()));
  }), [lista, filtro, q]);
  const sel = visibles.find((o) => o.obraId === selId) ?? visibles[0];
  const cambiar = (obraId: string, fn: (o: ObraFotos) => ObraFotos) => setLista((xs) => xs.map((o) => (o.obraId === obraId ? fn(o) : o)));

  return (
    <>
      <PageHeader title="Limpieza de fotos"
        subtitle={`Elegí qué fotos de cada obra se ven en el portal (hasta ${MAX_FOTOS}) y cuál es la principal. Nunca se borra nada: se conservan todas las versiones.`} />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs<Filtro> value={filtro} onChange={(f) => { setFiltro(f); setSelId(""); setMovil(false); }} tabs={[
          { id: "revisar", label: "Para revisar", count: lista.filter((o) => o.motivo).length },
          { id: "todas", label: "Todas las obras", count: lista.length },
        ]} />
        <label className="relative sm:w-72">
          <span className="sr-only">Buscar obra</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Código o dirección" className={`${inputClass} h-10 rounded-full pl-9 text-sm`} />
        </label>
      </div>

      {visibles.length === 0 ? (
        <Card className="border-dashed p-10 text-center font-semibold text-navy">No hay obras para revisar.</Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
          <ul className={`space-y-2 ${movil ? "hidden lg:block" : ""}`}>
            {visibles.map((o) => {
              const obra = OBRAS.find((x) => x.id === o.obraId)!;
              const p = o.fotos.find((f) => f.id === o.principal)!;
              return (
                <li key={o.obraId}>
                  <button type="button" onClick={() => { setSelId(o.obraId); setMovil(true); }}
                    className={`flex w-full gap-3 rounded-card border bg-white p-3 text-left ${sel?.obraId === o.obraId ? "border-blue ring-2 ring-blue-100" : "border-line hover:border-blue/40"}`}>
                    <Image src={p.src} alt="" width={60} height={60} className="size-[60px] shrink-0 rounded-xl object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-navy">#{obra.id} · {obra.direccion}</span>
                      <span className="block text-xs text-muted">{o.fotos.filter((f) => f.visible).length} en el portal · {o.fotos.length} versiones</span>
                      {o.motivo && <span className="mt-1 flex items-center gap-1 text-xs font-semibold text-[#8a6400]"><AlertTriangle size={12} /> <span className="truncate">{o.motivo}</span></span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {sel && (
            <div className={movil ? "" : "hidden lg:block"}>
              <button type="button" onClick={() => setMovil(false)} className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-blue lg:hidden"><ArrowLeft size={16} /> Volver a la lista</button>
              <Detalle o={sel}
                onToggle={(f) => {
                  const enPortal = sel.fotos.filter((x) => x.visible).length;
                  if (!f.visible && enPortal >= MAX_FOTOS) { toast.show(`Ya hay ${MAX_FOTOS} fotos en el portal: ocultá una primero`); return; }
                  if (f.visible && enPortal === 1) { toast.show("La obra necesita al menos una foto en el portal"); return; }
                  cambiar(sel.obraId, (o) => ({ ...o, principal: f.visible && o.principal === f.id ? (o.fotos.find((x) => x.visible && x.id !== f.id)?.id ?? o.principal) : o.principal,
                    fotos: o.fotos.map((x) => (x.id === f.id ? { ...x, visible: !x.visible } : x)) }));
                  toast.show(f.visible ? "Foto oculta del portal (se conserva)" : "Foto visible en el portal");
                }}
                onPrincipal={(f) => { cambiar(sel.obraId, (o) => ({ ...o, principal: f.id })); toast.show("Foto principal actualizada"); }}
                onMover={(f, dir) => cambiar(sel.obraId, (o) => {
                  const vis = o.fotos.filter((x) => x.visible); const i = vis.findIndex((x) => x.id === f.id); const j = i + dir;
                  if (j < 0 || j >= vis.length) return o;
                  [vis[i], vis[j]] = [vis[j], vis[i]];
                  return { ...o, fotos: [...vis, ...o.fotos.filter((x) => !x.visible)] };
                })}
                onListo={() => { cambiar(sel.obraId, (o) => ({ ...o, motivo: undefined })); toast.show("Obra revisada"); setSelId(""); }} />
            </div>
          )}
        </div>
      )}
      {toast.node}
    </>
  );
}

function Detalle({ o, onToggle, onPrincipal, onMover, onListo }: {
  o: ObraFotos; onToggle: (f: FotoVersion) => void; onPrincipal: (f: FotoVersion) => void; onMover: (f: FotoVersion, dir: -1 | 1) => void; onListo: () => void;
}) {
  const obra = OBRAS.find((x) => x.id === o.obraId)!;
  const enPortal = o.fotos.filter((f) => f.visible);
  const guardadas = o.fotos.filter((f) => !f.visible);
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-4">
        <span className="font-display text-lg font-bold text-navy">#{obra.id} · {obra.direccion}</span>
        <span className="text-sm text-muted">{obra.tipo} · {obra.departamento}</span>
      </div>
      {o.motivo && <p className="flex items-center gap-2 border-b border-amber/40 bg-amber-50 px-5 py-3 text-sm text-ink"><AlertTriangle size={16} className="shrink-0 text-amber" /> {o.motivo}</p>}

      <div className="space-y-6 p-5">
        <div>
          <p className={labelClass}>En el portal ({enPortal.length} de {MAX_FOTOS})</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {enPortal.map((f, i) => (
              <figure key={f.id} className={`overflow-hidden rounded-xl border ${f.id === o.principal ? "border-green ring-2 ring-green/30" : "border-line"}`}>
                <div className="relative aspect-[4/3]">
                  <Image src={f.src} alt={`Foto ${i + 1}`} fill sizes="240px" className="object-cover" />
                  {f.id === o.principal && <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-green px-2 py-0.5 text-[11px] font-bold text-white"><Star size={11} fill="currentColor" /> Principal</span>}
                  {f.nota && <span className="absolute inset-x-2 bottom-2 rounded-lg bg-amber px-2 py-1 text-[11px] font-semibold text-navy">{f.nota}</span>}
                </div>
                <figcaption className="flex items-center gap-1 p-1.5">
                  <button type="button" aria-label="Mover a la izquierda" disabled={i === 0} onClick={() => onMover(f, -1)} className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-surface disabled:opacity-30"><ChevronLeft size={16} /></button>
                  <button type="button" aria-label="Mover a la derecha" disabled={i === enPortal.length - 1} onClick={() => onMover(f, 1)} className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-surface disabled:opacity-30"><ChevronRight size={16} /></button>
                  {f.id !== o.principal && <button type="button" title="Hacer principal" aria-label="Hacer principal" onClick={() => onPrincipal(f)} className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-green"><Star size={15} /></button>}
                  <button type="button" title="Ocultar del portal" aria-label="Ocultar del portal" onClick={() => onToggle(f)} className="ml-auto flex size-8 items-center justify-center rounded-full text-muted hover:bg-[#fdeaea] hover:text-danger"><EyeOff size={15} /></button>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div>
          <p className={`${labelClass} flex items-center gap-1.5`}><History size={15} className="text-muted" /> Versiones guardadas ({guardadas.length})</p>
          {guardadas.length === 0 ? <p className="text-sm text-muted">No hay fotos ocultas ni reemplazadas.</p> : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {guardadas.map((f) => (
                <li key={f.id} className="flex items-center gap-3 rounded-xl border border-dashed border-line p-2.5">
                  <Image src={f.src} alt="" width={64} height={48} className="h-12 w-16 rounded-lg object-cover opacity-70" />
                  <span className="min-w-0 flex-1 text-xs">
                    <span className="block font-semibold text-navy">{f.reemplazada ? "Reemplazada" : "Oculta"}{f.nota ? ` · ${f.nota}` : ""}</span>
                    <span className="text-muted">Subida el {f.subida} por {f.por}</span>
                  </span>
                  <Button size="sm" variant="ghost" onClick={() => onToggle(f)}>{f.reemplazada ? <RotateCcw size={14} /> : <Eye size={14} />} {f.reemplazada ? "Restaurar" : "Mostrar"}</Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {o.motivo && (
        <div className="flex flex-wrap items-center gap-3 border-t border-line px-5 py-4">
          <p className="text-sm text-muted">Cuando termines, sacala de la lista para revisar.</p>
          <Button className="sm:ml-auto" onClick={onListo}>Marcar como revisada</Button>
        </div>
      )}
      <p className="border-t border-line bg-surface px-5 py-3 text-xs text-muted"><Badge tone="gray" className="mr-1 !px-2 !py-0.5 text-[11px]">Nota</Badge> Los cambios se ven en la ficha del portal. Ocultar no borra: la foto queda en Versiones guardadas.</p>
    </Card>
  );
}
