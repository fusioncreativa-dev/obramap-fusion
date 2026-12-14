"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Building2, Check, ChevronLeft, ChevronRight, ClipboardCheck, ExternalLink, Eye, EyeOff, Pencil, PlusCircle, RotateCcw, Search } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { PageHeader } from "@admin/components/admin-shell";
import { Modal, inputClass, labelClass, useToast } from "@admin/components/admin-ui";
import { MapaUbicacionPicker, type UbicacionSeleccionada } from "@/components/mapa-ubicacion-picker";
import { ObraFotosEditor } from "@/components/obra-fotos-editor";
import { createClient } from "@/lib/supabase/client";

type EstadoObra = "aprobada" | "pendiente" | "rechazada" | "duplicada";

type ObraAdminRow = {
  id: string;
  codigo: string | null;
  direccion: string;
  localidad: string | null;
  departamento: string;
  departamentoId: number | null;
  provinciaId: number;
  tipo: string;
  tipoObraId: number;
  etapa: string;
  etapaId: number;
  lat: number;
  lng: number;
  estado: EstadoObra;
  oculta: boolean;
  creado_en: string;
  relevador: string;
  thumbUrl: string | null;
  fotosUrls: string[];
};

const ESTADO_BADGE: Record<EstadoObra, { label: string; tone: "green" | "amber" | "gray" }> = {
  aprobada: { label: "Aprobada", tone: "green" },
  pendiente: { label: "Pendiente", tone: "amber" },
  rechazada: { label: "Rechazada", tone: "gray" },
  duplicada: { label: "Duplicada", tone: "gray" },
};

const fmtFecha = (iso: string) =>
  new Date(iso).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" });

export function ObrasManager() {
  const toast = useToast();
  const [obras, setObras] = useState<ObraAdminRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [estadoFiltro, setEstadoFiltro] = useState<"todos" | EstadoObra | "oculta">("todos");
  const [deptoFiltro, setDeptoFiltro] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editarObra, setEditarObra] = useState<ObraAdminRow | null>(null);
  const [sliderObra, setSliderObra] = useState<ObraAdminRow | null>(null);
  const [catalogos, setCatalogos] = useState<{
    tipos: { id: number; nombre: string }[];
    etapas: { id: number; nombre: string }[];
    provincias: { id: number; nombre: string }[];
    deptos: { id: number; provincia_id: number; nombre: string }[];
  }>({ tipos: [], etapas: [], provincias: [], deptos: [] });

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const [{ data, error }, tRes, eRes, pRes, dRes] = await Promise.all([
        supabase
          .from("obras")
          .select(
            "id, codigo, direccion, localidad, departamento_id, provincia_id, tipo_obra_id, etapa_id, lat, lng, estado, oculta, creado_en, departamentos(nombre), tipos_obra(nombre), etapas(nombre), relevador:perfiles!obras_relevador_id_fkey(nombre, email), fotos(miniatura_path, es_principal, visible, reemplazada_por, orden)",
          )
          .order("creado_en", { ascending: false }),
        supabase.from("tipos_obra").select("id, nombre").eq("activo", true).order("orden"),
        supabase.from("etapas").select("id, nombre").eq("activo", true).order("orden"),
        supabase.from("provincias").select("id, nombre").order("nombre"),
        supabase.from("departamentos").select("id, provincia_id, nombre").order("nombre"),
      ]);

      setCatalogos({
        tipos: tRes.data ?? [],
        etapas: eRes.data ?? [],
        provincias: pRes.data ?? [],
        deptos: dRes.data ?? [],
      });

      if (error) {
        toast.show(`Error al cargar obras: ${error.message}`);
        setLoading(false);
        return;
      }

      if (data) {
        setObras(
          data.map((r) => {
            const depto = Array.isArray(r.departamentos) ? r.departamentos[0] : r.departamentos;
            const tipo = Array.isArray(r.tipos_obra) ? r.tipos_obra[0] : r.tipos_obra;
            const etapa = Array.isArray(r.etapas) ? r.etapas[0] : r.etapas;
            const rel = Array.isArray(r.relevador) ? r.relevador[0] : r.relevador;
            const fotosList = (Array.isArray(r.fotos) ? r.fotos : []).filter(
              (f) => f && f.visible && !f.reemplazada_por && f.miniatura_path,
            );
            fotosList.sort((a, b) => (b.es_principal ? 1 : 0) - (a.es_principal ? 1 : 0) || a.orden - b.orden);
            const fotosUrls = fotosList
              .map((f) =>
                f.miniatura_path
                  ? supabase.storage.from("fotos-miniaturas").getPublicUrl(f.miniatura_path).data.publicUrl
                  : null,
              )
              .filter((u): u is string => Boolean(u));
            const thumbUrl = fotosUrls[0] ?? null;

            return {
              id: r.id,
              codigo: r.codigo,
              direccion: r.direccion,
              localidad: r.localidad,
              departamento: depto?.nombre ?? "—",
              departamentoId: r.departamento_id,
              provinciaId: r.provincia_id,
              tipo: tipo?.nombre ?? "—",
              tipoObraId: r.tipo_obra_id,
              etapa: etapa?.nombre ?? "—",
              etapaId: r.etapa_id,
              lat: r.lat,
              lng: r.lng,
              estado: r.estado as EstadoObra,
              oculta: r.oculta,
              creado_en: r.creado_en,
              relevador: rel?.nombre || rel?.email || "—",
              thumbUrl,
              fotosUrls,
            };
          }),
        );
      }
      setLoading(false);
    };
    load();
  }, [toast]);

  const departamentos = useMemo(
    () => Array.from(new Set(obras.map((o) => o.departamento).filter((d) => d !== "—"))).sort(),
    [obras],
  );

  const filtradas = useMemo(() => {
    const term = q.trim().toLowerCase();
    return obras.filter((o) => {
      if (estadoFiltro === "oculta" && !o.oculta) return false;
      if (estadoFiltro !== "todos" && estadoFiltro !== "oculta" && o.estado !== estadoFiltro) return false;
      if (deptoFiltro && o.departamento !== deptoFiltro) return false;
      if (!term) return true;
      return `${o.codigo ?? ""} ${o.direccion} ${o.localidad ?? ""} ${o.departamento} ${o.relevador}`
        .toLowerCase()
        .includes(term);
    });
  }, [obras, q, estadoFiltro, deptoFiltro]);

  const counts = useMemo(
    () => ({
      todos: obras.length,
      aprobada: obras.filter((o) => o.estado === "aprobada").length,
      pendiente: obras.filter((o) => o.estado === "pendiente").length,
      rechazada: obras.filter((o) => o.estado === "rechazada").length,
      duplicada: obras.filter((o) => o.estado === "duplicada").length,
      oculta: obras.filter((o) => o.oculta).length,
    }),
    [obras],
  );

  const toggleOculta = async (obra: ObraAdminRow) => {
    setBusyId(obra.id);
    const supabase = createClient();
    const nextOculta = !obra.oculta;
    const { error } = await supabase.from("obras").update({ oculta: nextOculta }).eq("id", obra.id);
    setBusyId(null);
    if (error) {
      toast.show(`Error: ${error.message}`);
      return;
    }
    setObras((xs) => xs.map((x) => (x.id === obra.id ? { ...x, oculta: nextOculta } : x)));
    toast.show(nextOculta ? "Obra ocultada del portal" : "Obra visible nuevamente en el portal");
  };

  const cambiarEstado = async (obra: ObraAdminRow, nuevoEstado: "aprobada" | "pendiente") => {
    setBusyId(obra.id);
    const supabase = createClient();
    const { data: updated, error } = await supabase
      .from("obras")
      .update({ estado: nuevoEstado })
      .eq("id", obra.id)
      .select("codigo, estado")
      .single();
    setBusyId(null);
    if (error) {
      toast.show(`Error: ${error.message}`);
      return;
    }
    setObras((xs) =>
      xs.map((x) =>
        x.id === obra.id
          ? { ...x, estado: (updated?.estado ?? nuevoEstado) as EstadoObra, codigo: updated?.codigo ?? x.codigo }
          : x,
      ),
    );
    toast.show(
      nuevoEstado === "aprobada"
        ? `${updated?.codigo ?? obra.direccion} aprobada y publicada`
        : `${obra.codigo ?? obra.direccion} enviada a Moderación`,
    );
  };

  return (
    <>
      <PageHeader
        title="Obras"
        subtitle="Catálogo completo de obras registradas en la plataforma, independientemente de su estado."
        action={
          <Link
            href="/acc-adm/obras/nueva"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-green px-5 text-sm font-semibold text-white hover:bg-green-600"
          >
            <PlusCircle size={17} /> Subir obra
          </Link>
        }
      />

      <div data-tour="obras-filtros" className="mb-4 flex flex-wrap items-center gap-2">
        {(
          [
            ["todos", `Todas (${counts.todos})`],
            ["aprobada", `Aprobadas (${counts.aprobada})`],
            ["pendiente", `Pendientes (${counts.pendiente})`],
            ["rechazada", `Rechazadas (${counts.rechazada})`],
            ["duplicada", `Duplicadas (${counts.duplicada})`],
            ["oculta", `Ocultas (${counts.oculta})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setEstadoFiltro(key)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              estadoFiltro === key ? "bg-navy text-white" : "border border-line bg-white text-navy hover:bg-surface"
            }`}
          >
            {label}
          </button>
        ))}

        <div className="ml-auto flex flex-wrap gap-2">
          <label className="relative">
            <span className="sr-only">Buscar obra</span>
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Código, dirección o relevador…"
              className={`${inputClass} !h-10 w-64 pl-9`}
            />
          </label>
          <select
            value={deptoFiltro}
            onChange={(e) => setDeptoFiltro(e.target.value)}
            className={`${inputClass} !h-10 w-auto pr-8`}
            aria-label="Filtrar por departamento"
          >
            <option value="">Todos los departamentos</option>
            {departamentos.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Card data-tour="obras-tabla" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-sm">
            <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Obra</th>
                <th className="px-3 py-3 font-semibold">Tipo y etapa</th>
                <th className="px-3 py-3 font-semibold">Estado</th>
                <th className="px-3 py-3 font-semibold">Cargada por</th>
                <th className="px-5 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-muted">
                    Cargando obras…
                  </td>
                </tr>
              ) : filtradas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-muted">
                    No hay obras que coincidan con el filtro.
                  </td>
                </tr>
              ) : (
                filtradas.map((o) => (
                  <tr key={o.id} className="hover:bg-surface/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        {o.thumbUrl ? (
                          <button
                            type="button"
                            onClick={() => setSliderObra(o)}
                            title="Ver galería de fotos"
                            className="group relative size-24 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-line focus:outline-none focus:ring-2 focus:ring-blue"
                          >
                            <img
                              src={o.thumbUrl}
                              alt={o.direccion}
                              className="size-full object-cover transition-transform duration-200 group-hover:scale-105"
                            />
                            {o.fotosUrls.length > 1 && (
                              <span className="absolute bottom-1 right-1 rounded-full bg-navy/80 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                1/{o.fotosUrls.length}
                              </span>
                            )}
                          </button>
                        ) : (
                          <span className="flex size-24 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-muted">
                            <Building2 size={28} />
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="rounded-md bg-surface px-2 py-0.5 text-xs font-bold text-navy">
                              {o.codigo ?? "Sin código"}
                            </span>
                            <span className="truncate font-semibold text-navy">{o.direccion}</span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-muted">
                            {o.localidad ? `${o.localidad}, ` : ""}
                            {o.departamento}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span className="block font-medium text-navy">{o.tipo}</span>
                      <span className="text-xs text-muted">{o.etapa}</span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone={ESTADO_BADGE[o.estado].tone}>{ESTADO_BADGE[o.estado].label}</Badge>
                        {o.oculta && <Badge tone="gray">Oculta</Badge>}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-muted">
                      <span className="block text-navy">{o.relevador}</span>
                      <span className="text-xs">{fmtFecha(o.creado_en)}</span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        {o.estado === "aprobada" && !o.oculta && (
                          <Link
                            href={`/obras/${o.id}`}
                            target="_blank"
                            className="inline-flex h-8 items-center gap-1 rounded-full px-3 text-xs font-semibold text-blue hover:bg-blue-50"
                          >
                            <ExternalLink size={14} /> Ver ficha
                          </Link>
                        )}
                        {o.estado === "pendiente" && (
                          <>
                            <Button
                              size="sm"
                              disabled={busyId === o.id}
                              onClick={() => cambiarEstado(o, "aprobada")}
                            >
                              <Check size={14} /> Aprobar
                            </Button>
                            <Link
                              href="/acc-adm/moderacion"
                              className="inline-flex h-8 items-center gap-1 rounded-full border border-line px-3 text-xs font-semibold text-navy hover:bg-surface"
                            >
                              <ClipboardCheck size={14} /> Moderar
                            </Link>
                          </>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busyId === o.id}
                          onClick={() => setEditarObra(o)}
                        >
                          <Pencil size={14} /> Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busyId === o.id}
                          onClick={() => toggleOculta(o)}
                        >
                          {o.oculta ? <><Eye size={14} /> Mostrar</> : <><EyeOff size={14} /> Ocultar</>}
                        </Button>
                        {o.estado !== "pendiente" && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busyId === o.id}
                            onClick={() => cambiarEstado(o, "pendiente")}
                          >
                            <RotateCcw size={14} /> A revisión
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
      <FotoSliderModal
        key={sliderObra?.id ?? "no-slider"}
        obra={sliderObra}
        onClose={() => setSliderObra(null)}
      />

      <EditarObraModal
        key={editarObra?.id ?? "no-edit-obra"}
        obra={editarObra}
        catalogos={catalogos}
        onClose={() => setEditarObra(null)}
        onSaved={(updated) => {
          setObras((xs) => xs.map((x) => (x.id === updated.id ? updated : x)));
          setEditarObra(null);
          toast.show(`${updated.codigo ?? updated.direccion} actualizada`);
        }}
        onThumbChanged={(obraId, thumbUrl) => {
          setObras((xs) => xs.map((x) => (x.id === obraId ? { ...x, thumbUrl } : x)));
        }}
        onSuccess={(msg) => toast.show(msg)}
        onError={(msg) => toast.show(msg)}
      />
      {toast.node}
    </>
  );
}

function FotoSliderModal({
  obra,
  onClose,
}: {
  obra: ObraAdminRow | null;
  onClose: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const fotos = obra?.fotosUrls ?? [];
  const total = fotos.length;

  useEffect(() => {
    if (!obra || total === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") setIdx((i) => (i - 1 + total) % total);
      if (e.key === "ArrowRight") setIdx((i) => (i + 1) % total);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [obra, total]);

  if (!obra || total === 0) return null;

  const prev = () => setIdx((i) => (i - 1 + total) % total);
  const next = () => setIdx((i) => (i + 1) % total);

  return (
    <Modal open={!!obra} onClose={onClose} wide title={`${obra.codigo ?? "Obra"} · ${obra.direccion}`}>
      <div className="relative overflow-hidden rounded-2xl bg-navy">
        <div className="relative flex aspect-[16/10] max-h-[65vh] w-full items-center justify-center">
          <img
            src={fotos[idx]}
            alt={`Foto ${idx + 1} de ${obra.direccion}`}
            className="max-h-full max-w-full object-contain"
          />
        </div>

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Foto anterior"
              className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy shadow-float transition hover:bg-white"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Foto siguiente"
              className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy shadow-float transition hover:bg-white"
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}

        <span className="absolute bottom-3 right-3 rounded-full bg-navy/85 px-3 py-1 text-xs font-semibold text-white">
          {idx + 1} / {total}
        </span>
      </div>

      {total > 1 && (
        <div className="mt-3 flex justify-center gap-2 overflow-x-auto pb-1">
          {fotos.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => setIdx(i)}
              className={`size-14 shrink-0 overflow-hidden rounded-lg ring-2 transition ${
                i === idx ? "ring-green" : "opacity-65 ring-transparent hover:opacity-100"
              }`}
            >
              <img src={src} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}

function EditarObraModal({
  obra,
  catalogos,
  onClose,
  onSaved,
  onThumbChanged,
  onSuccess,
  onError,
}: {
  obra: ObraAdminRow | null;
  catalogos: {
    tipos: { id: number; nombre: string }[];
    etapas: { id: number; nombre: string }[];
    provincias: { id: number; nombre: string }[];
    deptos: { id: number; provincia_id: number; nombre: string }[];
  };
  onClose: () => void;
  onSaved: (o: ObraAdminRow) => void;
  onThumbChanged: (obraId: string, thumbUrl: string | null) => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [direccion, setDireccion] = useState(obra?.direccion ?? "");
  const [localidad, setLocalidad] = useState(obra?.localidad ?? "");
  const [provinciaId, setProvinciaId] = useState<number>(obra?.provinciaId ?? 1);
  const [departamentoId, setDepartamentoId] = useState<string>(obra?.departamentoId ? String(obra.departamentoId) : "");
  const [tipoObraId, setTipoObraId] = useState<number>(obra?.tipoObraId ?? 1);
  const [etapaId, setEtapaId] = useState<number>(obra?.etapaId ?? 1);
  const [lat, setLat] = useState<number>(obra?.lat ?? -32.8895);
  const [lng, setLng] = useState<number>(obra?.lng ?? -68.8458);
  const [saving, setSaving] = useState(false);

  const deptosDeProv = catalogos.deptos.filter((d) => d.provincia_id === provinciaId);

  const handleUbicacion = (u: UbicacionSeleccionada) => {
    setLat(u.lat);
    setLng(u.lng);
    if (u.direccion) setDireccion(u.direccion);
    if (u.localidad) setLocalidad(u.localidad);
    const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    let nextProvId = provinciaId;
    if (u.provincia && catalogos.provincias.length > 0) {
      const targetProv = norm(u.provincia);
      const matchProv = catalogos.provincias.find(
        (p) => norm(p.nombre) === targetProv || targetProv.includes(norm(p.nombre)) || norm(p.nombre).includes(targetProv),
      );
      if (matchProv) {
        nextProvId = matchProv.id;
        setProvinciaId(matchProv.id);
      }
    }
    const deptosTarget = catalogos.deptos.filter((d) => d.provincia_id === nextProvId);
    if (u.departamento && deptosTarget.length > 0) {
      const target = norm(u.departamento);
      const match = deptosTarget.find((d) => target.includes(norm(d.nombre)) || norm(d.nombre).includes(target));
      if (match) setDepartamentoId(String(match.id));
    } else if (deptosTarget.length === 0) {
      setDepartamentoId("");
    }
  };

  const guardar = async () => {
    if (!obra || !direccion.trim()) return;
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("obras")
      .update({
        direccion: direccion.trim(),
        localidad: localidad.trim() || null,
        provincia_id: provinciaId,
        departamento_id: departamentoId ? Number(departamentoId) : null,
        tipo_obra_id: tipoObraId,
        etapa_id: etapaId,
        lat,
        lng,
      })
      .eq("id", obra.id);
    setSaving(false);
    if (error) {
      onError(`Error al guardar: ${error.message}`);
      return;
    }

    onSaved({
      ...obra,
      direccion: direccion.trim(),
      localidad: localidad.trim() || null,
      provinciaId,
      departamentoId: departamentoId ? Number(departamentoId) : null,
      departamento: catalogos.deptos.find((d) => d.id === Number(departamentoId))?.nombre ?? "—",
      tipoObraId,
      tipo: catalogos.tipos.find((t) => t.id === tipoObraId)?.nombre ?? obra.tipo,
      etapaId,
      etapa: catalogos.etapas.find((e) => e.id === etapaId)?.nombre ?? obra.etapa,
      lat,
      lng,
    });
  };

  return (
    <Modal open={!!obra} onClose={onClose} wide title={`Editar ${obra?.codigo ?? obra?.direccion ?? "obra"}`}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button disabled={!direccion.trim() || saving} onClick={guardar}>{saving ? "Guardando…" : "Guardar cambios"}</Button>
      </>}>
      <div className="space-y-4">
        <MapaUbicacionPicker lat={lat} lng={lng} onSelect={handleUbicacion} />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className={labelClass}>Dirección *</span>
            <input value={direccion} onChange={(e) => setDireccion(e.target.value)} className={inputClass} />
          </label>
          <label className="block">
            <span className={labelClass}>Provincia *</span>
            <select value={provinciaId} onChange={(e) => {
              const pid = Number(e.target.value);
              setProvinciaId(pid);
              const first = catalogos.deptos.find((d) => d.provincia_id === pid);
              setDepartamentoId(first ? String(first.id) : "");
            }} className={inputClass}>
              {catalogos.provincias.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
          </label>
          <label className="block">
            <span className={labelClass}>Departamento</span>
            <select value={departamentoId} onChange={(e) => setDepartamentoId(e.target.value)} className={inputClass}>
              {deptosDeProv.length === 0 ? (
                <option value="">Sin departamentos cargados</option>
              ) : (
                deptosDeProv.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)
              )}
            </select>
          </label>
          <label className="block sm:col-span-2">
            <span className={labelClass}>Localidad / Barrio</span>
            <input value={localidad} onChange={(e) => setLocalidad(e.target.value)} className={inputClass} />
          </label>
          <label className="block">
            <span className={labelClass}>Tipo de obra</span>
            <select value={tipoObraId} onChange={(e) => setTipoObraId(Number(e.target.value))} className={inputClass}>
              {catalogos.tipos.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
            </select>
          </label>
          <label className="block">
            <span className={labelClass}>Etapa</span>
            <select value={etapaId} onChange={(e) => setEtapaId(Number(e.target.value))} className={inputClass}>
              {catalogos.etapas.map((et) => <option key={et.id} value={et.id}>{et.nombre}</option>)}
            </select>
          </label>
        </div>

        {obra && (
          <div className="border-t border-line pt-4">
            <ObraFotosEditor
              obraId={obra.id}
              onChanged={(url) => onThumbChanged(obra.id, url)}
              onSuccess={onSuccess}
              onError={onError}
            />
          </div>
        )}
      </div>
    </Modal>
  );
}
