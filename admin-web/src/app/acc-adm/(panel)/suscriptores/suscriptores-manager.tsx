"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AlertTriangle, ArrowRight, History, Mail, Save, Search, TrendingDown, TrendingUp } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { Modal, Tabs, useToast, inputClass, labelClass } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import {
  HISTORIAL_PRECIOS, MOVIMIENTOS_MES, PLAN_LABEL, PLANES_ITEMS, PRECIOS, SUSCRIPTORES, SUSCRIPTORES_LISTA, pesos, type EstadoSuscripcion, type Suscriptor,
} from "@admin/lib/data";

type Tab = "suscriptores" | "precios";
const ESTADO: Record<EstadoSuscripcion, { label: string; tone: "green" | "amber" | "gray" }> = {
  activa: { label: "Activa", tone: "green" }, pendiente: { label: "Pago rechazado", tone: "amber" }, cancela: { label: "Cancela a fin de mes", tone: "gray" },
};

export function SuscriptoresManager() {
  const [tab, setTab] = useState<Tab>("suscriptores");
  const [precios, setPrecios] = useState({ plus: PRECIOS.plus, premium: PRECIOS.premium });
  const toast = useToast();
  const ingresos = SUSCRIPTORES.plus * precios.plus + SUSCRIPTORES.premium * precios.premium;
  const pendientes = SUSCRIPTORES_LISTA.filter((s) => s.estado === "pendiente").length;

  return (
    <>
      <PageHeader title="Suscriptores y precios" subtitle="Cuentas por plan, pagos de las suscripciones y precio de cada plan. La suscripción se contrata solo desde el portal web." />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted">Ingresos mensuales</p><p className="mt-1 whitespace-nowrap font-display text-2xl font-bold text-navy">{pesos(ingresos)}</p><p className="text-xs text-muted">{SUSCRIPTORES.plus + SUSCRIPTORES.premium} suscripciones pagas</p></Card>
        <Card className="p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Cuentas por plan</p>
          <div className="mt-2 space-y-1.5 text-sm">
            {([["Básico", SUSCRIPTORES.basico, "bg-line"], ["Plus", SUSCRIPTORES.plus, "bg-blue"], ["Premium", SUSCRIPTORES.premium, "bg-navy"]] as const).map(([l, n, c]) => (
              <div key={l} className="flex items-center gap-2">
                <span className="w-16 text-muted">{l}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface"><span className={`block h-full rounded-full ${c}`} style={{ width: `${Math.max(3, (n / SUSCRIPTORES.basico) * 100)}%` }} /></span>
                <span className="w-12 text-right font-semibold tabular-nums text-navy">{n.toLocaleString("es-AR")}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted">Diciembre</p>
          <p className="mt-1 flex items-center gap-2 font-display text-lg font-bold text-navy"><TrendingUp size={18} className="text-green" /> {MOVIMIENTOS_MES.altas} altas</p>
          <p className="flex items-center gap-2 font-display text-lg font-bold text-navy"><TrendingDown size={18} className="text-danger" /> {MOVIMIENTOS_MES.bajas} bajas</p>
        </Card>
        <Card className="p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted">Pagos rechazados</p><p className={`mt-1 font-display text-2xl font-bold ${pendientes ? "text-[#8a6400]" : "text-navy"}`}>{pendientes}</p><p className="text-xs text-muted">Se reintenta el cobro automáticamente</p></Card>
      </div>

      <div data-tour="suscriptores-tabs" className="mb-5">
        <Tabs<Tab> value={tab} onChange={setTab} tabs={[{ id: "suscriptores", label: "Suscriptores" }, { id: "precios", label: "Precios de los planes" }]} />
      </div>

      {tab === "suscriptores" ? <Lista onToast={toast.show} /> : <Precios precios={precios} onSave={(p) => { setPrecios(p); toast.show("Precios guardados"); }} />}
      {toast.node}
    </>
  );
}

function Lista({ onToast }: { onToast: (m: string) => void }) {
  const [q, setQ] = useState("");
  const [plan, setPlan] = useState("");
  const [estado, setEstado] = useState("");
  const [ver, setVer] = useState<Suscriptor | null>(null);
  const filas = useMemo(() => SUSCRIPTORES_LISTA.filter((s) =>
    (!plan || s.plan === plan) && (!estado || s.estado === estado) && (!q || `${s.nombre} ${s.email}`.toLowerCase().includes(q.toLowerCase()))), [q, plan, estado]);

  return (
    <>
      <div data-tour="suscriptores-filtros" className="mb-3 flex flex-col gap-2 sm:flex-row">
        <label className="relative min-w-0 sm:flex-1 lg:max-w-sm">
          <span className="sr-only">Buscar suscriptor</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre o email" className={`${inputClass} h-10 rounded-full pl-9 text-sm`} />
        </label>
        <select aria-label="Plan" value={plan} onChange={(e) => setPlan(e.target.value)} className={`${inputClass} h-10 rounded-full text-sm sm:!w-auto`}>
          <option value="">Todos los planes</option><option value="plus">Plus</option><option value="premium">Premium</option>
        </select>
        <select aria-label="Estado" value={estado} onChange={(e) => setEstado(e.target.value)} className={`${inputClass} h-10 rounded-full text-sm sm:!w-auto`}>
          <option value="">Todos los estados</option><option value="activa">Activa</option><option value="pendiente">Pago rechazado</option><option value="cancela">Cancela a fin de mes</option>
        </select>
      </div>
      <Card data-tour="suscriptores-tabla" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
              <tr><th className="px-5 py-3 font-semibold">Suscriptor</th><th className="px-3 py-3 font-semibold">Plan</th><th className="px-3 py-3 font-semibold">Estado</th><th className="px-3 py-3 font-semibold">Desde</th><th className="px-3 py-3 font-semibold">Próximo cobro</th><th className="px-5 py-3"><span className="sr-only">Ver</span></th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filas.map((s) => (
                <tr key={s.id} className="hover:bg-surface/60">
                  <td className="px-5 py-3"><button type="button" onClick={() => setVer(s)} className="text-left"><span className="block font-semibold text-navy hover:underline">{s.nombre}</span><span className="text-xs text-muted">{s.tipo}</span></button></td>
                  <td className="px-3 py-3"><Badge tone={s.plan === "premium" ? "navy" : "blue"}>{PLAN_LABEL[s.plan]}</Badge></td>
                  <td className="px-3 py-3"><Badge tone={ESTADO[s.estado].tone}>{s.estado === "pendiente" && <AlertTriangle size={12} />}{ESTADO[s.estado].label}</Badge></td>
                  <td className="whitespace-nowrap px-3 py-3 text-muted">{s.desde}</td>
                  <td className="whitespace-nowrap px-3 py-3 text-ink">{s.proximoCobro}</td>
                  <td className="px-5 py-3 text-right"><Button size="sm" variant="ghost" onClick={() => setVer(s)}>Ver pagos</Button></td>
                </tr>
              ))}
              {filas.length === 0 && <tr><td colSpan={6} className="px-5 py-10 text-center text-muted">No hay suscriptores con estos filtros.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="border-t border-line px-5 py-3 text-xs text-muted">Muestra de suscriptores para el diseño.</p>
      </Card>

      <Modal open={!!ver} onClose={() => setVer(null)} title={ver?.nombre ?? ""}
        footer={ver && <>
          <Link href="/acc-adm/usuarios" className="mr-auto self-center text-sm font-semibold text-blue hover:underline">Ver usuario</Link>
          <Button variant="outline" onClick={() => { onToast(`Último recibo reenviado a ${ver.email}`); }}><Mail size={15} /> Reenviar último recibo</Button>
        </>}>
        {ver && (
          <>
            <dl className="mb-4 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-muted">Plan</dt><dd className="font-semibold text-navy">{PLAN_LABEL[ver.plan]}</dd></div>
              <div><dt className="text-muted">Estado</dt><dd className="font-semibold text-ink">{ESTADO[ver.estado].label}</dd></div>
              <div className="col-span-2"><dt className="text-muted">Email</dt><dd className="font-semibold text-ink [overflow-wrap:anywhere]">{ver.email}</dd></div>
            </dl>
            <p className={labelClass}>Pagos</p>
            <ul className="divide-y divide-line rounded-xl border border-line text-sm">
              {ver.pagos.map((p, i) => (
                <li key={i} className="flex items-center gap-3 px-3.5 py-2.5">
                  <span className="text-muted">{p.fecha}</span>
                  <span className="flex-1 text-right font-semibold tabular-nums text-ink">{pesos(p.monto)}</span>
                  <Badge tone={p.estado === "Pagado" ? "green" : "amber"} className="!px-2 !py-0.5 text-[11px]">{p.estado}</Badge>
                </li>
              ))}
            </ul>
          </>
        )}
      </Modal>
    </>
  );
}

function Precios({ precios, onSave }: { precios: { plus: number; premium: number }; onSave: (p: { plus: number; premium: number }) => void }) {
  const [b, setB] = useState(precios);
  const [historial, setHistorial] = useState(HISTORIAL_PRECIOS);
  const [confirmar, setConfirmar] = useState(false);
  const cambios = (["plus", "premium"] as const).filter((k) => b[k] !== precios[k]);
  const antes = SUSCRIPTORES.plus * precios.plus + SUSCRIPTORES.premium * precios.premium;
  const despues = SUSCRIPTORES.plus * b.plus + SUSCRIPTORES.premium * b.premium;

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {(["basico", "plus", "premium"] as const).map((k) => {
            const editable = k !== "basico";
            const changed = editable && b[k] !== precios[k];
            return (
              <Card key={k} className={`flex flex-col p-5 ${k === "premium" ? "ring-2 ring-green" : ""}`}>
                <p className="font-display text-lg font-bold text-navy">{PLAN_LABEL[k]}</p>
                <p className="text-xs text-muted">{k === "basico" ? "Gratis, con cuenta registrada" : `${(k === "plus" ? SUSCRIPTORES.plus : SUSCRIPTORES.premium)} suscriptores`}</p>
                {editable ? (
                  <label className="mt-4 block">
                    <span className="sr-only">Precio mensual de {PLAN_LABEL[k]}</span>
                    <span className="relative block">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">$</span>
                      <input inputMode="numeric" value={b[k] ? b[k].toLocaleString("es-AR") : ""} onChange={(e) => setB({ ...b, [k]: Number(e.target.value.replace(/\D/g, "")) || 0 })}
                        className={`h-12 w-full rounded-xl border pl-7 pr-3 font-display text-xl font-bold tabular-nums outline-none focus:ring-2 focus:ring-blue-100 ${changed ? "border-amber bg-amber-50 text-navy" : "border-line text-navy focus:border-blue"}`} />
                    </span>
                    <span className="mt-1 block text-xs text-muted">{changed ? <>Antes <s>{pesos(precios[k])}</s></> : "por mes"}</span>
                  </label>
                ) : <p className="mt-4 font-display text-3xl font-bold text-navy">$0</p>}
                <ul className="mt-4 space-y-1 text-xs text-muted">
                  {PLANES_ITEMS[k].map((i) => <li key={i}>· {i}</li>)}
                </ul>
              </Card>
            );
          })}
        </div>
        {cambios.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 rounded-card bg-navy px-5 py-3 text-white shadow-float">
            <p className="flex-1 text-sm font-semibold">{cambios.length === 1 ? "1 precio cambiado" : "2 precios cambiados"}</p>
            <Button variant="ghost" size="sm" className="!text-white hover:!bg-white/10" onClick={() => setB(precios)}>Descartar</Button>
            <Button size="sm" disabled={!b.plus || !b.premium} onClick={() => setConfirmar(true)}><Save size={15} /> Guardar</Button>
          </div>
        )}
      </div>

      <div className="space-y-6">
        <Card className="p-5">
          <h2 className="text-base font-bold text-navy">Impacto en ingresos mensuales</h2>
          <p className="mt-1 text-sm text-muted">Con los suscriptores actuales, cuando todos renueven.</p>
          <div className="mt-4 flex items-end gap-3">
            <div><p className="text-xs text-muted">Hoy</p><p className="font-display text-xl font-bold text-navy">{pesos(antes)}</p></div>
            <ArrowRight size={18} className="mb-1.5 text-muted" />
            <div><p className="text-xs text-muted">Con los cambios</p><p className={`font-display text-xl font-bold ${despues > antes ? "text-green-600" : despues < antes ? "text-danger" : "text-navy"}`}>{pesos(despues)}</p></div>
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-navy"><History size={18} className="text-muted" /> Historial de precios</h2>
          <ol className="space-y-4">
            {historial.map((h, i) => (
              <li key={i} className="border-l-2 border-line pl-4 text-sm"><p className="font-semibold text-navy">{h.fecha} · {h.quien}</p><p className="text-ink">{h.cambio}</p></li>
            ))}
          </ol>
        </Card>
      </div>

      <Modal open={confirmar} onClose={() => setConfirmar(false)} title="Confirmar nuevos precios"
        footer={<>
          <Button variant="ghost" onClick={() => setConfirmar(false)}>Cancelar</Button>
          <Button onClick={() => {
            setHistorial((h) => [{ fecha: "04/12/2026", quien: "Vos", cambio: cambios.map((k) => `${PLAN_LABEL[k]}: ${pesos(precios[k])} → ${pesos(b[k])}`).join(". ") + "." }, ...h]);
            onSave(b); setConfirmar(false);
          }}><Save size={16} /> Guardar precios</Button>
        </>}>
        <ul className="mb-4 divide-y divide-line rounded-xl border border-line text-sm">
          {cambios.map((k) => (
            <li key={k} className="flex items-center gap-2 px-3.5 py-2.5">
              <span className="flex-1 font-medium text-ink">{PLAN_LABEL[k]}</span>
              <span className="text-muted line-through">{pesos(precios[k])}</span><ArrowRight size={14} className="text-muted" /><span className="font-semibold text-navy">{pesos(b[k])}</span>
            </li>
          ))}
        </ul>
        <p className="text-sm text-ink">Las suscripciones nuevas pagan el precio nuevo desde que lo guardás. Los suscriptores actuales lo pagan desde su próxima renovación, y les llega un aviso por email.</p>
      </Modal>
    </div>
  );
}
