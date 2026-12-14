"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Lock, Pause, Pencil, Play, ShieldCheck, UserPlus } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { Modal, useToast, inputClass, labelClass } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import { ROL_LABEL, useRol, type Rol } from "@admin/components/role";
import { createClient } from "@/lib/supabase/client";

type AdminRow = {
  id: string;
  nombre: string;
  email: string;
  rol: Rol;
  estado: "activo" | "invitado" | "suspendido";
  alta: string;
  ultima: string;
};

const ESTADO: Record<AdminRow["estado"], { label: string; tone: "green" | "amber" | "gray" }> = {
  activo: { label: "Activo", tone: "green" },
  invitado: { label: "Invitación enviada", tone: "amber" },
  suspendido: { label: "Suspendido", tone: "gray" },
};

const fmtFecha = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—";

export function AdministradoresManager() {
  const { rol, admin: currentAdmin, loading: rolLoading } = useRol();
  const [lista, setLista] = useState<AdminRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [alta, setAlta] = useState(false);
  const [editarAdmin, setEditarAdmin] = useState<AdminRow | null>(null);
  const [cambioRol, setCambioRol] = useState<AdminRow | null>(null);
  const toast = useToast();

  useEffect(() => {
    if (rolLoading || rol !== "super") {
      setLoading(false);
      return;
    }
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("perfiles")
        .select("id, nombre, email, rol_admin, estado_admin, creado_en, ultima_conexion")
        .not("rol_admin", "is", null)
        .order("creado_en", { ascending: true });

      if (data) {
        setLista(
          data.map((p) => ({
            id: p.id,
            nombre: p.nombre || p.email,
            email: p.email,
            rol: p.rol_admin === "super_admin" ? "super" : "admin",
            estado: (p.estado_admin ?? "activo") as AdminRow["estado"],
            alta: fmtFecha(p.creado_en),
            ultima: p.ultima_conexion ? fmtFecha(p.ultima_conexion) : "Todavía no ingresó",
          })),
        );
      }
      setLoading(false);
    };
    load();
  }, [rol, rolLoading]);

  if (!rolLoading && rol !== "super") {
    return (
      <Card className="mx-auto mt-10 flex max-w-lg flex-col items-center gap-3 px-6 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-navy text-white"><Lock size={20} /></span>
        <h1 className="text-xl font-bold text-navy">Solo para el Super administrador</h1>
        <p className="text-muted">Los administradores pueden hacer todo menos crear o editar otros administradores.</p>
        <Link href="/acc-adm" className="font-semibold text-blue hover:underline">Volver al inicio</Link>
      </Card>
    );
  }

  const supers = lista.filter((a) => a.rol === "super" && a.estado === "activo").length;
  const esYo = (a: AdminRow) => a.id === currentAdmin?.id;

  const actualizarEnDB = async (id: string, patch: { nombre?: string; rol?: Rol; estado?: AdminRow["estado"] }, okMsg: string) => {
    const supabase = createClient();
    const dbPatch: { nombre?: string; rol_admin?: "super_admin" | "admin"; estado_admin?: "activo" | "invitado" | "suspendido" } = {};
    if (patch.nombre !== undefined) dbPatch.nombre = patch.nombre;
    if (patch.rol) dbPatch.rol_admin = patch.rol === "super" ? "super_admin" : "admin";
    if (patch.estado) dbPatch.estado_admin = patch.estado;

    const { error } = await supabase.from("perfiles").update(dbPatch).eq("id", id);
    if (error) {
      toast.show(`Error: ${error.message}`);
      return;
    }
    setLista((xs) => xs.map((a) => (a.id === id ? { ...a, ...patch } : a)));
    toast.show(okMsg);
  };

  return (
    <>
      <PageHeader
        title="Administradores"
        subtitle="Equipo de Inversiones Mendoza con acceso al administrador. El Super administrador hace todo y crea administradores; los Administradores, todo menos eso."
        action={<Button onClick={() => setAlta(true)}><UserPlus size={17} /> Nuevo administrador</Button>}
      />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Persona</th>
                <th className="px-3 py-3 font-semibold">Rol</th>
                <th className="px-3 py-3 font-semibold">Estado</th>
                <th className="px-3 py-3 font-semibold">Último ingreso</th>
                <th className="px-5 py-3"><span className="sr-only">Acciones</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading ? (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-muted">Cargando administradores…</td></tr>
              ) : lista.map((a) => (
                <tr key={a.id} className="hover:bg-surface/60">
                  <td className="px-5 py-3">
                    <span className="flex items-center gap-3">
                      <span className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${a.rol === "super" ? "bg-navy text-white" : "bg-blue-50 text-blue"}`}>
                        {a.nombre.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-semibold text-navy">{a.nombre}{esYo(a) && <span className="font-normal text-muted"> (vos)</span>}</span>
                        <span className="block truncate text-xs text-muted">{a.email}</span>
                      </span>
                    </span>
                  </td>
                  <td className="px-3 py-3"><Badge tone={a.rol === "super" ? "navy" : "blue"}>{a.rol === "super" && <ShieldCheck size={12} />}{ROL_LABEL[a.rol]}</Badge></td>
                  <td className="px-3 py-3"><Badge tone={ESTADO[a.estado].tone}>{ESTADO[a.estado].label}</Badge></td>
                  <td className="whitespace-nowrap px-3 py-3 text-muted">{a.ultima}<span className="block text-xs">Alta {a.alta}</span></td>
                  <td className="whitespace-nowrap px-5 py-3">
                    {esYo(a) ? <span className="block text-right text-xs text-muted">No podés editarte</span> : (
                      <div className="flex justify-end gap-1">
                        <Button size="sm" variant="ghost" onClick={() => setEditarAdmin(a)}><Pencil size={14} /> Editar</Button>
                        <Button size="sm" variant="ghost" onClick={() => setCambioRol(a)}>Cambiar rol</Button>
                        {a.estado === "suspendido"
                          ? <Button size="sm" variant="outline" onClick={() => actualizarEnDB(a.id, { estado: "activo" }, `${a.nombre} puede volver a ingresar`)}><Play size={14} /> Reactivar</Button>
                          : a.estado === "activo" && (
                            <Button size="sm" variant="ghost" className="!text-danger hover:!bg-[#fdeaea]" disabled={a.rol === "super" && supers <= 1}
                              onClick={() => actualizarEnDB(a.id, { estado: "suspendido" }, `${a.nombre} ya no puede ingresar`)}>
                              <Pause size={14} /> Suspender
                            </Button>
                          )}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-line px-5 py-3 text-xs text-muted">Siempre tiene que quedar al menos un Super administrador activo.</p>
      </Card>

      <AltaModal
        key={alta ? "abierto" : "cerrado"}
        open={alta}
        existentes={lista.map((a) => a.email.toLowerCase())}
        onClose={() => setAlta(false)}
        onConfirm={(a) => {
          setLista((xs) => [...xs, a]);
          setAlta(false);
          toast.show(`Administrador ${a.nombre} creado y activado`);
        }}
      />

      <EditarAdminModal
        key={editarAdmin?.id ?? "no-edit-adm"}
        admin={editarAdmin}
        onClose={() => setEditarAdmin(null)}
        onSave={async (id, nombre, nextRol) => {
          await actualizarEnDB(id, { nombre, rol: nextRol }, `Datos de ${nombre} actualizados`);
          setEditarAdmin(null);
        }}
      />

      <Modal open={!!cambioRol} onClose={() => setCambioRol(null)} title={`Rol de ${cambioRol?.nombre ?? ""}`}
        footer={<Button variant="ghost" onClick={() => setCambioRol(null)}>Cerrar</Button>}>
        {cambioRol && (
          <div className="space-y-2">
            {(["admin", "super"] as const).map((r) => (
              <button key={r} type="button" onClick={() => { actualizarEnDB(cambioRol.id, { rol: r }, `${cambioRol.nombre} ahora es ${ROL_LABEL[r]}`); setCambioRol(null); }}
                className={`flex w-full gap-3 rounded-xl border p-3 text-left text-sm ${cambioRol.rol === r ? "border-blue bg-blue-50" : "border-line hover:bg-surface"}`}>
                <span><span className="block font-semibold text-navy">{ROL_LABEL[r]}</span><span className="text-muted">{r === "super" ? "Todo, incluido crear y editar administradores." : "Todo menos crear o editar administradores."}</span></span>
              </button>
            ))}
          </div>
        )}
      </Modal>
      {toast.node}
    </>
  );
}

function EditarAdminModal({
  admin,
  onClose,
  onSave,
}: {
  admin: AdminRow | null;
  onClose: () => void;
  onSave: (id: string, nombre: string, rol: Rol) => Promise<void>;
}) {
  const [nombre, setNombre] = useState(admin?.nombre ?? "");
  const [rol, setRol] = useState<Rol>(admin?.rol ?? "admin");
  const [saving, setSaving] = useState(false);

  const guardar = async () => {
    if (!admin || !nombre.trim()) return;
    setSaving(true);
    await onSave(admin.id, nombre.trim(), rol);
    setSaving(false);
  };

  return (
    <Modal open={!!admin} onClose={onClose} title={`Editar a ${admin?.nombre ?? ""}`}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button disabled={!nombre.trim() || saving} onClick={guardar}>{saving ? "Guardando…" : "Guardar cambios"}</Button>
      </>}>
      <div className="space-y-4">
        <label className="block">
          <span className={labelClass}>Nombre y apellido</span>
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} className={inputClass} />
        </label>
        <fieldset className="space-y-2">
          <legend className={labelClass}>Rol</legend>
          {(["admin", "super"] as const).map((r) => (
            <label key={r} className={`flex cursor-pointer gap-3 rounded-xl border p-3 text-sm ${rol === r ? "border-blue bg-blue-50" : "border-line"}`}>
              <input type="radio" checked={rol === r} onChange={() => setRol(r)} className="mt-0.5 accent-[#01559a]" />
              <span><span className="block font-semibold text-navy">{ROL_LABEL[r]}</span><span className="text-muted">{r === "super" ? "Todo, incluido crear y editar administradores." : "Todo menos crear o editar administradores."}</span></span>
            </label>
          ))}
        </fieldset>
      </div>
    </Modal>
  );
}

function AltaModal({ open, existentes, onClose, onConfirm }: { open: boolean; existentes: string[]; onClose: () => void; onConfirm: (a: AdminRow) => void }) {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rol, setRol] = useState<Rol>("admin");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  const repetido = existentes.includes(email.trim().toLowerCase());

  const crear = async () => {
    setError("");
    setSaving(true);
    const res = await fetch("/api/admin/administradores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, email, password, rol }),
    });
    const json = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(json.error ?? "No se pudo crear el administrador");
      return;
    }
    const p = json.admin;
    onConfirm({
      id: p.id,
      nombre: p.nombre,
      email: p.email,
      rol: p.rol_admin === "super_admin" ? "super" : "admin",
      estado: p.estado_admin ?? "activo",
      alta: fmtFecha(p.creado_en),
      ultima: p.ultima_conexion ? fmtFecha(p.ultima_conexion) : "Todavía no ingresó",
    });
  };

  return (
    <Modal open={open} onClose={onClose} title="Nuevo administrador"
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button disabled={!nombre.trim() || !emailOk || repetido || password.length < 8 || saving} onClick={crear}>
          <UserPlus size={16} /> {saving ? "Creando…" : "Crear administrador"}
        </Button>
      </>}>
      <p className="mb-4 text-sm text-muted">Crea la cuenta en Supabase Auth y le asigna el rol de administrador al instante. Si el email ya estaba registrado en el portal, lo promueve.</p>
      <div className="space-y-4">
        <label className="block"><span className={labelClass}>Nombre y apellido</span><input value={nombre} onChange={(e) => setNombre(e.target.value)} className={inputClass} /></label>
        <label className="block">
          <span className={labelClass}>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nombre@inversionesmendoza.com.ar" className={inputClass} />
          {repetido && <span className="mt-1 block text-xs font-semibold text-danger">Ese email ya tiene acceso.</span>}
        </label>
        <label className="block">
          <span className={labelClass}>Contraseña inicial (mínimo 8 caracteres)</span>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Contraseña temporal" className={inputClass} />
        </label>
        <fieldset className="space-y-2">
          <legend className={labelClass}>Rol</legend>
          {(["admin", "super"] as const).map((r) => (
            <label key={r} className={`flex cursor-pointer gap-3 rounded-xl border p-3 text-sm ${rol === r ? "border-blue bg-blue-50" : "border-line"}`}>
              <input type="radio" checked={rol === r} onChange={() => setRol(r)} className="mt-0.5 accent-[#01559a]" />
              <span><span className="block font-semibold text-navy">{ROL_LABEL[r]}</span><span className="text-muted">{r === "super" ? "Todo, incluido crear y editar administradores." : "Todo menos crear o editar administradores."}</span></span>
            </label>
          ))}
        </fieldset>
        {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      </div>
    </Modal>
  );
}
