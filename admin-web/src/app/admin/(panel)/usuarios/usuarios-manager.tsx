"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Ban, HardHat, Search, ShieldOff } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { Modal, Tabs, useToast, inputClass, labelClass } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import { PLAN_LABEL, USUARIOS, type Usuario } from "@admin/lib/data";

type Tab = "todos" | "bloqueados";
const TIPOS = ["Público general", "Profesional", "Empresa desarrolladora", "Organismo"] as const;
const ESTADO: Record<Usuario["estado"], { label: string; tone: "green" | "amber" | "gray" }> = {
  activo: { label: "Activo", tone: "green" }, verificacion: { label: "En verificación", tone: "amber" }, bloqueado: { label: "Bloqueado", tone: "gray" },
};

export function UsuariosManager() {
  const [lista, setLista] = useState(USUARIOS);
  const [tab, setTab] = useState<Tab>("todos");
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState("");
  const [plan, setPlan] = useState("");
  const [soloRelevadores, setSoloRelevadores] = useState(false);
  const [ver, setVer] = useState<Usuario | null>(null);
  const [bloquear, setBloquear] = useState<Usuario | null>(null);
  const toast = useToast();

  const filas = useMemo(() => lista.filter((u) =>
    (tab === "todos" || u.estado === "bloqueado") && (!tipo || u.tipo === tipo) && (!plan || u.plan === plan) && (!soloRelevadores || u.relevador) &&
    (!q || `${u.nombre} ${u.email} ${u.id}`.toLowerCase().includes(q.toLowerCase()))), [lista, tab, tipo, plan, soloRelevadores, q]);
  const actualizar = (id: string, c: Partial<Usuario>) => setLista((xs) => xs.map((u) => (u.id === id ? { ...u, ...c } : u)));
  const desbloquear = (u: Usuario) => { actualizar(u.id, { estado: "activo", motivoBloqueo: undefined }); setVer(null); toast.show(`${u.nombre} fue desbloqueado`); };

  return (
    <>
      <PageHeader title="Usuarios y bloqueos" subtitle="Todas las cuentas del portal y de la app. Bloquear impide ingresar al portal y a la app." />

      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <Tabs<Tab> value={tab} onChange={setTab} tabs={[
          { id: "todos", label: "Todos", count: lista.length },
          { id: "bloqueados", label: "Bloqueados", count: lista.filter((u) => u.estado === "bloqueado").length },
        ]} />
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <label className="relative min-w-0 sm:w-64">
            <span className="sr-only">Buscar usuario</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre, email o código" className={`${inputClass} h-10 rounded-full pl-9 text-sm`} />
          </label>
          <select aria-label="Tipo de cuenta" value={tipo} onChange={(e) => setTipo(e.target.value)} className={`${inputClass} h-10 rounded-full text-sm sm:!w-auto`}>
            <option value="">Todos los tipos</option>{TIPOS.map((t) => <option key={t}>{t}</option>)}
          </select>
          <select aria-label="Plan" value={plan} onChange={(e) => setPlan(e.target.value)} className={`${inputClass} h-10 rounded-full text-sm sm:!w-auto`}>
            <option value="">Todos los planes</option><option value="basico">Básico</option><option value="plus">Plus</option><option value="premium">Premium</option>
          </select>
          <label className="flex items-center gap-2 px-1 text-sm font-medium text-navy">
            <input type="checkbox" checked={soloRelevadores} onChange={(e) => setSoloRelevadores(e.target.checked)} className="size-4 accent-[#01559a]" /> Solo relevadores
          </label>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
              <tr><th className="px-5 py-3 font-semibold">Usuario</th><th className="px-3 py-3 font-semibold">Tipo de cuenta</th><th className="px-3 py-3 font-semibold">Plan</th><th className="px-3 py-3 font-semibold">Estado</th><th className="px-3 py-3 font-semibold">Última actividad</th><th className="px-5 py-3"><span className="sr-only">Acciones</span></th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filas.map((u) => (
                <tr key={u.id} className="hover:bg-surface/60">
                  <td className="px-5 py-3">
                    <button type="button" onClick={() => setVer(u)} className="flex items-center gap-3 text-left">
                      <span className={`flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${u.estado === "bloqueado" ? "bg-[#fdeaea] text-danger" : "bg-blue-50 text-blue"}`}>{u.nombre.split(" ").filter((p) => p[0] === p[0].toUpperCase()).map((p) => p[0]).slice(0, 2).join("")}</span>
                      <span className="min-w-0"><span className="block font-semibold text-navy hover:underline">{u.nombre}</span><span className="block truncate text-xs text-muted">{u.email}</span></span>
                    </button>
                  </td>
                  <td className="px-3 py-3"><span className="text-ink">{u.tipo}</span>{u.relevador && <Badge tone="blue" className="ml-1.5 !px-2 !py-0.5 text-[11px]"><HardHat size={11} /> Relevador</Badge>}</td>
                  <td className="px-3 py-3 text-ink">{PLAN_LABEL[u.plan]}</td>
                  <td className="px-3 py-3"><Badge tone={ESTADO[u.estado].tone}>{ESTADO[u.estado].label}</Badge></td>
                  <td className="whitespace-nowrap px-3 py-3 text-muted">{u.ultima}</td>
                  <td className="px-5 py-3 text-right">
                    {u.estado === "bloqueado"
                      ? <Button size="sm" variant="outline" onClick={() => desbloquear(u)}><ShieldOff size={14} /> Desbloquear</Button>
                      : <Button size="sm" variant="ghost" className="!text-danger hover:!bg-[#fdeaea]" onClick={() => setBloquear(u)}><Ban size={14} /> Bloquear</Button>}
                  </td>
                </tr>
              ))}
              {filas.length === 0 && <tr><td colSpan={6} className="px-5 py-10 text-center text-muted">No hay usuarios con estos filtros. <button type="button" className="font-semibold text-blue hover:underline" onClick={() => { setQ(""); setTipo(""); setPlan(""); setSoloRelevadores(false); }}>Limpiar filtros</button></td></tr>}
            </tbody>
          </table>
        </div>
        <p className="border-t border-line px-5 py-3 text-xs text-muted">Muestra de usuarios para el diseño. En producción, con paginado.</p>
      </Card>

      <Modal open={!!ver} onClose={() => setVer(null)} title={ver?.nombre ?? ""}
        footer={ver && (ver.estado === "bloqueado"
          ? <Button variant="outline" onClick={() => desbloquear(ver)}><ShieldOff size={15} /> Desbloquear</Button>
          : <Button variant="ghost" className="!text-danger hover:!bg-[#fdeaea]" onClick={() => { setBloquear(ver); setVer(null); }}><Ban size={15} /> Bloquear</Button>)}>
        {ver && (
          <>
            {ver.motivoBloqueo && <p className="mb-4 rounded-xl bg-[#fdeaea] px-3.5 py-3 text-sm text-ink"><b className="text-danger">Bloqueado:</b> {ver.motivoBloqueo}</p>}
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div className="col-span-2"><dt className="text-muted">Email</dt><dd className="font-semibold text-ink [overflow-wrap:anywhere]">{ver.email}</dd></div>
              <div><dt className="text-muted">Tipo de cuenta</dt><dd className="font-semibold text-ink">{ver.tipo}{ver.relevador ? " + Relevador" : ""}</dd></div>
              <div><dt className="text-muted">Plan</dt><dd className="font-semibold text-ink">{PLAN_LABEL[ver.plan]}</dd></div>
              <div><dt className="text-muted">Ingresa con</dt><dd className="font-semibold text-ink">{ver.via}</dd></div>
              <div><dt className="text-muted">Registro</dt><dd className="font-semibold text-ink">{ver.registro}</dd></div>
              <div><dt className="text-muted">Favoritos</dt><dd className="font-semibold text-ink">{ver.favoritos}</dd></div>
              <div><dt className="text-muted">Alertas por zona</dt><dd className="font-semibold text-ink">{ver.alertas}</dd></div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
              {ver.relevador && <Link href="/admin/relevadores" className="text-blue hover:underline">Ver como relevador</Link>}
              {ver.plan !== "basico" && <Link href="/admin/suscriptores" className="text-blue hover:underline">Ver suscripción</Link>}
              {ver.estado === "verificacion" && <Link href="/admin/verificaciones" className="text-blue hover:underline">Ir a la verificación</Link>}
            </div>
          </>
        )}
      </Modal>

      <BloquearModal key={bloquear?.id ?? "no"} u={bloquear} onClose={() => setBloquear(null)}
        onConfirm={(u, motivo) => { actualizar(u.id, { estado: "bloqueado", motivoBloqueo: motivo }); setBloquear(null); toast.show(`${u.nombre} fue bloqueado`); }} />
      {toast.node}
    </>
  );
}

function BloquearModal({ u, onClose, onConfirm }: { u: Usuario | null; onClose: () => void; onConfirm: (u: Usuario, m: string) => void }) {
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
