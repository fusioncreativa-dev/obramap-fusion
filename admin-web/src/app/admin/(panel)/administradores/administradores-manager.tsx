"use client";

import Link from "next/link";
import { useState } from "react";
import { Lock, Mail, Pause, Play, ShieldCheck, UserPlus } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { Modal, useToast, inputClass, labelClass } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import { ROL_LABEL, useRol } from "@admin/components/role";
import { ADMINS, type Admin } from "@admin/lib/data";

const ESTADO: Record<Admin["estado"], { label: string; tone: "green" | "amber" | "gray" }> = {
  activo: { label: "Activo", tone: "green" }, invitado: { label: "Invitación enviada", tone: "amber" }, suspendido: { label: "Suspendido", tone: "gray" },
};

export function AdministradoresManager() {
  const { rol } = useRol();
  const [lista, setLista] = useState(ADMINS);
  const [alta, setAlta] = useState(false);
  const [cambioRol, setCambioRol] = useState<Admin | null>(null);
  const toast = useToast();

  if (rol !== "super") {
    return (
      <Card className="mx-auto mt-10 flex max-w-lg flex-col items-center gap-3 px-6 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-navy text-white"><Lock size={20} /></span>
        <h1 className="text-xl font-bold text-navy">Solo para el Super administrador</h1>
        <p className="text-muted">Los administradores pueden hacer todo menos crear o editar otros administradores.</p>
        <Link href="/admin" className="font-semibold text-blue hover:underline">Volver al inicio</Link>
      </Card>
    );
  }

  const supers = lista.filter((a) => a.rol === "super" && a.estado === "activo").length;
  const actualizar = (id: string, c: Partial<Admin>) => setLista((xs) => xs.map((a) => (a.id === id ? { ...a, ...c } : a)));
  const esYo = (a: Admin) => a.id === "a1";

  return (
    <>
      <PageHeader title="Administradores"
        subtitle="Equipo de Inversiones Mendoza con acceso al administrador. El Super administrador hace todo y crea administradores; los Administradores, todo menos eso."
        action={<Button onClick={() => setAlta(true)}><UserPlus size={17} /> Nuevo administrador</Button>} />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
              <tr><th className="px-5 py-3 font-semibold">Persona</th><th className="px-3 py-3 font-semibold">Rol</th><th className="px-3 py-3 font-semibold">Estado</th><th className="px-3 py-3 font-semibold">Último ingreso</th><th className="px-5 py-3"><span className="sr-only">Acciones</span></th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {lista.map((a) => (
                <tr key={a.id} className="hover:bg-surface/60">
                  <td className="px-5 py-3">
                    <span className="flex items-center gap-3">
                      <span className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${a.rol === "super" ? "bg-navy text-white" : "bg-blue-50 text-blue"}`}>{a.nombre.split(" ").map((p) => p[0]).slice(0, 2).join("")}</span>
                      <span className="min-w-0"><span className="block font-semibold text-navy">{a.nombre}{esYo(a) && <span className="font-normal text-muted"> (vos)</span>}</span><span className="block truncate text-xs text-muted">{a.email}</span></span>
                    </span>
                  </td>
                  <td className="px-3 py-3"><Badge tone={a.rol === "super" ? "navy" : "blue"}>{a.rol === "super" && <ShieldCheck size={12} />}{ROL_LABEL[a.rol]}</Badge></td>
                  <td className="px-3 py-3"><Badge tone={ESTADO[a.estado].tone}>{ESTADO[a.estado].label}</Badge></td>
                  <td className="whitespace-nowrap px-3 py-3 text-muted">{a.ultima}<span className="block text-xs">Alta {a.alta}</span></td>
                  <td className="whitespace-nowrap px-5 py-3">
                    {esYo(a) ? <span className="block text-right text-xs text-muted">No podés editarte</span> : (
                      <div className="flex justify-end gap-1">
                        {a.estado === "invitado" && <Button size="sm" variant="ghost" onClick={() => toast.show(`Invitación reenviada a ${a.email}`)}><Mail size={14} /> Reenviar</Button>}
                        <Button size="sm" variant="ghost" onClick={() => setCambioRol(a)}>Cambiar rol</Button>
                        {a.estado === "suspendido"
                          ? <Button size="sm" variant="outline" onClick={() => { actualizar(a.id, { estado: "activo" }); toast.show(`${a.nombre} puede volver a ingresar`); }}><Play size={14} /> Reactivar</Button>
                          : a.estado === "activo" && <Button size="sm" variant="ghost" className="!text-danger hover:!bg-[#fdeaea]" disabled={a.rol === "super" && supers <= 1}
                              onClick={() => { actualizar(a.id, { estado: "suspendido" }); toast.show(`${a.nombre} ya no puede ingresar`); }}><Pause size={14} /> Suspender</Button>}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-line px-5 py-3 text-xs text-muted">Siempre tiene que quedar al menos un Super administrador activo. Las acciones de cada persona quedan registradas en la Actividad del equipo.</p>
      </Card>

      <AltaModal key={alta ? "abierto" : "cerrado"} open={alta} existentes={lista.map((a) => a.email)} onClose={() => setAlta(false)}
        onConfirm={(a) => { setLista((xs) => [...xs, a]); setAlta(false); toast.show(`Invitación enviada a ${a.email}`); }} />

      <Modal open={!!cambioRol} onClose={() => setCambioRol(null)} title={`Rol de ${cambioRol?.nombre ?? ""}`}
        footer={<Button variant="ghost" onClick={() => setCambioRol(null)}>Cerrar</Button>}>
        {cambioRol && (
          <div className="space-y-2">
            {(["admin", "super"] as const).map((r) => (
              <button key={r} type="button" onClick={() => { actualizar(cambioRol.id, { rol: r }); toast.show(`${cambioRol.nombre} ahora es ${ROL_LABEL[r]}`); setCambioRol(null); }}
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

function AltaModal({ open, existentes, onClose, onConfirm }: { open: boolean; existentes: string[]; onClose: () => void; onConfirm: (a: Admin) => void }) {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [rol, setRol] = useState<Admin["rol"]>("admin");
  const emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
  const repetido = existentes.includes(email.trim().toLowerCase());
  return (
    <Modal open={open} onClose={onClose} title="Nuevo administrador"
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button disabled={!nombre.trim() || !emailOk || repetido}
          onClick={() => onConfirm({ id: `a${Date.now()}`, nombre: nombre.trim(), email: email.trim().toLowerCase(), rol, estado: "invitado", alta: "04/12/2026", ultima: "Todavía no ingresó" })}>
          <Mail size={16} /> Enviar invitación
        </Button>
      </>}>
      <p className="mb-4 text-sm text-muted">Le llega un email con un enlace para crear su contraseña.</p>
      <div className="space-y-4">
        <label className="block"><span className={labelClass}>Nombre y apellido</span><input value={nombre} onChange={(e) => setNombre(e.target.value)} className={inputClass} /></label>
        <label className="block">
          <span className={labelClass}>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nombre@inversionesmendoza.com.ar" className={inputClass} />
          {repetido && <span className="mt-1 block text-xs font-semibold text-danger">Ese email ya tiene acceso.</span>}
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
