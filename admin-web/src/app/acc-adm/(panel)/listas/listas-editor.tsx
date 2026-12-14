"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowUp, Check, Pencil, Plus, X } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { useToast, inputClass } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import { LISTAS, type ItemLista } from "@admin/lib/data";

export function ListasEditor() {
  const [listas, setListas] = useState(LISTAS);
  const [selId, setSelId] = useState(LISTAS[0].id);
  const [editando, setEditando] = useState<string | null>(null);
  const [texto, setTexto] = useState("");
  const [nuevo, setNuevo] = useState("");
  const toast = useToast();
  const lista = listas.find((l) => l.id === selId)!;
  const setItems = (fn: (xs: ItemLista[]) => ItemLista[]) => setListas((ls) => ls.map((l) => (l.id === selId ? { ...l, items: fn(l.items) } : l)));
  const mover = (i: number, d: -1 | 1) => setItems((xs) => { const c = [...xs]; [c[i], c[i + d]] = [c[i + d], c[i]]; return c; });
  const existe = (n: string, id?: string) => lista.items.some((x) => x.id !== id && x.nombre.toLowerCase() === n.trim().toLowerCase());

  return (
    <>
      <PageHeader title="Listas configurables" subtitle="Opciones que se eligen en la app y en el portal. Lo que ya se usó no se borra: se desactiva y deja de ofrecerse." />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
        <nav aria-label="Listas" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
          {listas.map((l) => (
            <button key={l.id} type="button" onClick={() => { setSelId(l.id); setEditando(null); setNuevo(""); }}
              className={`flex shrink-0 items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition-colors lg:w-full ${selId === l.id ? "bg-navy text-white" : "bg-white text-navy ring-1 ring-line hover:bg-blue-50"}`}>
              {l.titulo}
              <span className={`rounded-full px-1.5 text-xs ${selId === l.id ? "bg-white/20" : "bg-surface text-muted"}`}>{l.items.filter((x) => x.activo).length}</span>
            </button>
          ))}
        </nav>

        <Card className="overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-lg font-bold text-navy">{lista.titulo}</h2>
            <p className="text-sm text-muted">{lista.ayuda}{lista.id === "tipos" && <> <Link href="/acc-adm/valores" className="font-semibold text-blue hover:underline">Ver valores</Link></>}</p>
          </div>
          <ul className="divide-y divide-line">
            {lista.items.map((it, i) => (
              <li key={it.id} className={`flex flex-wrap items-center gap-2 px-5 py-2.5 ${it.activo ? "" : "bg-surface/70"}`}>
                <span className="flex flex-col">
                  <button type="button" aria-label={`Subir ${it.nombre}`} disabled={i === 0} onClick={() => mover(i, -1)} className="flex size-6 items-center justify-center rounded text-muted hover:bg-surface disabled:opacity-25"><ArrowUp size={14} /></button>
                  <button type="button" aria-label={`Bajar ${it.nombre}`} disabled={i === lista.items.length - 1} onClick={() => mover(i, 1)} className="flex size-6 items-center justify-center rounded text-muted hover:bg-surface disabled:opacity-25"><ArrowDown size={14} /></button>
                </span>
                {lista.ordenImporta && <span className="w-6 text-center font-display text-sm font-bold text-muted">{i + 1}</span>}
                {editando === it.id ? (
                  <form className="flex min-w-0 flex-1 gap-2" onSubmit={(e) => {
                    e.preventDefault();
                    if (!texto.trim() || existe(texto, it.id)) return;
                    setItems((xs) => xs.map((x) => (x.id === it.id ? { ...x, nombre: texto.trim() } : x))); setEditando(null); toast.show("Nombre actualizado");
                  }}>
                    <input autoFocus value={texto} onChange={(e) => setTexto(e.target.value)} aria-label="Nuevo nombre" className={`${inputClass} h-9 text-sm`} />
                    <Button type="submit" size="sm" disabled={!texto.trim() || existe(texto, it.id)} aria-label="Guardar"><Check size={15} /></Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setEditando(null)} aria-label="Cancelar"><X size={15} /></Button>
                  </form>
                ) : (
                  <>
                    <span className={`min-w-0 flex-1 font-medium ${it.activo ? "text-ink" : "text-muted line-through"}`}>{it.nombre}</span>
                    <span className="hidden text-xs text-muted sm:inline">{it.usos} {lista.usosLabel}</span>
                    {!it.activo && <Badge tone="gray" className="!px-2 !py-0.5 text-[11px]">Desactivado</Badge>}
                    <button type="button" aria-label={`Renombrar ${it.nombre}`} onClick={() => { setEditando(it.id); setTexto(it.nombre); }} className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-navy"><Pencil size={14} /></button>
                    <button type="button" role="switch" aria-checked={it.activo} aria-label={`${it.activo ? "Desactivar" : "Activar"} ${it.nombre}`}
                      onClick={() => { setItems((xs) => xs.map((x) => (x.id === it.id ? { ...x, activo: !x.activo } : x))); toast.show(it.activo ? `${it.nombre} desactivado` : `${it.nombre} activado`); }}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${it.activo ? "bg-green" : "bg-line"}`}>
                      <span className={`absolute left-0 top-0.5 size-5 rounded-full bg-white shadow transition-transform ${it.activo ? "translate-x-[22px]" : "translate-x-0.5"}`} />
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
          <form className="flex flex-col gap-2 border-t border-line bg-surface px-5 py-4 sm:flex-row" onSubmit={(e) => {
            e.preventDefault();
            if (!nuevo.trim() || existe(nuevo)) return;
            setItems((xs) => [...xs, { id: `n${Date.now()}`, nombre: nuevo.trim(), activo: true, usos: 0 }]); toast.show(`${nuevo.trim()} agregado`); setNuevo("");
          }}>
            <input value={nuevo} onChange={(e) => setNuevo(e.target.value)} placeholder={`Agregar a ${lista.titulo.toLowerCase()}`} aria-label="Nueva opción" className={`${inputClass} h-10 text-sm`} />
            <Button type="submit" size="sm" className="!h-10 shrink-0" disabled={!nuevo.trim() || existe(nuevo)}><Plus size={16} /> Agregar</Button>
          </form>
          {nuevo.trim() && existe(nuevo) && <p className="bg-surface px-5 pb-3 text-xs font-semibold text-danger">Ya existe una opción con ese nombre.</p>}
          {lista.id === "tipos" && <p className="bg-surface px-5 pb-4 text-xs text-muted">Un tipo nuevo queda sin valor para relevadores hasta que lo cargues en Valores para relevadores.</p>}
        </Card>
      </div>
      {toast.node}
    </>
  );
}
