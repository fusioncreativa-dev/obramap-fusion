"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Ban, HardHat, Pencil, Search, ShieldOff } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { Modal, Tabs, useToast, inputClass, labelClass } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import { PLAN_LABEL } from "@admin/lib/data";
import { createClient } from "@/lib/supabase/client";

type Tab = "todos" | "bloqueados";
type TipoCuentaDb = "publico" | "profesional" | "empresa" | "organismo";
type EstadoCuentaDb = "activo" | "verificacion" | "bloqueado";
type PlanDb = "basico" | "plus" | "premium";

type UsuarioRow = {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  tipoDb: TipoCuentaDb;
  tipoLabel: string;
  estado: EstadoCuentaDb;
  motivoBloqueo?: string;
  relevador: boolean;
  plan: PlanDb;
  via: string;
  registro: string;
  ultima: string;
};

const TIPO_LABEL: Record<TipoCuentaDb, string> = {
  publico: "Público general",
  profesional: "Profesional",
  empresa: "Empresa desarrolladora",
  organismo: "Organismo",
};

const ESTADO: Record<EstadoCuentaDb, { label: string; tone: "green" | "amber" | "gray" }> = {
  activo: { label: "Activo", tone: "green" },
  verificacion: { label: "En verificación", tone: "amber" },
  bloqueado: { label: "Bloqueado", tone: "gray" },
};

const fmtFecha = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—";

export function UsuariosManager() {
  const [lista, setLista] = useState<UsuarioRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("todos");
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState<"" | TipoCuentaDb>("");
  const [plan, setPlan] = useState<"" | PlanDb>("");
  const [soloRelevadores, setSoloRelevadores] = useState(false);
  const [ver, setVer] = useState<UsuarioRow | null>(null);
  const [editar, setEditar] = useState<UsuarioRow | null>(null);
  const [bloquear, setBloquear] = useState<UsuarioRow | null>(null);
  const toast = useToast();

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const [perfRes, susRes] = await Promise.all([
        supabase
          .from("perfiles")
          .select("id, nombre, email, telefono, tipo_cuenta, estado, motivo_bloqueo, proveedor, es_relevador, creado_en, ultima_conexion")
          .order("creado_en", { ascending: false }),
        supabase
          .from("suscripciones")
          .select("perfil_id, plan, estado")
          .in("estado", ["activa", "cancela"]),
      ]);

      if (perfRes.error) {
        toast.show(`Error al cargar usuarios: ${perfRes.error.message}`);
        setLoading(false);
        return;
      }

      const planMap = new Map<string, PlanDb>();
      for (const s of susRes.data ?? []) {
        planMap.set(s.perfil_id, s.plan as PlanDb);
      }

      setLista(
        (perfRes.data ?? []).map((p) => {
          const tc = (p.tipo_cuenta ?? "publico") as TipoCuentaDb;
          return {
            id: p.id,
            nombre: p.nombre || p.email,
            email: p.email,
            telefono: p.telefono ?? "",
            tipoDb: tc,
            tipoLabel: TIPO_LABEL[tc],
            estado: (p.estado ?? "activo") as EstadoCuentaDb,
            motivoBloqueo: p.motivo_bloqueo ?? undefined,
            relevador: p.es_relevador,
            plan: planMap.get(p.id) ?? "basico",
            via: p.proveedor === "google" ? "Google" : "Email",
            registro: fmtFecha(p.creado_en),
            ultima: p.ultima_conexion ? fmtFecha(p.ultima_conexion) : "—",
          };
        }),
      );
      setLoading(false);
    };
    load();
  }, [toast]);

  const filas = useMemo(
    () =>
      lista.filter(
        (u) =>
          (tab === "todos" || u.estado === "bloqueado") &&
          (!tipo || u.tipoDb === tipo) &&
          (!plan || u.plan === plan) &&
          (!soloRelevadores || u.relevador) &&
          (!q || `${u.nombre} ${u.email} ${u.id}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [lista, tab, tipo, plan, soloRelevadores, q],
  );

  const desbloquear = async (u: UsuarioRow) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("perfiles")
      .update({ estado: "activo", motivo_bloqueo: null })
      .eq("id", u.id);
    if (error) {
      toast.show(`Error: ${error.message}`);
      return;
    }
    setLista((xs) => xs.map((x) => (x.id === u.id ? { ...x, estado: "activo", motivoBloqueo: undefined } : x)));
    setVer(null);
    toast.show(`${u.nombre} fue desbloqueado`);
  };

  const bloquearUsuario = async (u: UsuarioRow, motivo: string) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("perfiles")
      .update({ estado: "bloqueado", motivo_bloqueo: motivo })
      .eq("id", u.id);
    if (error) {
      toast.show(`Error: ${error.message}`);
      return;
    }
    setLista((xs) => xs.map((x) => (x.id === u.id ? { ...x, estado: "bloqueado", motivoBloqueo: motivo } : x)));
    setBloquear(null);
    toast.show(`${u.nombre} fue bloqueado`);
  };

  const guardarEdicion = async (
    u: UsuarioRow,
    cambios: { nombre: string; telefono: string; tipoDb: TipoCuentaDb; estado: EstadoCuentaDb; relevador: boolean },
  ) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("perfiles")
      .update({
        nombre: cambios.nombre.trim(),
        telefono: cambios.telefono.trim() || null,
        tipo_cuenta: cambios.tipoDb,
        estado: cambios.estado,
        es_relevador: cambios.relevador,
      })
      .eq("id", u.id);

    if (error) {
      toast.show(`Error al guardar: ${error.message}`);
      return false;
    }

    setLista((xs) =>
      xs.map((x) =>
        x.id === u.id
          ? {
              ...x,
              nombre: cambios.nombre.trim(),
              telefono: cambios.telefono.trim(),
              tipoDb: cambios.tipoDb,
              tipoLabel: TIPO_LABEL[cambios.tipoDb],
              estado: cambios.estado,
              relevador: cambios.relevador,
            }
          : x,
      ),
    );
    setEditar(null);
    toast.show(`Datos de ${cambios.nombre.trim()} actualizados`);
    return true;
  };

  return (
    <>
      <PageHeader title="Usuarios y bloqueos" subtitle="Todas las cuentas del portal y de la app. Podés editar sus datos, cambiar su estado o bloquearlas." />

      <div data-tour="usuarios-filtros" className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Tabs<Tab> value={tab} onChange={setTab} tabs={[
          { id: "todos", label: "Todos", count: lista.length },
          { id: "bloqueados", label: "Bloqueados", count: lista.filter((u) => u.estado === "bloqueado").length },
        ]} />
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <label className="relative min-w-0 sm:w-64">
            <span className="sr-only">Buscar usuario</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre o email" className={`${inputClass} h-10 rounded-full pl-9 text-sm`} />
          </label>
          <select aria-label="Tipo de cuenta" value={tipo} onChange={(e) => setTipo(e.target.value as "" | TipoCuentaDb)} className={`${inputClass} h-10 rounded-full text-sm sm:!w-auto`}>
            <option value="">Todos los tipos</option>
            {(Object.keys(TIPO_LABEL) as TipoCuentaDb[]).map((k) => (
              <option key={k} value={k}>{TIPO_LABEL[k]}</option>
            ))}
          </select>
          <select aria-label="Plan" value={plan} onChange={(e) => setPlan(e.target.value as "" | PlanDb)} className={`${inputClass} h-10 rounded-full text-sm sm:!w-auto`}>
            <option value="">Todos los planes</option><option value="basico">Básico</option><option value="plus">Plus</option><option value="premium">Premium</option>
          </select>
          <label className="flex items-center gap-2 px-1 text-sm font-medium text-navy">
            <input type="checkbox" checked={soloRelevadores} onChange={(e) => setSoloRelevadores(e.target.checked)} className="size-4 accent-[#01559a]" /> Solo relevadores
          </label>
        </div>
      </div>

      <Card data-tour="usuarios-tabla" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Usuario</th>
                <th className="px-3 py-3 font-semibold">Tipo de cuenta</th>
                <th className="px-3 py-3 font-semibold">Plan</th>
                <th className="px-3 py-3 font-semibold">Estado</th>
                <th className="px-3 py-3 font-semibold">Alta</th>
                <th className="px-5 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-muted">Cargando usuarios…</td></tr>
              ) : filas.map((u) => (
                <tr key={u.id} className="hover:bg-surface/60">
                  <td className="px-5 py-3">
                    <button type="button" onClick={() => setVer(u)} className="flex items-center gap-3 text-left">
                      <span className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${u.estado === "bloqueado" ? "bg-[#fdeaea] text-danger" : "bg-blue-50 text-blue"}`}>
                        {u.nombre.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-semibold text-navy hover:underline">{u.nombre}</span>
                        <span className="block truncate text-xs text-muted">{u.email}</span>
                      </span>
                    </button>
                  </td>
                  <td className="px-3 py-3">
                    <span className="text-ink">{u.tipoLabel}</span>
                    {u.relevador && <Badge tone="blue" className="ml-1.5 !px-2 !py-0.5 text-[11px]"><HardHat size={11} /> Relevador</Badge>}
                  </td>
                  <td className="px-3 py-3 text-ink">{PLAN_LABEL[u.plan]}</td>
                  <td className="px-3 py-3"><Badge tone={ESTADO[u.estado].tone}>{ESTADO[u.estado].label}</Badge></td>
                  <td className="whitespace-nowrap px-3 py-3 text-muted">{u.registro}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <Button data-tour="usuarios-editar-btn" size="sm" variant="ghost" onClick={() => setEditar(u)}><Pencil size={14} /> Editar</Button>
                      {u.estado === "bloqueado"
                        ? <Button size="sm" variant="outline" onClick={() => desbloquear(u)}><ShieldOff size={14} /> Desbloquear</Button>
                        : <Button size="sm" variant="ghost" className="!text-danger hover:!bg-[#fdeaea]" onClick={() => setBloquear(u)}><Ban size={14} /> Bloquear</Button>}
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && filas.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-muted">
                    No hay usuarios con estos filtros.{" "}
                    <button type="button" className="font-semibold text-blue hover:underline" onClick={() => { setQ(""); setTipo(""); setPlan(""); setSoloRelevadores(false); }}>
                      Limpiar filtros
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={!!ver} onClose={() => setVer(null)} title={ver?.nombre ?? ""}
        footer={ver && (
          <>
            <Button variant="outline" onClick={() => { setEditar(ver); setVer(null); }}><Pencil size={15} /> Editar</Button>
            {ver.estado === "bloqueado"
              ? <Button variant="outline" onClick={() => desbloquear(ver)}><ShieldOff size={15} /> Desbloquear</Button>
              : <Button variant="ghost" className="!text-danger hover:!bg-[#fdeaea]" onClick={() => { setBloquear(ver); setVer(null); }}><Ban size={15} /> Bloquear</Button>}
          </>
        )}>
        {ver && (
          <>
            {ver.motivoBloqueo && <p className="mb-4 rounded-xl bg-[#fdeaea] px-3.5 py-3 text-sm text-ink"><b className="text-danger">Bloqueado:</b> {ver.motivoBloqueo}</p>}
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="col-span-2"><dt className="text-muted">Email</dt><dd className="font-semibold text-ink [overflow-wrap:anywhere]">{ver.email}</dd></div>
              <div><dt className="text-muted">Teléfono</dt><dd className="font-semibold text-ink">{ver.telefono || "—"}</dd></div>
              <div><dt className="text-muted">Tipo de cuenta</dt><dd className="font-semibold text-ink">{ver.tipoLabel}{ver.relevador ? " + Relevador" : ""}</dd></div>
              <div><dt className="text-muted">Plan</dt><dd className="font-semibold text-ink">{PLAN_LABEL[ver.plan]}</dd></div>
              <div><dt className="text-muted">Ingresa con</dt><dd className="font-semibold text-ink">{ver.via}</dd></div>
              <div><dt className="text-muted">Registro</dt><dd className="font-semibold text-ink">{ver.registro}</dd></div>
              <div><dt className="text-muted">Última actividad</dt><dd className="font-semibold text-ink">{ver.ultima}</dd></div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
              {ver.relevador && <Link href="/acc-adm/relevadores" className="text-blue hover:underline">Ver como relevador</Link>}
              {ver.plan !== "basico" && <Link href="/acc-adm/suscriptores" className="text-blue hover:underline">Ver suscripción</Link>}
              {ver.estado === "verificacion" && <Link href="/acc-adm/verificaciones" className="text-blue hover:underline">Ir a la verificación</Link>}
            </div>
          </>
        )}
      </Modal>

      <EditarUsuarioModal
        key={editar?.id ?? "no-edit"}
        u={editar}
        onClose={() => setEditar(null)}
        onSave={guardarEdicion}
      />

      <BloquearModal
        key={bloquear?.id ?? "no"}
        u={bloquear}
        onClose={() => setBloquear(null)}
        onConfirm={bloquearUsuario}
      />
      {toast.node}
    </>
  );
}

function EditarUsuarioModal({
  u,
  onClose,
  onSave,
}: {
  u: UsuarioRow | null;
  onClose: () => void;
  onSave: (u: UsuarioRow, c: { nombre: string; telefono: string; tipoDb: TipoCuentaDb; estado: EstadoCuentaDb; relevador: boolean }) => Promise<boolean>;
}) {
  const [nombre, setNombre] = useState(u?.nombre ?? "");
  const [telefono, setTelefono] = useState(u?.telefono ?? "");
  const [tipoDb, setTipoDb] = useState<TipoCuentaDb>(u?.tipoDb ?? "publico");
  const [estado, setEstado] = useState<EstadoCuentaDb>(u?.estado ?? "activo");
  const [relevador, setRelevador] = useState(u?.relevador ?? false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!u || !nombre.trim()) return;
    setSaving(true);
    await onSave(u, { nombre, telefono, tipoDb, estado, relevador });
    setSaving(false);
  };

  return (
    <Modal open={!!u} onClose={onClose} title={`Editar a ${u?.nombre ?? ""}`}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button disabled={!nombre.trim() || saving} onClick={handleSave}>{saving ? "Guardando…" : "Guardar cambios"}</Button>
      </>}>
      <div className="space-y-4">
        <label className="block">
          <span className={labelClass}>Nombre y apellido</span>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} className={inputClass} />
        </label>
        <label className="block">
          <span className={labelClass}>Teléfono</span>
          <input value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="+54 9 261..." className={inputClass} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelClass}>Tipo de cuenta</span>
            <select value={tipoDb} onChange={(e) => setTipoDb(e.target.value as TipoCuentaDb)} className={inputClass}>
              {(Object.keys(TIPO_LABEL) as TipoCuentaDb[]).map((k) => (
                <option key={k} value={k}>{TIPO_LABEL[k]}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={labelClass}>Estado</span>
            <select value={estado} onChange={(e) => setEstado(e.target.value as EstadoCuentaDb)} className={inputClass}>
              <option value="activo">Activo</option>
              <option value="verificacion">En verificación</option>
              <option value="bloqueado">Bloqueado</option>
            </select>
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-navy">
          <input type="checkbox" checked={relevador} onChange={(e) => setRelevador(e.target.checked)} className="size-4 accent-[#01559a]" />
          Tiene rol de relevador
        </label>
      </div>
    </Modal>
  );
}

function BloquearModal({ u, onClose, onConfirm }: { u: UsuarioRow | null; onClose: () => void; onConfirm: (u: UsuarioRow, m: string) => void }) {
  const [m, setM] = useState("");
  return (
    <Modal open={!!u} onClose={onClose} title={`Bloquear a ${u?.nombre ?? ""}`}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button className="!bg-danger hover:!bg-[#b92f2f]" disabled={m.trim().length < 4} onClick={() => u && onConfirm(u, m.trim())}>Bloquear</Button>
      </>}>
      <p className="mb-4 text-sm text-muted">
        No va a poder ingresar al portal ni a la app.{u?.plan !== "basico" ? " Su suscripción se pausa mientras esté bloqueado." : ""}{u?.relevador ? " Tampoco puede cargar obras." : ""}
      </p>
      <label className="block">
        <span className={labelClass}>Motivo (obligatorio, queda registrado)</span>
        <textarea rows={3} value={m} onChange={(e) => setM(e.target.value)} placeholder="Ej.: publica datos falsos en su perfil." className={`${inputClass} h-auto py-2.5`} />
      </label>
    </Modal>
  );
}
