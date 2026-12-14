"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Ban, Check, CircleCheck, CircleDashed, ExternalLink, Flag, FolderOpen, Mail, Phone, Play, Receipt } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { Modal, Tabs, useToast, inputClass, labelClass } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import { ESTADOS_ADS, pesos, type EstadoAds } from "@admin/lib/data";
import { createClient } from "@/lib/supabase/client";

const TONO: Record<EstadoAds, "amber" | "blue" | "green" | "navy" | "gray"> = {
  nueva: "amber",
  cotizada: "blue",
  curso: "green",
  terminada: "navy",
  descartada: "gray",
};
const ETIQUETA: Record<EstadoAds, string> = {
  nueva: "Nueva",
  cotizada: "Cotizada",
  curso: "En curso",
  terminada: "Terminada",
  descartada: "Descartada",
};
const PASOS: EstadoAds[] = ["nueva", "cotizada", "curso", "terminada"];

type MetaAdsRow = {
  id: string;
  codigo: string;
  cliente: string;
  contacto: string;
  email: string;
  telefono: string | null;
  rubro: string | null;
  objetivo: string;
  duracion: string;
  tieneVideos: boolean;
  tieneImagenes: boolean;
  desarrollo: string | null;
  descripcion: string;
  estado: EstadoAds;
  cotizacion: number | null;
  inicio: string | null;
  fin: string | null;
  materialUrl: string | null;
  zonaPauta: string | null;
  presupuestoEstimado: string | null;
  destinoUrl: string | null;
  fecha: string;
};

export function MetaAdsManager() {
  const [lista, setLista] = useState<MetaAdsRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<EstadoAds>("nueva");
  const [selId, setSelId] = useState("");
  const [movil, setMovil] = useState(false);
  const [modal, setModal] = useState<null | "cotizar" | "iniciar" | "descartar">(null);
  const toast = useToast();

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("solicitudes_meta_ads")
        .select("*")
        .order("creado_en", { ascending: false });

      if (error) {
        toast.show(`Error al cargar solicitudes: ${error.message}`);
        setLoading(false);
        return;
      }

      setLista(
        (data ?? []).map((r) => ({
          id: r.id,
          codigo: r.codigo ?? r.id.slice(0, 8),
          cliente: r.cliente,
          contacto: r.contacto,
          email: r.email,
          telefono: r.telefono,
          rubro: r.rubro,
          objetivo: r.objetivo,
          duracion: r.duracion,
          tieneVideos: r.tiene_videos,
          tieneImagenes: r.tiene_imagenes,
          desarrollo: r.desarrollo,
          descripcion: r.descripcion,
          estado: r.estado as EstadoAds,
          cotizacion: r.cotizacion,
          inicio: r.inicio,
          fin: r.fin,
          materialUrl: r.material_url,
          zonaPauta: r.zona_pauta,
          presupuestoEstimado: r.presupuesto_estimado,
          destinoUrl: r.destino_url,
          fecha: new Date(r.creado_en).toLocaleDateString("es-AR"),
        })),
      );
      setLoading(false);
    };
    load();
  }, [toast]);

  const visibles = useMemo(() => lista.filter((s) => s.estado === tab), [lista, tab]);
  const sel = visibles.find((s) => s.id === selId) ?? visibles[0];
  const enCurso = lista.filter((s) => s.estado === "curso");

  const actualizarDb = async (
    s: MetaAdsRow,
    patch: { estado: EstadoAds; cotizacion?: number | null; inicio?: string | null; fin?: string | null },
    aviso: string,
  ) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("solicitudes_meta_ads")
      .update({
        estado: patch.estado,
        ...(patch.cotizacion !== undefined ? { cotizacion: patch.cotizacion } : {}),
        ...(patch.inicio !== undefined ? { inicio: patch.inicio } : {}),
        ...(patch.fin !== undefined ? { fin: patch.fin } : {}),
      })
      .eq("id", s.id);

    if (error) {
      toast.show(`Error: ${error.message}`);
      return;
    }

    setLista((xs) => xs.map((x) => (x.id === s.id ? { ...x, ...patch } : x)));
    setModal(null);
    setSelId("");
    toast.show(aviso);
  };

  return (
    <>
      <PageHeader
        title="Meta Ads"
        subtitle="Solicitudes de campañas en Facebook e Instagram con material en Google Drive."
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Por cotizar</p>
          <p className="mt-1 font-display text-2xl font-bold text-navy">{lista.filter((s) => s.estado === "nueva").length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Esperando respuesta</p>
          <p className="mt-1 font-display text-2xl font-bold text-navy">{lista.filter((s) => s.estado === "cotizada").length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Campañas en curso</p>
          <p className="mt-1 font-display text-2xl font-bold text-green-600">{enCurso.length}</p>
          <p className="text-xs text-muted">{enCurso.map((s) => `${s.cliente}`).join(" · ") || "Ninguna"}</p>
        </Card>
      </div>

      <div data-tour="meta-tabs" className="mb-5">
        <Tabs<EstadoAds>
          value={tab}
          onChange={(t) => {
            setTab(t);
            setSelId("");
            setMovil(false);
          }}
          tabs={ESTADOS_ADS.map((e) => ({ id: e.id, label: e.label, count: lista.filter((s) => s.estado === e.id).length }))}
        />
      </div>

      {loading ? (
        <Card className="p-10 text-center text-muted">Cargando solicitudes de Meta Ads…</Card>
      ) : visibles.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 border-dashed px-6 py-14 text-center">
          <Check size={28} className="text-green" />
          <p className="font-semibold text-navy">No hay solicitudes en este estado.</p>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
          <ul data-tour="meta-lista" className={`space-y-2 ${movil ? "hidden lg:block" : ""}`}>
            {visibles.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSelId(s.id);
                    setMovil(true);
                  }}
                  className={`w-full rounded-card border bg-white p-3.5 text-left transition-colors ${
                    sel?.id === s.id ? "border-blue ring-2 ring-blue-100" : "border-line hover:border-blue/40"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Badge tone="navy" className="!px-2 !py-0.5 text-[11px]">{s.codigo}</Badge>
                    <span className="ml-auto text-[11px] text-muted">{s.fecha}</span>
                  </span>
                  <span className="mt-1.5 block truncate font-semibold text-navy">{s.cliente}</span>
                  <span className="block truncate text-xs text-muted">
                    {s.objetivo} · {s.duracion}
                    {s.desarrollo ? ` · ${s.desarrollo}` : ""}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {sel && (
            <div className={movil ? "" : "hidden lg:block"}>
              <button type="button" onClick={() => setMovil(false)} className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-blue lg:hidden">
                <ArrowLeft size={16} /> Volver a la lista
              </button>
              <Detalle
                key={sel.id}
                s={sel}
                onAccion={setModal}
                onTerminar={() => actualizarDb(sel, { estado: "terminada" }, `Campaña de ${sel.cliente} terminada`)}
              />
            </div>
          )}
        </div>
      )}

      {sel && (
        <>
          <CotizarModal
            open={modal === "cotizar"}
            s={sel}
            onClose={() => setModal(null)}
            onConfirm={(c) => actualizarDb(sel, { estado: "cotizada", cotizacion: c }, `${sel.codigo} cotizada en ${pesos(c)}`)}
          />
          <IniciarModal
            open={modal === "iniciar"}
            s={sel}
            onClose={() => setModal(null)}
            onConfirm={(inicio, fin) => actualizarDb(sel, { estado: "curso", inicio, fin }, `Campaña de ${sel.cliente} en curso`)}
          />
          <Modal
            open={modal === "descartar"}
            onClose={() => setModal(null)}
            title={`Descartar ${sel.codigo}`}
            footer={
              <>
                <Button variant="ghost" onClick={() => setModal(null)}>Cancelar</Button>
                <Button className="!bg-danger hover:!bg-[#b92f2f]" onClick={() => actualizarDb(sel, { estado: "descartada" }, "Solicitud descartada")}>
                  Descartar
                </Button>
              </>
            }
          >
            <p className="text-sm text-muted">Se mueve a Descartadas sin borrar la información.</p>
          </Modal>
        </>
      )}
      {toast.node}
    </>
  );
}

function Detalle({
  s,
  onAccion,
  onTerminar,
}: {
  s: MetaAdsRow;
  onAccion: (m: "cotizar" | "iniciar" | "descartar") => void;
  onTerminar: () => void;
}) {
  const paso = PASOS.indexOf(s.estado);
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-4">
        <span className="font-display text-lg font-bold text-navy">{s.codigo} · {s.cliente}</span>
        <Badge tone={TONO[s.estado]}>{ETIQUETA[s.estado]}</Badge>
        <span className="ml-auto text-sm text-muted">Recibida el {s.fecha}</span>
      </div>

      {s.estado !== "descartada" && (
        <ol className="grid grid-cols-4 gap-2 border-b border-line bg-surface px-5 py-3 text-xs">
          {PASOS.map((p, i) => {
            const hecho = i <= paso;
            return (
              <li key={p} className={`flex items-center gap-1.5 font-semibold ${hecho ? "text-navy" : "text-muted"}`}>
                {hecho ? <CircleCheck size={15} className="shrink-0 text-green" /> : <CircleDashed size={15} className="shrink-0" />}
                <span className="truncate">{ETIQUETA[p]}</span>
              </li>
            );
          })}
        </ol>
      )}

      <div className="space-y-5 p-5">
        {s.materialUrl ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue">
                <FolderOpen size={20} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-navy">Material en Google Drive</p>
                <p className="truncate text-xs text-muted">{s.materialUrl}</p>
              </div>
            </div>
            <a
              href={s.materialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-navy px-4 text-xs font-semibold text-white hover:bg-navy/90"
            >
              Abrir carpeta <ExternalLink size={14} />
            </a>
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-line bg-surface px-4 py-3 text-xs text-muted">
            El cliente no adjuntó enlace de Google Drive.
          </p>
        )}

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-3">
          <div><dt className="text-muted">Rubro</dt><dd className="font-semibold text-ink">{s.rubro || "—"}</dd></div>
          <div><dt className="text-muted">Objetivo</dt><dd className="font-semibold text-ink">{s.objetivo}</dd></div>
          <div><dt className="text-muted">Duración</dt><dd className="font-semibold text-ink">{s.duracion}</dd></div>
          <div><dt className="text-muted">Presupuesto pauta</dt><dd className="font-semibold text-ink">{s.presupuestoEstimado || "—"}</dd></div>
          <div><dt className="text-muted">Zona a pautar</dt><dd className="font-semibold text-ink">{s.zonaPauta || "—"}</dd></div>
          <div><dt className="text-muted">Destino</dt><dd className="truncate font-semibold text-ink">{s.destinoUrl || "—"}</dd></div>
          <div><dt className="text-muted">Material</dt><dd className="font-semibold text-ink">{[s.tieneVideos && "Videos", s.tieneImagenes && "Imágenes"].filter(Boolean).join(" y ") || "Sin definir"}</dd></div>
          {s.desarrollo && <div><dt className="text-muted">Desarrollo</dt><dd className="font-semibold text-ink">{s.desarrollo}</dd></div>}
          {s.cotizacion != null && <div><dt className="text-muted">Cotización</dt><dd className="font-bold text-navy">{pesos(s.cotizacion)}</dd></div>}
          {s.inicio && <div><dt className="text-muted">Vigencia</dt><dd className="font-semibold text-ink">{s.inicio} al {s.fin}</dd></div>}
        </dl>

        <div className="rounded-xl bg-surface p-4 text-sm text-ink">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">Comentarios del cliente</p>
          {s.descripcion}
        </div>

        <div className="flex flex-wrap gap-4 text-sm">
          <span className="flex items-center gap-1.5 text-ink"><Mail size={15} className="text-muted" /> {s.email}</span>
          {s.telefono && <span className="flex items-center gap-1.5 text-ink"><Phone size={15} className="text-muted" /> {s.telefono}</span>}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-t border-line bg-white px-5 py-4">
        {(s.estado === "nueva" || s.estado === "cotizada") && (
          <Button variant="ghost" className="!text-danger hover:!bg-[#fdeaea]" onClick={() => onAccion("descartar")}>
            <Ban size={16} /> Descartar
          </Button>
        )}
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          {s.estado === "nueva" && <Button onClick={() => onAccion("cotizar")}><Receipt size={16} /> Cargar cotización</Button>}
          {s.estado === "cotizada" && <Button onClick={() => onAccion("iniciar")}><Play size={16} /> Iniciar campaña</Button>}
          {s.estado === "curso" && <Button onClick={onTerminar}><Flag size={16} /> Marcar terminada</Button>}
        </div>
      </div>
    </Card>
  );
}

function CotizarModal({ open, s, onClose, onConfirm }: { open: boolean; s: MetaAdsRow; onClose: () => void; onConfirm: (c: number) => void }) {
  const [c, setC] = useState("150000");
  const monto = Number(c.replace(/\D/g, "")) || 0;
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Cotizar campaña para ${s.cliente}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button disabled={monto <= 0} onClick={() => onConfirm(monto)}>Guardar cotización</Button>
        </>
      }
    >
      <p className="mb-4 text-sm text-muted">{s.objetivo} · {s.duracion}.</p>
      <label className="block">
        <span className={labelClass}>Cotización (ARS)</span>
        <input inputMode="numeric" value={c} onChange={(e) => setC(e.target.value)} className={inputClass} />
      </label>
    </Modal>
  );
}

function IniciarModal({ open, s, onClose, onConfirm }: { open: boolean; s: MetaAdsRow; onClose: () => void; onConfirm: (i: string, f: string) => void }) {
  const hoyIso = new Date().toISOString().slice(0, 10);
  const [inicio, setInicio] = useState(hoyIso);
  const [fin, setFin] = useState(hoyIso);
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Iniciar campaña de ${s.cliente}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button disabled={!inicio || !fin} onClick={() => onConfirm(inicio, fin)}>Marcar en curso</Button>
        </>
      }
    >
      <p className="mb-4 text-sm text-muted">Registrá las fechas de vigencia de la pauta.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label><span className={labelClass}>Inicio</span><input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} className={inputClass} /></label>
        <label><span className={labelClass}>Fin</span><input type="date" value={fin} onChange={(e) => setFin(e.target.value)} className={inputClass} /></label>
      </div>
    </Modal>
  );
}
