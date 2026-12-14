"use client";

import { useState } from "react";
import { Eye, FileText, History, Pencil, Send } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { Modal, useToast, inputClass, labelClass } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import { useRol } from "@admin/components/role";
import { LEGALES } from "@admin/lib/data";

const siguiente = (v: string) => { const [a, b] = v.split(".").map(Number); return `${a}.${b + 1}`; };

export function LegalesEditor() {
  const [docs, setDocs] = useState(LEGALES);
  const [selId, setSelId] = useState(LEGALES[0].id);
  const [borradores, setBorradores] = useState<Record<string, string>>({});
  const [modo, setModo] = useState<"editar" | "vista">("editar");
  const [confirmar, setConfirmar] = useState(false);
  const toast = useToast();
  const { rol } = useRol();
  const doc = docs.find((d) => d.id === selId)!;
  const texto = borradores[doc.id] ?? doc.texto;
  const cambiado = texto !== doc.texto;

  const publicar = () => {
    const v = siguiente(doc.version);
    const por = rol === "super" ? "Marcos (super)" : "Lucía (admin)";
    setDocs((ds) => ds.map((d) => (d.id === doc.id ? { ...d, texto, version: v, publicado: "04/12/2026", por, historial: [{ version: v, fecha: "04/12/2026", por }, ...d.historial] } : d)));
    setBorradores((b) => { const c = { ...b }; delete c[doc.id]; return c; });
    setConfirmar(false); toast.show(`${doc.titulo} publicado: versión ${v}`);
  };

  return (
    <>
      <PageHeader title="Textos legales" subtitle="Textos que se muestran en el portal web. Cada publicación queda guardada con su versión y fecha." />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
        <nav aria-label="Textos" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
          {docs.map((d) => (
            <button key={d.id} type="button" onClick={() => { setSelId(d.id); setModo("editar"); }}
              className={`flex shrink-0 items-start gap-3 rounded-xl px-4 py-3 text-left text-sm transition-colors lg:w-full ${selId === d.id ? "bg-navy text-white" : "bg-white text-navy ring-1 ring-line hover:bg-blue-50"}`}>
              <FileText size={18} className="mt-0.5 shrink-0 opacity-70" />
              <span><span className="block font-semibold">{d.titulo}</span><span className={`text-xs ${selId === d.id ? "text-white/70" : "text-muted"}`}>Versión {d.version}{borradores[d.id] !== undefined && borradores[d.id] !== d.texto ? " · borrador" : ""}</span></span>
            </button>
          ))}
        </nav>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_260px]">
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-4">
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-bold text-navy">{doc.titulo}</h2>
                <p className="text-xs text-muted">Versión {doc.version} publicada el {doc.publicado} · Se muestra en: {doc.donde}</p>
              </div>
              {cambiado && <Badge tone="amber">Borrador sin publicar</Badge>}
              <div className="flex rounded-full bg-surface p-0.5 text-sm font-semibold">
                <button type="button" onClick={() => setModo("editar")} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 ${modo === "editar" ? "bg-white text-navy shadow-sm" : "text-muted"}`}><Pencil size={14} /> Editar</button>
                <button type="button" onClick={() => setModo("vista")} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 ${modo === "vista" ? "bg-white text-navy shadow-sm" : "text-muted"}`}><Eye size={14} /> Vista previa</button>
              </div>
            </div>
            {modo === "editar" ? (
              <div className="p-5">
                <label className="block">
                  <span className="sr-only">Texto de {doc.titulo}</span>
                  <textarea value={texto} onChange={(e) => setBorradores((b) => ({ ...b, [doc.id]: e.target.value }))} rows={18}
                    className={`${inputClass} h-auto py-3 font-mono text-[13px] leading-relaxed`} />
                </label>
                <p className="mt-2 text-xs text-muted">Separá las secciones con una línea en blanco. La primera línea de cada sección es su título.</p>
              </div>
            ) : (
              <article className="max-w-none space-y-4 p-6">
                {texto.split(/\n\s*\n/).map((bloque, i) => {
                  const [t, ...resto] = bloque.split("\n");
                  return resto.length ? (
                    <section key={i}><h3 className="text-base font-bold text-navy">{t}</h3><p className="mt-1 text-[15px] leading-relaxed text-ink">{resto.join(" ")}</p></section>
                  ) : <p key={i} className="text-[15px] leading-relaxed text-ink">{t}</p>;
                })}
              </article>
            )}
            <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-4">
              <Button variant="ghost" disabled={!cambiado} onClick={() => setBorradores((b) => { const c = { ...b }; delete c[doc.id]; return c; })}>Descartar cambios</Button>
              <Button disabled={!cambiado} onClick={() => setConfirmar(true)}><Send size={16} /> Publicar versión {siguiente(doc.version)}</Button>
            </div>
          </Card>

          <Card className="h-fit p-5">
            <h3 className="mb-3 flex items-center gap-2 text-base font-bold text-navy"><History size={17} className="text-muted" /> Versiones</h3>
            <ol className="space-y-3">
              {doc.historial.map((h, i) => (
                <li key={h.version} className="border-l-2 border-line pl-3 text-sm">
                  <p className="font-semibold text-navy">Versión {h.version} {i === 0 && <Badge tone="green" className="ml-1 !px-2 !py-0.5 text-[11px]">Vigente</Badge>}</p>
                  <p className="text-xs text-muted">{h.fecha} · {h.por}</p>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>

      <Modal open={confirmar} onClose={() => setConfirmar(false)} title={`Publicar ${doc.titulo}`}
        footer={<>
          <Button variant="ghost" onClick={() => setConfirmar(false)}>Cancelar</Button>
          <Button onClick={publicar}><Send size={16} /> Publicar</Button>
        </>}>
        <p className="text-ink">Se publica la versión <b>{siguiente(doc.version)}</b> y reemplaza a la {doc.version} en el portal. La versión anterior queda guardada en el historial.</p>
        <p className={`${labelClass} mt-4`}>Quién acepta qué versión</p>
        <p className="text-sm text-muted">Queda registrado con qué versión se registró cada cuenta.</p>
      </Modal>
      {toast.node}
    </>
  );
}

