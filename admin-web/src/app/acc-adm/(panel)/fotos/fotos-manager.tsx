"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Eye, EyeOff, History, RotateCcw, Search, Sparkles, Star } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { Tabs, useToast, inputClass, labelClass } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import { MAX_FOTOS } from "@admin/lib/data";
import { FotoBlurModal } from "@/components/foto-blur-modal";
import { createClient } from "@/lib/supabase/client";

type Filtro = "todas" | "con_historial";

type FotoItem = {
  id: string;
  obraId: string;
  storagePath: string;
  miniaturaPath: string | null;
  src: string;
  orden: number;
  esPrincipal: boolean;
  visible: boolean;
  reemplazadaPor: string | null;
  nota: string | null;
  subida: string;
  por: string;
};

type ObraFotosRow = {
  obraId: string;
  codigo: string | null;
  direccion: string;
  tipo: string;
  departamento: string;
  fotos: FotoItem[];
};

const FALLBACK_FOTO = "/img/obras/1040.jpg";

export function FotosManager() {
  const [lista, setLista] = useState<ObraFotosRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [q, setQ] = useState("");
  const [selId, setSelId] = useState("");
  const [movil, setMovil] = useState(false);
  const [blurFoto, setBlurFoto] = useState<FotoItem | null>(null);
  const toast = useToast();

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("obras")
        .select(
          "id, codigo, direccion, tipos_obra(nombre), departamentos(nombre), fotos(id, storage_path, miniatura_path, orden, es_principal, visible, reemplazada_por, nota, subida_en, autor:perfiles!fotos_subida_por_fkey(nombre, email))",
        )
        .order("creado_en", { ascending: false });

      if (error) {
        toast.show(`Error al cargar fotos: ${error.message}`);
        setLoading(false);
        return;
      }

      const mapped: ObraFotosRow[] = (data ?? [])
        .map((o) => {
          const tipo = Array.isArray(o.tipos_obra) ? o.tipos_obra[0] : o.tipos_obra;
          const depto = Array.isArray(o.departamentos) ? o.departamentos[0] : o.departamentos;
          const rawFotos = Array.isArray(o.fotos) ? o.fotos : [];
          const fotos: FotoItem[] = rawFotos
            .map((f) => {
              const autor = Array.isArray(f.autor) ? f.autor[0] : f.autor;
              const url = f.miniatura_path
                ? supabase.storage.from("fotos-miniaturas").getPublicUrl(f.miniatura_path).data.publicUrl
                : FALLBACK_FOTO;
              return {
                id: f.id,
                obraId: o.id,
                storagePath: f.storage_path,
                miniaturaPath: f.miniatura_path,
                src: url,
                orden: f.orden,
                esPrincipal: f.es_principal,
                visible: f.visible,
                reemplazadaPor: f.reemplazada_por,
                nota: f.nota,
                subida: new Date(f.subida_en).toLocaleDateString("es-AR"),
                por: autor?.nombre || autor?.email || "Usuario",
              };
            })
            .sort((a, b) => a.orden - b.orden);

          return {
            obraId: o.id,
            codigo: o.codigo,
            direccion: o.direccion,
            tipo: tipo?.nombre ?? "Obra",
            departamento: depto?.nombre ?? "—",
            fotos,
          };
        })
        .filter((o) => o.fotos.length > 0);

      setLista(mapped);
      if (mapped[0]) setSelId(mapped[0].obraId);
      setLoading(false);
    };
    load();
  }, [toast]);

  const visibles = useMemo(() => {
    const term = q.trim().toLowerCase();
    return lista.filter((o) => {
      const tieneHistorial = o.fotos.some((f) => !f.visible || f.reemplazadaPor !== null);
      if (filtro === "con_historial" && !tieneHistorial) return false;
      if (!term) return true;
      return `${o.codigo ?? ""} ${o.direccion} ${o.departamento}`.toLowerCase().includes(term);
    });
  }, [lista, filtro, q]);

  const sel = visibles.find((o) => o.obraId === selId) ?? visibles[0];

  const cambiar = (obraId: string, fn: (o: ObraFotosRow) => ObraFotosRow) =>
    setLista((xs) => xs.map((o) => (o.obraId === obraId ? fn(o) : o)));

  const hacerPrincipal = async (f: FotoItem) => {
    const supabase = createClient();
    await supabase.from("fotos").update({ es_principal: false }).eq("obra_id", f.obraId).eq("es_principal", true);
    const { error } = await supabase.from("fotos").update({ es_principal: true }).eq("id", f.id);
    if (error) {
      toast.show(`Error: ${error.message}`);
      return;
    }
    cambiar(f.obraId, (o) => ({
      ...o,
      fotos: o.fotos.map((x) => ({ ...x, esPrincipal: x.id === f.id })),
    }));
    toast.show("Foto principal actualizada");
  };

  const toggleVisible = async (f: FotoItem) => {
    if (!sel) return;
    const enPortal = sel.fotos.filter((x) => x.visible && !x.reemplazadaPor).length;
    if ((!f.visible || f.reemplazadaPor) && enPortal >= MAX_FOTOS) {
      toast.show(`Ya hay ${MAX_FOTOS} fotos en el portal: ocultá una primero`);
      return;
    }
    if (f.visible && !f.reemplazadaPor && enPortal === 1) {
      toast.show("La obra necesita al menos una foto en el portal");
      return;
    }

    const supabase = createClient();
    const nextVisible = f.reemplazadaPor ? true : !f.visible;
    const { error } = await supabase
      .from("fotos")
      .update({ visible: nextVisible, reemplazada_por: null })
      .eq("id", f.id);
    if (error) {
      toast.show(`Error: ${error.message}`);
      return;
    }

    cambiar(sel.obraId, (o) => ({
      ...o,
      fotos: o.fotos.map((x) => (x.id === f.id ? { ...x, visible: nextVisible, reemplazadaPor: null } : x)),
    }));
    toast.show(nextVisible ? "Foto visible en el portal" : "Foto oculta del portal (se conserva)");
  };

  const mover = async (f: FotoItem, dir: -1 | 1) => {
    if (!sel) return;
    const vis = sel.fotos.filter((x) => x.visible && !x.reemplazadaPor);
    const i = vis.findIndex((x) => x.id === f.id);
    const j = i + dir;
    if (j < 0 || j >= vis.length) return;
    const otra = vis[j];
    const supabase = createClient();
    await Promise.all([
      supabase.from("fotos").update({ orden: j }).eq("id", f.id),
      supabase.from("fotos").update({ orden: i }).eq("id", otra.id),
    ]);
    [vis[i], vis[j]] = [vis[j], vis[i]];
    const reordered = vis.map((x, idx) => ({ ...x, orden: idx }));
    cambiar(sel.obraId, (o) => ({
      ...o,
      fotos: [...reordered, ...o.fotos.filter((x) => !x.visible || x.reemplazadaPor)],
    }));
  };

  return (
    <>
      <PageHeader
        title="Limpieza de fotos"
        subtitle={`Elegí qué fotos de cada obra se ven en el portal (hasta ${MAX_FOTOS}), cuál es la principal y difuminá patentes o rostros sin borrar versiones.`}
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs<Filtro>
          value={filtro}
          onChange={(f) => {
            setFiltro(f);
            setSelId("");
            setMovil(false);
          }}
          tabs={[
            { id: "todas", label: "Todas las obras", count: lista.length },
            {
              id: "con_historial",
              label: "Con historial",
              count: lista.filter((o) => o.fotos.some((f) => !f.visible || f.reemplazadaPor !== null)).length,
            },
          ]}
        />
        <label className="relative sm:w-72">
          <span className="sr-only">Buscar obra</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Código o dirección" className={`${inputClass} h-10 rounded-full pl-9 text-sm`} />
        </label>
      </div>

      {loading ? (
        <Card className="p-10 text-center text-muted">Cargando fotos desde Supabase…</Card>
      ) : visibles.length === 0 ? (
        <Card className="border-dashed p-10 text-center font-semibold text-navy">
          No hay obras con fotos cargadas todavía.
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
          <ul className={`space-y-2 ${movil ? "hidden lg:block" : ""}`}>
            {visibles.map((o) => {
              const p = o.fotos.find((f) => f.esPrincipal && f.visible && !f.reemplazadaPor) ?? o.fotos[0];
              const activasCount = o.fotos.filter((f) => f.visible && !f.reemplazadaPor).length;
              return (
                <li key={o.obraId}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelId(o.obraId);
                      setMovil(true);
                    }}
                    className={`flex w-full gap-3 rounded-card border bg-white p-3 text-left ${
                      sel?.obraId === o.obraId ? "border-blue ring-2 ring-blue-100" : "border-line hover:border-blue/40"
                    }`}
                  >
                    <Image src={p.src} alt="" width={60} height={60} className="size-[60px] shrink-0 rounded-xl object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-navy">
                        {o.codigo ? `${o.codigo} · ` : ""}
                        {o.direccion}
                      </span>
                      <span className="block text-xs text-muted">
                        {activasCount} en el portal · {o.fotos.length} {o.fotos.length === 1 ? "versión" : "versiones"}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {sel && (
            <div className={movil ? "" : "hidden lg:block"}>
              <button type="button" onClick={() => setMovil(false)} className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-blue lg:hidden">
                <ArrowLeft size={16} /> Volver a la lista
              </button>
              <Detalle
                o={sel}
                onToggle={toggleVisible}
                onPrincipal={hacerPrincipal}
                onMover={mover}
                onBlur={(f) => setBlurFoto(f)}
              />
            </div>
          )}
        </div>
      )}

      <FotoBlurModal
        open={!!blurFoto}
        foto={
          blurFoto
            ? {
                id: blurFoto.id,
                obraId: blurFoto.obraId,
                storagePath: blurFoto.storagePath,
                miniaturaPath: blurFoto.miniaturaPath,
              }
            : null
        }
        onClose={() => setBlurFoto(null)}
        onError={(msg) => toast.show(msg)}
        onSaved={(nuevo) => {
          if (!blurFoto) return;
          const viejo = blurFoto;
          cambiar(viejo.obraId, (o) => ({
            ...o,
            fotos: [
              ...o.fotos.map((x) =>
                x.id === viejo.id ? { ...x, reemplazadaPor: nuevo.id, esPrincipal: false, nota: "Difuminada (patente/rostro)" } : x,
              ),
              {
                ...viejo,
                id: nuevo.id,
                storagePath: nuevo.storagePath,
                miniaturaPath: nuevo.miniaturaPath,
                src: nuevo.url,
                reemplazadaPor: null,
                visible: true,
                nota: null,
                subida: new Date().toLocaleDateString("es-AR"),
              },
            ],
          }));
          setBlurFoto(null);
          toast.show("Nueva versión difuminada guardada (original conservada)");
        }}
      />
      {toast.node}
    </>
  );
}

function Detalle({
  o,
  onToggle,
  onPrincipal,
  onMover,
  onBlur,
}: {
  o: ObraFotosRow;
  onToggle: (f: FotoItem) => void;
  onPrincipal: (f: FotoItem) => void;
  onMover: (f: FotoItem, dir: -1 | 1) => void;
  onBlur: (f: FotoItem) => void;
}) {
  const enPortal = o.fotos.filter((f) => f.visible && !f.reemplazadaPor);
  const guardadas = o.fotos.filter((f) => !f.visible || f.reemplazadaPor !== null);
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-4">
        <span className="font-display text-lg font-bold text-navy">
          {o.codigo ? `${o.codigo} · ` : ""}
          {o.direccion}
        </span>
        <span className="text-sm text-muted">
          {o.tipo} · {o.departamento}
        </span>
      </div>

      <div className="space-y-6 p-5">
        <div data-tour="fotos-galeria">
          <p className={labelClass}>En el portal ({enPortal.length} de {MAX_FOTOS})</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {enPortal.map((f, i) => (
              <figure key={f.id} className={`overflow-hidden rounded-xl border ${f.esPrincipal ? "border-green ring-2 ring-green/30" : "border-line"}`}>
                <div className="relative aspect-[4/3]">
                  <Image src={f.src} alt={`Foto ${i + 1}`} fill sizes="240px" className="object-cover" />
                  {f.esPrincipal && (
                    <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-green px-2 py-0.5 text-[11px] font-bold text-white">
                      <Star size={11} fill="currentColor" /> Principal
                    </span>
                  )}
                </div>
                <figcaption className="flex items-center gap-0.5 p-1.5">
                  <button type="button" aria-label="Mover a la izquierda" disabled={i === 0} onClick={() => onMover(f, -1)} className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-surface disabled:opacity-30">
                    <ChevronLeft size={16} />
                  </button>
                  <button type="button" aria-label="Mover a la derecha" disabled={i === enPortal.length - 1} onClick={() => onMover(f, 1)} className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-surface disabled:opacity-30">
                    <ChevronRight size={16} />
                  </button>
                  <button type="button" data-tour="fotos-blur-btn" title="Difuminar patentes o rostros" aria-label="Difuminar zona" onClick={() => onBlur(f)} className="flex size-8 items-center justify-center rounded-full text-blue hover:bg-blue-50">
                    <Sparkles size={15} />
                  </button>
                  {!f.esPrincipal && (
                    <button type="button" title="Hacer principal" aria-label="Hacer principal" onClick={() => onPrincipal(f)} className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-green">
                      <Star size={15} />
                    </button>
                  )}
                  <button type="button" title="Ocultar del portal" aria-label="Ocultar del portal" onClick={() => onToggle(f)} className="ml-auto flex size-8 items-center justify-center rounded-full text-muted hover:bg-[#fdeaea] hover:text-danger">
                    <EyeOff size={15} />
                  </button>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div data-tour="fotos-versiones">
          <p className={`${labelClass} flex items-center gap-1.5`}>
            <History size={15} className="text-muted" /> Versiones guardadas ({guardadas.length})
          </p>
          {guardadas.length === 0 ? (
            <p className="text-sm text-muted">No hay fotos ocultas ni reemplazadas.</p>
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {guardadas.map((f) => (
                <li key={f.id} className="flex items-center gap-3 rounded-xl border border-dashed border-line p-2.5">
                  <Image src={f.src} alt="" width={64} height={48} className="h-12 w-16 rounded-lg object-cover opacity-70" />
                  <span className="min-w-0 flex-1 text-xs">
                    <span className="block font-semibold text-navy">
                      {f.reemplazadaPor ? "Reemplazada" : "Oculta"}
                      {f.nota ? ` · ${f.nota}` : ""}
                    </span>
                    <span className="text-muted">
                      Subida el {f.subida} por {f.por}
                    </span>
                  </span>
                  <Button size="sm" variant="ghost" onClick={() => onToggle(f)}>
                    {f.reemplazadaPor ? <RotateCcw size={14} /> : <Eye size={14} />} {f.reemplazadaPor ? "Restaurar" : "Mostrar"}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <p className="border-t border-line bg-surface px-5 py-3 text-xs text-muted">
        <Badge tone="gray" className="mr-1 !px-2 !py-0.5 text-[11px]">Nota</Badge>{" "}
        Los cambios se ven en la ficha del portal. Ocultar o difuminar no borra: la foto original queda en Versiones guardadas.
      </p>
    </Card>
  );
}
