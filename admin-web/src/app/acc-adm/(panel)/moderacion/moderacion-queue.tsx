"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle, ArrowLeft, ArrowRight, Ban, CalendarClock, Check, CopyCheck, MapPin, Pencil, Search, Undo2, WifiOff, Camera, Inbox,
} from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { Modal, Tabs, useToast, inputClass, labelClass } from "@admin/components/admin-ui";
import { MiniMap } from "@admin/components/mini-map";
import { PageHeader } from "@admin/components/admin-shell";
import {
  DEPARTAMENTOS, ETAPAS, GRUPOS, MAX_FOTOS, MOTIVOS_RECHAZO, TANDA, TIPOS_OBRA, VALOR_AVANCE, VALOR_OBRA,
  grupoDeEtapa, pesos, type Envio, type Etapa,
} from "@admin/lib/data";
import { createClient } from "@/lib/supabase/client";
import { MapaUbicacionPicker, type UbicacionSeleccionada } from "@/components/mapa-ubicacion-picker";
import { ObraFotosEditor } from "@/components/obra-fotos-editor";

type Filtro = "todos" | "obra" | "avance" | "cercanas";
type Orden = "recientes" | "antiguos";

type DbEnvio = Envio & {
  dbId: string;
  creadoEn: string;
  relevadorNombre: string;
  codigoLabel: string;
  tipoId?: number;
  etapaId?: number;
  deptoId?: number | null;
  lat: number;
  lng: number;
};

type Resultado = { envio: DbEnvio; accion: string };

type ObraAprobadaRef = {
  id: string;
  codigo: string | null;
  direccion: string;
  tipo: string;
  etapa: Etapa;
  lat: number;
  lng: number;
  foto: string;
  registrada: string;
  relevador: string;
};

const FALLBACK_FOTO = "/img/obras/1040.jpg";
const CARTEL_MAP: Record<string, Envio["cartel"]> = {
  tecnico: "Técnico",
  comercial: "Comercial",
  ambos: "Ambos",
  ninguno: "Ninguno",
};

function EtapaBadge({ etapa }: { etapa: Etapa }) {
  const g = GRUPOS[grupoDeEtapa(etapa)];
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-ink">
      <span className="size-2 rounded-full" style={{ background: g.color }} /> {etapa}
    </span>
  );
}

const fmtFechaHora = (iso: string) => {
  const d = new Date(iso);
  return `${d.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" })} ${d.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" })}`;
};

export function ModeracionQueue() {
  const [items, setItems] = useState<DbEnvio[]>([]);
  const [aprobadas, setAprobadas] = useState<ObraAprobadaRef[]>([]);
  const [catalogos, setCatalogos] = useState<{
    tipos: { id: number; nombre: string }[];
    etapas: { id: number; nombre: string }[];
    deptos: { id: number; nombre: string }[];
    motivos: { id: number; nombre: string }[];
  }>({ tipos: [], etapas: [], deptos: [], motivos: [] });
  const [loading, setLoading] = useState(true);
  const [hechos, setHechos] = useState<Resultado[]>([]);
  const [selId, setSelId] = useState<string>("");
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [orden, setOrden] = useState<Orden>("recientes");
  const [depto, setDepto] = useState("");
  const [q, setQ] = useState("");
  const [movilDetalle, setMovilDetalle] = useState(false);
  const [modal, setModal] = useState<null | "rechazar" | "duplicada" | "corregir">(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const [obrasPendRes, avancesPendRes, aprobRes, tiposRes, etapasRes, deptosRes, motivosRes] = await Promise.all([
        supabase
          .from("obras")
          .select(
            "id, codigo, direccion, localidad, lat, lng, cartel, nota, cargada_sin_conexion, creado_en, tipo_obra_id, etapa_id, departamento_id, relevador_id, tipos_obra(nombre), etapas(nombre), departamentos(nombre), relevador:perfiles!obras_relevador_id_fkey(nombre, email), fotos(miniatura_path, storage_path, es_principal, visible, reemplazada_por, orden)",
          )
          .eq("estado", "pendiente")
          .order("creado_en", { ascending: false }),
        supabase
          .from("avances")
          .select(
            "id, codigo, obra_id, nota, lat, lng, cargada_sin_conexion, creado_en, etapa_id, relevador_id, etapas!avances_etapa_id_fkey(nombre), etapa_ant:etapas!avances_etapa_anterior_id_fkey(nombre), relevador:perfiles!avances_relevador_id_fkey(nombre, email), obra:obras!avances_obra_id_fkey(codigo, direccion, localidad, lat, lng, tipos_obra(nombre), departamentos(nombre)), fotos(miniatura_path, storage_path, visible, reemplazada_por, orden)",
          )
          .eq("estado", "pendiente")
          .order("creado_en", { ascending: false }),
        supabase
          .from("obras")
          .select(
            "id, codigo, direccion, lat, lng, creado_en, tipos_obra(nombre), etapas(nombre), relevador:perfiles!obras_relevador_id_fkey(nombre, email), fotos(miniatura_path, es_principal, visible, reemplazada_por, orden)",
          )
          .eq("estado", "aprobada")
          .limit(30),
        supabase.from("tipos_obra").select("id, nombre").order("orden"),
        supabase.from("etapas").select("id, nombre").order("orden"),
        supabase.from("departamentos").select("id, nombre").order("nombre"),
        supabase.from("motivos_rechazo").select("id, nombre").eq("ambito", "obra").eq("activo", true).order("orden"),
      ]);

      setCatalogos({
        tipos: tiposRes.data ?? [],
        etapas: etapasRes.data ?? [],
        deptos: deptosRes.data ?? [],
        motivos: motivosRes.data ?? [],
      });

      const getFotoUrls = (fotosRaw: unknown): string[] => {
        const list = (Array.isArray(fotosRaw) ? fotosRaw : []).filter(
          (f): f is { miniatura_path: string | null; storage_path: string; es_principal?: boolean; visible: boolean; reemplazada_por: string | null; orden: number } =>
            Boolean(f && typeof f === "object" && "visible" in f && f.visible && !("reemplazada_por" in f && f.reemplazada_por)),
        );
        list.sort((a, b) => (b.es_principal ? 1 : 0) - (a.es_principal ? 1 : 0) || a.orden - b.orden);
        const urls = list
          .map((f) =>
            f.miniatura_path
              ? supabase.storage.from("fotos-miniaturas").getPublicUrl(f.miniatura_path).data.publicUrl
              : null,
          )
          .filter((u): u is string => Boolean(u));
        return urls.length > 0 ? urls : [FALLBACK_FOTO];
      };

      const mappedObras: DbEnvio[] = (obrasPendRes.data ?? []).map((o) => {
        const tipoObj = Array.isArray(o.tipos_obra) ? o.tipos_obra[0] : o.tipos_obra;
        const etapaObj = Array.isArray(o.etapas) ? o.etapas[0] : o.etapas;
        const deptoObj = Array.isArray(o.departamentos) ? o.departamentos[0] : o.departamentos;
        const relObj = Array.isArray(o.relevador) ? o.relevador[0] : o.relevador;
        return {
          id: o.codigo ?? o.id.slice(0, 8).toUpperCase(),
          dbId: o.id,
          codigoLabel: o.codigo ?? "Sin código",
          clase: "obra",
          relevadorId: o.relevador_id,
          relevadorNombre: relObj?.nombre || relObj?.email || "Relevador",
          fecha: fmtFechaHora(o.creado_en),
          creadoEn: o.creado_en,
          tipo: (tipoObj?.nombre ?? "Casa") as Envio["tipo"],
          etapa: (etapaObj?.nombre ?? "Estructura") as Etapa,
          direccion: o.direccion,
          departamento: (deptoObj?.nombre ?? "Capital") as Envio["departamento"],
          localidad: o.localidad ?? deptoObj?.nombre ?? "",
          gps: `${o.lat.toFixed(4)}, ${o.lng.toFixed(4)}`,
          x: 50,
          y: 50,
          cartel: o.cartel ? CARTEL_MAP[o.cartel] : "Ninguno",
          nota: o.nota ?? undefined,
          sinConexion: o.cargada_sin_conexion,
          fotos: getFotoUrls(o.fotos),
          tipoId: o.tipo_obra_id,
          etapaId: o.etapa_id,
          deptoId: o.departamento_id,
          lat: o.lat,
          lng: o.lng,
        };
      });

      const mappedAvances: DbEnvio[] = (avancesPendRes.data ?? []).map((a) => {
        const etapaObj = Array.isArray(a.etapas) ? a.etapas[0] : a.etapas;
        const etapaAntObj = Array.isArray(a.etapa_ant) ? a.etapa_ant[0] : a.etapa_ant;
        const relObj = Array.isArray(a.relevador) ? a.relevador[0] : a.relevador;
        const obraObj = Array.isArray(a.obra) ? a.obra[0] : a.obra;
        const tipoObj = obraObj && (Array.isArray(obraObj.tipos_obra) ? obraObj.tipos_obra[0] : obraObj.tipos_obra);
        const deptoObj = obraObj && (Array.isArray(obraObj.departamentos) ? obraObj.departamentos[0] : obraObj.departamentos);
        return {
          id: a.codigo ?? a.id.slice(0, 8).toUpperCase(),
          dbId: a.id,
          codigoLabel: a.codigo ?? "Avance",
          clase: "avance",
          obraId: a.obra_id,
          relevadorId: a.relevador_id,
          relevadorNombre: relObj?.nombre || relObj?.email || "Relevador",
          fecha: fmtFechaHora(a.creado_en),
          creadoEn: a.creado_en,
          tipo: (tipoObj?.nombre ?? "Casa") as Envio["tipo"],
          etapaAnterior: (etapaAntObj?.nombre ?? "Cimientos") as Etapa,
          etapa: (etapaObj?.nombre ?? "Estructura") as Etapa,
          direccion: obraObj?.direccion ?? "Obra",
          departamento: (deptoObj?.nombre ?? "Capital") as Envio["departamento"],
          localidad: obraObj?.localidad ?? deptoObj?.nombre ?? "",
          gps: a.lat != null && a.lng != null ? `${a.lat.toFixed(4)}, ${a.lng.toFixed(4)}` : "—",
          x: 50,
          y: 50,
          nota: a.nota ?? undefined,
          sinConexion: a.cargada_sin_conexion,
          fotos: getFotoUrls(a.fotos),
          etapaId: a.etapa_id,
          lat: a.lat ?? obraObj?.lat ?? -32.8895,
          lng: a.lng ?? obraObj?.lng ?? -68.8458,
        };
      });

      const mappedAprobadas: ObraAprobadaRef[] = (aprobRes.data ?? []).map((o) => {
        const tipoObj = Array.isArray(o.tipos_obra) ? o.tipos_obra[0] : o.tipos_obra;
        const etapaObj = Array.isArray(o.etapas) ? o.etapas[0] : o.etapas;
        const relObj = Array.isArray(o.relevador) ? o.relevador[0] : o.relevador;
        return {
          id: o.id,
          codigo: o.codigo,
          direccion: o.direccion,
          tipo: tipoObj?.nombre ?? "Casa",
          etapa: (etapaObj?.nombre ?? "Estructura") as Etapa,
          lat: o.lat,
          lng: o.lng,
          foto: getFotoUrls(o.fotos)[0],
          registrada: new Date(o.creado_en).toLocaleDateString("es-AR"),
          relevador: relObj?.nombre || relObj?.email || "Relevador",
        };
      });

      const all = [...mappedObras, ...mappedAvances];
      setItems(all);
      setAprobadas(mappedAprobadas);
      if (all[0]) setSelId(all[0].dbId);
      setLoading(false);
    };
    load();
  }, []);

  const lista = useMemo(() => {
    const filtered = items.filter((e) =>
      (filtro === "todos" || (filtro === "cercanas" ? !!e.cercana : e.clase === filtro)) &&
      (!depto || e.departamento === depto) &&
      (!q || `${e.direccion} ${e.localidad} ${e.id} ${e.codigoLabel} ${e.relevadorNombre}`.toLowerCase().includes(q.toLowerCase())),
    );
    return filtered.sort((a, b) => {
      const diff = new Date(a.creadoEn).getTime() - new Date(b.creadoEn).getTime();
      return orden === "recientes" ? -diff : diff;
    });
  }, [items, filtro, orden, depto, q]);

  const sel = items.find((e) => e.dbId === selId) ?? lista[0];
  const resueltas = hechos.length;
  const total = Math.max(1, resueltas + items.length);

  const resolverLocal = (envio: DbEnvio, accion: string, aviso: string) => {
    const idx = lista.findIndex((e) => e.dbId === envio.dbId);
    const resto = lista.filter((e) => e.dbId !== envio.dbId);
    setItems((xs) => xs.filter((e) => e.dbId !== envio.dbId));
    setHechos((h) => [{ envio, accion }, ...h]);
    setSelId(resto[Math.min(idx, resto.length - 1)]?.dbId ?? "");
    setModal(null);
    toast.show(aviso);
  };

  const aprobarEnDb = async (envio: DbEnvio) => {
    setBusy(true);
    const supabase = createClient();
    const table = envio.clase === "obra" ? "obras" : "avances";
    const { error } = await supabase.from(table).update({ estado: "aprobada" }).eq("id", envio.dbId);
    setBusy(false);
    if (error) {
      toast.show(`Error al aprobar: ${error.message}`);
      return;
    }
    const valor = envio.clase === "obra" ? (VALOR_OBRA[envio.tipo] ?? 0) : VALOR_AVANCE;
    resolverLocal(envio, "Aprobada", `${envio.codigoLabel} aprobada · suma ${pesos(valor)} a ${envio.relevadorNombre}`);
  };

  const rechazarEnDb = async (envio: DbEnvio, motivoId: number | null, motivoTexto: string) => {
    setBusy(true);
    const supabase = createClient();
    const table = envio.clase === "obra" ? "obras" : "avances";
    const { error } = await supabase
      .from(table)
      .update({ estado: "rechazada", motivo_id: motivoId, motivo_texto: motivoTexto })
      .eq("id", envio.dbId);
    setBusy(false);
    if (error) {
      toast.show(`Error al rechazar: ${error.message}`);
      return;
    }
    resolverLocal(envio, "Rechazada", `${envio.codigoLabel} rechazada · ${motivoTexto}`);
  };

  const duplicadaEnDb = async (envio: DbEnvio, obraExistenteId: string) => {
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("obras")
      .update({ estado: "duplicada", duplicada_de: obraExistenteId })
      .eq("id", envio.dbId);
    setBusy(false);
    if (error) {
      toast.show(`Error al marcar duplicada: ${error.message}`);
      return;
    }
    resolverLocal(envio, "Duplicada", `${envio.codigoLabel} marcada como duplicada`);
  };

  const corregirEnDb = async (
    envio: DbEnvio,
    cambios: { tipoId?: number; etapaId?: number; deptoId?: number | null; direccion: string; localidad: string; lat: number; lng: number; tipo: Envio["tipo"]; etapa: Etapa; departamento: Envio["departamento"] },
    aprobar: boolean,
  ) => {
    setBusy(true);
    const supabase = createClient();
    if (envio.clase === "obra") {
      const { error } = await supabase
        .from("obras")
        .update({
          tipo_obra_id: cambios.tipoId,
          etapa_id: cambios.etapaId,
          departamento_id: cambios.deptoId,
          direccion: cambios.direccion,
          localidad: cambios.localidad || null,
          lat: cambios.lat,
          lng: cambios.lng,
          ...(aprobar ? { estado: "aprobada" } : {}),
        })
        .eq("id", envio.dbId);
      setBusy(false);
      if (error) {
        toast.show(`Error al guardar cambios: ${error.message}`);
        return;
      }
    } else {
      const { error } = await supabase
        .from("avances")
        .update({
          etapa_id: cambios.etapaId,
          ...(aprobar ? { estado: "aprobada" } : {}),
        })
        .eq("id", envio.dbId);
      setBusy(false);
      if (error) {
        toast.show(`Error al guardar cambios: ${error.message}`);
        return;
      }
    }

    const updated: DbEnvio = { ...envio, ...cambios };
    setItems((xs) => xs.map((e) => (e.dbId === envio.dbId ? updated : e)));
    if (aprobar) resolverLocal(updated, "Corregida y aprobada", `${envio.codigoLabel} corregida y aprobada`);
    else {
      setModal(null);
      toast.show("Cambios guardados en la base de datos");
    }
  };

  const deshacer = async (r: Resultado) => {
    const supabase = createClient();
    const table = r.envio.clase === "obra" ? "obras" : "avances";
    const { error } = await supabase.from(table).update({ estado: "pendiente" }).eq("id", r.envio.dbId);
    if (error) {
      toast.show(`No se pudo deshacer: ${error.message}`);
      return;
    }
    setHechos((h) => h.filter((x) => x !== r));
    setItems((xs) => [r.envio, ...xs]);
    setSelId(r.envio.dbId);
    toast.show(`Se volvió a poner ${r.envio.codigoLabel} en la cola`);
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
        subtitle="Obras nuevas y avances pendientes de revisión. Solo las aprobadas se ven en el portal y se pagan."
        action={
          <Link href="/acc-adm/obras/nueva" className="inline-flex h-10 items-center gap-2 rounded-full bg-green px-5 text-sm font-semibold text-white hover:bg-green-600">
            Subir obra
          </Link>
        }
      />

      {/* Tanda quincenal */}
      <Card data-tour="moderacion-tanda" className="mb-5 flex flex-col gap-4 p-4 md:flex-row md:items-center md:gap-8 md:p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue"><CalendarClock size={22} /></span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Tanda en revisión</p>
            <p className="font-display text-lg font-bold text-navy">{TANDA.etiqueta}</p>
          </div>
        </div>
        <div className="flex-1">
          <div className="mb-1.5 flex justify-between text-sm">
            <span className="font-semibold text-navy">{resueltas} de {resueltas + items.length} resueltos en esta sesión</span>
            <span className="text-muted">Pendientes actuales: {items.length}</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-surface">
            <div className="h-full rounded-full bg-green transition-all" style={{ width: `${(resueltas / total) * 100}%` }} />
          </div>
        </div>
      </Card>

      <div data-tour="moderacion-filtros" className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Tabs<Filtro> value={filtro} onChange={(f) => { setFiltro(f); setMovilDetalle(false); }} tabs={[
          { id: "todos", label: "Todos", count: counts.todos },
          { id: "obra", label: "Obras nuevas", count: counts.obra },
          { id: "avance", label: "Avances", count: counts.avance },
          { id: "cercanas", label: "Posibles duplicadas", count: counts.cercanas },
        ]} />
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative min-w-0 sm:flex-1 xl:w-56 xl:flex-none">
            <span className="sr-only">Buscar en la cola</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Dirección, código o relevador" className={`${inputClass} h-10 rounded-full pl-9 text-sm`} />
          </label>
          <select value={depto} onChange={(e) => setDepto(e.target.value)} aria-label="Departamento" className={`${inputClass} h-10 rounded-full text-sm sm:!w-auto`}>
            <option value="">Todos los departamentos</option>
            {DEPARTAMENTOS.map((d) => <option key={d}>{d}</option>)}
          </select>
          <select value={orden} onChange={(e) => setOrden(e.target.value as Orden)} aria-label="Orden" className={`${inputClass} h-10 rounded-full text-sm sm:!w-auto`}>
            <option value="recientes">Más nuevos primero</option>
            <option value="antiguos">Más viejos primero</option>
          </select>
        </div>
      </div>

      {loading ? (
        <Card className="p-12 text-center text-muted">Cargando envíos pendientes…</Card>
      ) : items.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 border-dashed px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-green-50 text-green"><Check size={28} /></span>
          <h2 className="text-xl font-bold text-navy">¡Cola al día!</h2>
          <p className="max-w-md text-muted">No quedan obras ni avances pendientes de revisión. Podés ver todas las obras en el catálogo o subir una nueva.</p>
          <Link href="/acc-adm/obras" className="mt-2 font-semibold text-blue hover:underline">Ir a Obras</Link>
        </Card>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
          {/* Lista */}
          <div data-tour="moderacion-lista" className={`${movilDetalle ? "hidden lg:block" : ""}`}>
            {lista.length === 0 ? (
              <Card className="border-dashed p-8 text-center">
                <Inbox className="mx-auto mb-2 text-muted" />
                <p className="font-semibold text-navy">No hay envíos con estos filtros</p>
                <button type="button" className="mt-2 text-sm font-semibold text-blue hover:underline" onClick={() => { setFiltro("todos"); setDepto(""); setQ(""); }}>Limpiar filtros</button>
              </Card>
            ) : (
              <ul className="space-y-2 lg:max-h-[calc(100vh-17rem)] lg:overflow-y-auto lg:pr-1">
                {lista.map((e) => {
                  const on = sel?.dbId === e.dbId;
                  return (
                    <li key={e.dbId}>
                      <button type="button" onClick={() => { setSelId(e.dbId); setMovilDetalle(true); }}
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
                          <span className="block truncate text-xs text-muted">{e.relevadorNombre}</span>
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
            <div data-tour="moderacion-detalle" className={`${movilDetalle ? "" : "hidden lg:block"}`}>
              <button type="button" onClick={() => setMovilDetalle(false)} className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-blue lg:hidden">
                <ArrowLeft size={16} /> Volver a la lista
              </button>
              <Detalle
                key={sel.dbId}
                envio={sel}
                busy={busy}
                onAccion={setModal}
                onAprobar={() => aprobarEnDb(sel)}
                onDescartarCercana={() => {
                  setItems((xs) => xs.map((e) => (e.dbId === sel.dbId ? { ...e, cercana: undefined } : e)));
                  toast.show("Marcada como obra distinta");
                }}
                onToast={(msg) => toast.show(msg)}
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
              <li key={h.envio.dbId} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm">
                <span className="font-semibold text-navy">{h.envio.codigoLabel}</span>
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
          <RechazarModal
            open={modal === "rechazar"}
            envio={sel}
            motivos={catalogos.motivos}
            onClose={() => setModal(null)}
            onConfirm={(motivoId, motivoTexto) => rechazarEnDb(sel, motivoId, motivoTexto)}
          />
          <DuplicadaModal
            open={modal === "duplicada"}
            envio={sel}
            aprobadas={aprobadas}
            onClose={() => setModal(null)}
            onConfirm={(obraId) => duplicadaEnDb(sel, obraId)}
          />
          <CorregirModal
            open={modal === "corregir"}
            envio={sel}
            catalogos={catalogos}
            onClose={() => setModal(null)}
            onSave={(cambios, aprobar) => corregirEnDb(sel, cambios, aprobar)}
          />
        </>
      )}
      {toast.node}
    </>
  );
}

function Detalle({ envio, busy, onAccion, onAprobar, onDescartarCercana, onToast }: {
  envio: DbEnvio; busy: boolean; onAccion: (m: "rechazar" | "duplicada" | "corregir") => void; onAprobar: () => void; onDescartarCercana: () => void; onToast: (msg: string) => void;
}) {
  const [foto, setFoto] = useState(0);
  const valor = envio.clase === "obra" ? (VALOR_OBRA[envio.tipo] ?? 0) : VALOR_AVANCE;

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-4">
        <span className="font-display text-lg font-bold text-navy">{envio.codigoLabel}</span>
        <Badge tone={envio.clase === "obra" ? "blue" : "green"}>{envio.clase === "obra" ? "Obra nueva" : "Avance"}</Badge>
        {envio.sinConexion && <Badge tone="gray"><WifiOff size={12} /> Cargada sin conexión</Badge>}
        <span className="ml-auto text-sm text-muted">Enviada el {envio.fecha}</span>
      </div>

      <div className="grid gap-6 p-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        {/* Fotos */}
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface">
            <Image src={envio.fotos[foto] ?? FALLBACK_FOTO} alt={`Foto ${foto + 1} de ${envio.direccion}`} fill sizes="(min-width: 1280px) 40vw, 100vw" className="object-cover" />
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
          <div className="mt-4 rounded-xl border border-line bg-surface/60 p-3">
            <ObraFotosEditor
              obraId={envio.clase === "obra" ? envio.dbId : (envio.obraId ?? envio.dbId)}
              avanceId={envio.clase === "avance" ? envio.dbId : null}
              onSuccess={onToast}
              onError={onToast}
            />
          </div>
        </div>

        {/* Datos */}
        <div className="space-y-5">
          {envio.cercana && (
            <div className="rounded-xl border border-amber/60 bg-amber-50 p-4">
              <p className="flex items-center gap-2 font-semibold text-navy"><AlertTriangle size={18} className="text-amber" /> Posible obra cercana a {envio.cercana.distancia} m</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => onAccion("duplicada")}><CopyCheck size={15} /> Comparar y marcar duplicada</Button>
                <Button size="sm" variant="ghost" onClick={onDescartarCercana}>Es otra obra</Button>
              </div>
            </div>
          )}

          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <div><dt className="text-muted">Tipo de obra</dt><dd className="font-semibold text-ink">{envio.tipo}</dd></div>
            <div><dt className="text-muted">Etapa</dt><dd>{envio.etapaAnterior ? <span className="flex flex-wrap items-center gap-1 text-sm"><span className="text-muted">{envio.etapaAnterior}</span><ArrowRight size={13} className="text-muted" /><EtapaBadge etapa={envio.etapa} /></span> : <EtapaBadge etapa={envio.etapa} />}</dd></div>
            <div className="col-span-2"><dt className="text-muted">Dirección</dt><dd className="font-semibold text-ink">{envio.direccion}{envio.localidad ? `, ${envio.localidad}` : ""}, {envio.departamento}</dd></div>
            <div><dt className="text-muted">GPS</dt><dd className="flex items-center gap-1 whitespace-nowrap font-mono text-xs text-ink"><MapPin size={13} className="text-blue" /> {envio.gps}</dd></div>
            {envio.cartel && <div><dt className="text-muted">Cartel de obra</dt><dd className="font-semibold text-ink">{envio.cartel}</dd></div>}
            {envio.nota && <div className="col-span-2"><dt className="text-muted">Nota del relevador</dt><dd className="rounded-lg bg-surface px-3 py-2 text-ink">{envio.nota}</dd></div>}
          </dl>

          <MiniMap center={{ x: envio.x, y: envio.y }} pins={[]} className="h-44" />

          <div className="flex items-center gap-3 rounded-xl border border-line p-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue">
              {envio.relevadorNombre.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
            </span>
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-semibold text-navy">{envio.relevadorNombre}</p>
              <p className="text-xs text-muted">Cargado desde la plataforma</p>
            </div>
            <Link href="/acc-adm/relevadores" className="text-sm font-semibold text-blue hover:underline">Ver</Link>
          </div>
        </div>
      </div>

      {/* Acciones */}
      <div data-tour="moderacion-acciones" className="sticky bottom-0 flex flex-col gap-3 border-t border-line bg-white/95 px-5 py-4 backdrop-blur sm:flex-row sm:items-center">
        <p className="text-sm text-muted">Si se aprueba, {envio.relevadorNombre.split(" ")[0]} suma <span className="font-semibold text-navy">{pesos(valor)}</span> {envio.clase === "obra" ? `(${envio.tipo})` : "(avance)"}</p>
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          <Button variant="ghost" size="md" disabled={busy} className="!text-danger hover:!bg-[#fdeaea]" onClick={() => onAccion("rechazar")}><Ban size={17} /> Rechazar</Button>
          {envio.clase === "obra" && <Button variant="outline" disabled={busy} onClick={() => onAccion("duplicada")}><CopyCheck size={17} /> Duplicada</Button>}
          <Button variant="outline" disabled={busy} onClick={() => onAccion("corregir")}><Pencil size={16} /> Corregir</Button>
          <Button disabled={busy} onClick={onAprobar}><Check size={18} /> Aprobar</Button>
        </div>
      </div>
    </Card>
  );
}

function RechazarModal({ open, envio, motivos, onClose, onConfirm }: {
  open: boolean; envio: DbEnvio; motivos: { id: number; nombre: string }[]; onClose: () => void; onConfirm: (motivoId: number | null, motivoTexto: string) => void;
}) {
  const lista = motivos.length > 0 ? motivos : MOTIVOS_RECHAZO.map((m, i) => ({ id: i + 1, nombre: m }));
  const [motivoId, setMotivoId] = useState<number>(lista[0]?.id ?? 1);
  const [detalle, setDetalle] = useState("");
  const selMotivo = lista.find((m) => m.id === motivoId) ?? lista[0];
  const otro = selMotivo?.nombre === "Otro motivo";
  const ok = !otro || detalle.trim().length > 3;

  return (
    <Modal open={open} onClose={onClose} title={`Rechazar ${envio.codigoLabel}`}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button className="!bg-danger hover:!bg-[#b92f2f]" disabled={!ok} onClick={() => onConfirm(motivos.length ? motivoId : null, otro ? detalle.trim() : selMotivo.nombre)}>Rechazar envío</Button>
      </>}>
      <p className="mb-4 text-sm text-muted">El relevador ve el motivo en Mis relevamientos. Un envío rechazado no se paga.</p>
      <fieldset className="space-y-2">
        <legend className={labelClass}>Motivo</legend>
        {lista.map((m) => (
          <label key={m.id} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${motivoId === m.id ? "border-blue bg-blue-50 font-semibold text-navy" : "border-line hover:bg-surface"}`}>
            <input type="radio" name="motivo" checked={motivoId === m.id} onChange={() => setMotivoId(m.id)} className="accent-[#01559a]" /> {m.nombre}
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

function DuplicadaModal({ open, envio, aprobadas, onClose, onConfirm }: {
  open: boolean; envio: DbEnvio; aprobadas: ObraAprobadaRef[]; onClose: () => void; onConfirm: (obraId: string) => void;
}) {
  const [obraId, setObraId] = useState(aprobadas[0]?.id ?? "");
  const obra = aprobadas.find((o) => o.id === obraId) ?? aprobadas[0];

  return (
    <Modal open={open} onClose={onClose} wide title={`Marcar ${envio.codigoLabel} como duplicada`}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button variant="secondary" disabled={!obra} onClick={() => obra && onConfirm(obra.id)}>Confirmar duplicada</Button>
      </>}>
      {aprobadas.length === 0 ? (
        <p className="text-sm text-muted">Todavía no hay otras obras aprobadas para asociar como original.</p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <p className={labelClass}>1. Elegí la obra existente</p>
            <ul className="max-h-64 space-y-2 overflow-y-auto">
              {aprobadas.map((o) => (
                <li key={o.id}>
                  <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-2.5 text-sm ${obra?.id === o.id ? "border-blue bg-blue-50" : "border-line hover:bg-surface"}`}>
                    <input type="radio" name="obra" checked={obra?.id === o.id} onChange={() => setObraId(o.id)} className="accent-[#01559a]" />
                    <Image src={o.foto} alt="" width={44} height={44} className="size-11 rounded-lg object-cover" />
                    <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-navy">{o.codigo ?? "Obra"} · {o.direccion}</span><span className="text-xs text-muted">{o.tipo} · {o.etapa}</span></span>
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
                  <div className="relative aspect-square overflow-hidden rounded-lg"><Image src={obra.foto} alt={`Obra ${obra.codigo ?? ""}`} fill sizes="200px" className="object-cover" /></div>
                  <figcaption className="mt-1 text-xs text-muted">{obra.codigo ?? "Obra"} · {obra.registrada}</figcaption>
                </figure>
              )}
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

function CorregirModal({ open, envio, catalogos, onClose, onSave }: {
  open: boolean;
  envio: DbEnvio;
  catalogos: { tipos: { id: number; nombre: string }[]; etapas: { id: number; nombre: string }[]; deptos: { id: number; nombre: string }[] };
  onClose: () => void;
  onSave: (
    c: { tipoId?: number; etapaId?: number; deptoId?: number | null; direccion: string; localidad: string; lat: number; lng: number; tipo: Envio["tipo"]; etapa: Etapa; departamento: Envio["departamento"] },
    aprobar: boolean,
  ) => void;
}) {
  const tiposLista = catalogos.tipos.length ? catalogos.tipos : TIPOS_OBRA.map((nombre, i) => ({ id: i + 1, nombre }));
  const etapasLista = catalogos.etapas.length ? catalogos.etapas : ETAPAS.map((nombre, i) => ({ id: i + 1, nombre }));
  const deptosLista = catalogos.deptos.length ? catalogos.deptos : DEPARTAMENTOS.map((nombre, i) => ({ id: i + 1, nombre }));

  const [tipoId, setTipoId] = useState<number>(envio.tipoId ?? tiposLista.find((t) => t.nombre === envio.tipo)?.id ?? 1);
  const [etapaId, setEtapaId] = useState<number>(envio.etapaId ?? etapasLista.find((e) => e.nombre === envio.etapa)?.id ?? 1);
  const [deptoId, setDeptoId] = useState<number>(envio.deptoId ?? deptosLista.find((d) => d.nombre === envio.departamento)?.id ?? 1);
  const [direccion, setDireccion] = useState(envio.direccion);
  const [localidad, setLocalidad] = useState(envio.localidad);
  const [lat, setLat] = useState(envio.lat);
  const [lng, setLng] = useState(envio.lng);

  const handleUbicacion = (u: UbicacionSeleccionada) => {
    setLat(u.lat);
    setLng(u.lng);
    if (u.direccion) setDireccion(u.direccion);
    if (u.localidad) setLocalidad(u.localidad);
    if (u.departamento && deptosLista.length > 0) {
      const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const target = norm(u.departamento);
      const match = deptosLista.find((d) => target.includes(norm(d.nombre)) || norm(d.nombre).includes(target));
      if (match) setDeptoId(match.id);
    }
  };

  const buildCambios = () => ({
    tipoId,
    etapaId,
    deptoId,
    direccion,
    localidad,
    lat,
    lng,
    tipo: (tiposLista.find((t) => t.id === tipoId)?.nombre ?? envio.tipo) as Envio["tipo"],
    etapa: (etapasLista.find((e) => e.id === etapaId)?.nombre ?? envio.etapa) as Etapa,
    departamento: (deptosLista.find((d) => d.id === deptoId)?.nombre ?? envio.departamento) as Envio["departamento"],
  });

  return (
    <Modal open={open} onClose={onClose} wide title={`Corregir ${envio.codigoLabel}`}
      footer={<>
        <Button variant="ghost" onClick={() => onSave(buildCambios(), false)}>Solo guardar</Button>
        <Button onClick={() => onSave(buildCambios(), true)}><Check size={17} /> Guardar y aprobar</Button>
      </>}>
      <p className="mb-4 text-sm text-muted">Corregí los datos o la ubicación en el mapa antes de aprobar. Los cambios se guardan directamente en Supabase.</p>
      {envio.clase === "obra" && (
        <div className="mb-4">
          <MapaUbicacionPicker lat={lat} lng={lng} onSelect={handleUbicacion} />
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={envio.clase === "avance" ? "opacity-60" : ""}>
          <span className={labelClass}>Tipo de obra</span>
          <select value={tipoId} disabled={envio.clase === "avance"} onChange={(e) => setTipoId(Number(e.target.value))} className={inputClass}>
            {tiposLista.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
          </select>
        </label>
        <label>
          <span className={labelClass}>Etapa</span>
          <select value={etapaId} onChange={(e) => setEtapaId(Number(e.target.value))} className={inputClass}>
            {etapasLista.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
          </select>
        </label>
        <label className="sm:col-span-2">
          <span className={labelClass}>Dirección</span>
          <input value={direccion} disabled={envio.clase === "avance"} onChange={(e) => setDireccion(e.target.value)} className={inputClass} />
        </label>
        <label>
          <span className={labelClass}>Departamento</span>
          <select value={deptoId} disabled={envio.clase === "avance"} onChange={(e) => setDeptoId(Number(e.target.value))} className={inputClass}>
            {deptosLista.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
          </select>
        </label>
        <label>
          <span className={labelClass}>Localidad</span>
          <input value={localidad} disabled={envio.clase === "avance"} onChange={(e) => setLocalidad(e.target.value)} className={inputClass} />
        </label>
      </div>
      {envio.clase === "avance" && <p className="mt-3 text-xs text-muted">En un avance solo se corrige la etapa.</p>}
    </Modal>
  );
}
