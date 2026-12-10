"use client";

import Link from "next/link";
import { Fragment, useMemo, useState, useSyncExternalStore } from "react";
import { Ban, Check, ChevronDown, ClipboardCopy, Clock, Mail, MapPin, Phone, Search, ShieldOff, UserCheck, Wallet, X } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { CopyButton, Modal, Tabs, useToast, inputClass, labelClass } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import {
  ENVIOS, LIQUIDACION, RELEVADORES, VALOR_AVANCE, VALOR_OBRA, TIPOS_OBRA, pesos, totalLiquidacion, type Relevador,
} from "@admin/lib/data";

type Tab = "pendientes" | "habilitados" | "bloqueados" | "liquidacion";
const TABS: Tab[] = ["pendientes", "habilitados", "bloqueados", "liquidacion"];
const hoy = "04/12/2026";

const iniciales = (n: string) => n.split(" ").map((p) => p[0]).join("");
/** Acumulado estimado del mes en curso (en producción lo calcula la API con lo aprobado). */
const acumuladoMes = (r: Relevador) => r.obrasMes * 4000 + r.avancesMes * VALOR_AVANCE;

export function RelevadoresManager() {
  const [lista, setLista] = useState<Relevador[]>(RELEVADORES);
  // La pestaña puede venir en el enlace (por ejemplo /relevadores#liquidacion desde el inicio).
  const hash = useSyncExternalStore(
    (fn) => { window.addEventListener("hashchange", fn); return () => window.removeEventListener("hashchange", fn); },
    () => location.hash, () => "",
  );
  const [tabSel, setTab] = useState<Tab | null>(null);
  const tab: Tab = tabSel ?? TABS.find((t) => hash.endsWith(t)) ?? "pendientes";
  const [q, setQ] = useState("");
  const [ver, setVer] = useState<Relevador | null>(null);
  const [bloquear, setBloquear] = useState<Relevador | null>(null);
  const [rechazar, setRechazar] = useState<Relevador | null>(null);
  const toast = useToast();

  const cambiarTab = (t: Tab) => setTab(t);

  const por = (estado: Relevador["estado"]) => lista.filter((r) => r.estado === estado && (!q || `${r.nombre} ${r.email} ${r.alias} ${r.departamento}`.toLowerCase().includes(q.toLowerCase())));
  const actualizar = (id: string, cambios: Partial<Relevador>) => setLista((xs) => xs.map((r) => (r.id === id ? { ...r, ...cambios } : r)));

  const pendientes = por("pendiente");
  const habilitados = por("habilitado");
  const bloqueados = por("bloqueado");

  return (
    <>
      <PageHeader title="Relevadores"
        subtitle="Colaboradores que cargan obras desde la app. Se registran solos y cargan recién cuando los habilitás." />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs<Tab> value={tab} onChange={cambiarTab} tabs={[
          { id: "pendientes", label: "Pendientes de habilitación", count: lista.filter((r) => r.estado === "pendiente").length },
          { id: "habilitados", label: "Habilitados", count: lista.filter((r) => r.estado === "habilitado").length },
          { id: "bloqueados", label: "Bloqueados", count: lista.filter((r) => r.estado === "bloqueado").length },
          { id: "liquidacion", label: `Liquidación ${LIQUIDACION.periodo.split(" ")[0].toLowerCase()}` },
        ]} />
        {tab !== "liquidacion" && (
          <label className="relative lg:w-72">
            <span className="sr-only">Buscar relevador</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre, email o alias" className={`${inputClass} h-10 rounded-full pl-9 text-sm`} />
          </label>
        )}
      </div>

      {tab === "pendientes" && (
        pendientes.length === 0 ? <Vacio texto="No hay relevadores esperando habilitación." /> : (
          <>
            <p className="mb-3 text-sm text-muted">Mientras esperan, ya ven el mapa en la app pero no pueden cargar obras.</p>
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {pendientes.map((r) => (
                <Card key={r.id} className="flex flex-col p-5">
                  <div className="flex items-start gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-amber-50 font-bold text-[#8a6400]">{iniciales(r.nombre)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display font-semibold text-navy">{r.nombre}</p>
                      <p className="flex items-center gap-1 text-xs text-muted"><Clock size={12} /> Se registró el {r.registro}</p>
                    </div>
                    <Badge tone="amber">Pendiente</Badge>
                  </div>
                  <dl className="mt-4 space-y-1.5 text-sm">
                    <div className="flex items-center gap-2 text-ink"><Mail size={14} className="text-muted" /> {r.email}</div>
                    <div className="flex items-center gap-2 text-ink"><Phone size={14} className="text-muted" /> {r.telefono}</div>
                    <div className="flex items-center gap-2 text-ink"><MapPin size={14} className="text-muted" /> {r.departamento}</div>
                    <div className="flex items-center gap-2 text-ink"><Wallet size={14} className="text-muted" /> Alias de cobro: <span className="font-semibold">{r.alias}</span> <CopyButton value={r.alias} /></div>
                  </dl>
                  <div className="mt-5 flex gap-2 pt-1">
                    <Button variant="ghost" size="sm" className="!text-danger hover:!bg-[#fdeaea]" onClick={() => setRechazar(r)}><X size={15} /> Rechazar</Button>
                    <Button size="sm" className="ml-auto" onClick={() => { actualizar(r.id, { estado: "habilitado" }); toast.show(`${r.nombre} ya puede cargar obras`); }}>
                      <UserCheck size={16} /> Habilitar
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )
      )}

      {tab === "habilitados" && (
        habilitados.length === 0 ? <Vacio texto="No hay relevadores con esa búsqueda." /> : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-sm">
                <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Relevador</th>
                    <th className="px-3 py-3 font-semibold">Alias de cobro</th>
                    <th className="px-3 py-3 text-right font-semibold">Obras dic.</th>
                    <th className="px-3 py-3 text-right font-semibold">Avances dic.</th>
                    <th className="px-3 py-3 text-right font-semibold">Rechazadas</th>
                    <th className="px-3 py-3 text-right font-semibold">Acumulado dic.</th>
                    <th className="px-3 py-3 font-semibold">Última carga</th>
                    <th className="px-5 py-3"><span className="sr-only">Acciones</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {habilitados.map((r) => (
                    <tr key={r.id} className="hover:bg-surface/60">
                      <td className="px-5 py-3">
                        <button type="button" onClick={() => setVer(r)} className="flex items-center gap-3 text-left">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue">{iniciales(r.nombre)}</span>
                          <span><span className="block font-semibold text-navy hover:underline">{r.nombre}</span><span className="text-xs text-muted">{r.departamento}</span></span>
                        </button>
                      </td>
                      <td className="px-3 py-3"><span className="inline-flex items-center gap-1 font-medium text-ink">{r.alias} <CopyButton value={r.alias} /></span></td>
                      <td className="px-3 py-3 text-right tabular-nums">{r.obrasMes}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{r.avancesMes}</td>
                      <td className={`px-3 py-3 text-right tabular-nums ${r.rechazadasMes > 1 ? "font-semibold text-danger" : ""}`}>{r.rechazadasMes}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-right font-semibold tabular-nums text-navy">{pesos(acumuladoMes(r))}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-muted">{r.ultimaCarga}</td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          <Button size="sm" variant="ghost" onClick={() => setVer(r)}>Ver</Button>
                          <Button size="sm" variant="ghost" className="!text-danger hover:!bg-[#fdeaea]" onClick={() => setBloquear(r)}><Ban size={14} /> Bloquear</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="border-t border-line px-5 py-3 text-xs text-muted">El acumulado de diciembre suma lo aprobado hasta hoy. Se liquida con el corte del 31/12.</p>
          </Card>
        )
      )}

      {tab === "bloqueados" && (
        bloqueados.length === 0 ? <Vacio texto="No hay relevadores bloqueados." /> : (
          <div className="space-y-3">
            {bloqueados.map((r) => (
              <Card key={r.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#fdeaea] text-sm font-bold text-danger">{iniciales(r.nombre)}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-navy">{r.nombre} <span className="font-normal text-muted">· {r.departamento}</span></p>
                  <p className="text-sm text-muted">Motivo: {r.motivoBloqueo}</p>
                </div>
                <Button size="sm" variant="outline" onClick={() => { actualizar(r.id, { estado: "habilitado", motivoBloqueo: undefined }); toast.show(`${r.nombre} fue desbloqueado`); }}>
                  <ShieldOff size={15} /> Desbloquear
                </Button>
              </Card>
            ))}
          </div>
        )
      )}

      {tab === "liquidacion" && <LiquidacionView lista={lista} onToast={toast.show} />}

      {/* Detalle del relevador */}
      <Modal open={!!ver} onClose={() => setVer(null)} title={ver?.nombre ?? ""} wide
        footer={ver && <>
          <Button variant="ghost" className="!text-danger hover:!bg-[#fdeaea]" onClick={() => { setBloquear(ver); setVer(null); }}><Ban size={15} /> Bloquear</Button>
          <Button variant="secondary" onClick={() => setVer(null)}>Cerrar</Button>
        </>}>
        {ver && (
          <div className="grid gap-6 md:grid-cols-2">
            <dl className="space-y-3 text-sm">
              <div><dt className="text-muted">Email</dt><dd className="font-medium text-ink">{ver.email}</dd></div>
              <div><dt className="text-muted">Teléfono</dt><dd className="font-medium text-ink">{ver.telefono}</dd></div>
              <div><dt className="text-muted">Departamento</dt><dd className="font-medium text-ink">{ver.departamento}</dd></div>
              <div><dt className="text-muted">Alias de cobro</dt><dd className="flex items-center gap-1 font-semibold text-navy">{ver.alias} <CopyButton value={ver.alias} /></dd></div>
              <div><dt className="text-muted">Relevador desde</dt><dd className="font-medium text-ink">{ver.registro}</dd></div>
            </dl>
            <div>
              <div className="mb-4 grid grid-cols-3 gap-2 text-center">
                {[["Obras", ver.obrasMes], ["Avances", ver.avancesMes], ["Rechazadas", ver.rechazadasMes]].map(([l, n]) => (
                  <div key={l} className="rounded-xl bg-surface px-2 py-3"><p className="font-display text-xl font-bold text-navy">{n}</p><p className="text-xs text-muted">{l} dic.</p></div>
                ))}
              </div>
              <p className={labelClass}>En la cola de moderación</p>
              <ul className="divide-y divide-line rounded-xl border border-line text-sm">
                {ENVIOS.filter((e) => e.relevadorId === ver.id).map((e) => (
                  <li key={e.id} className="flex items-center gap-2 px-3 py-2">
                    <span className="font-semibold text-navy">{e.id}</span>
                    <span className="min-w-0 flex-1 truncate text-muted">{e.direccion}</span>
                    <Badge tone={e.clase === "obra" ? "blue" : "green"} className="!px-2 !py-0.5 text-[11px]">{e.clase === "obra" ? "Obra" : "Avance"}</Badge>
                  </li>
                ))}
                {ENVIOS.every((e) => e.relevadorId !== ver.id) && <li className="px-3 py-3 text-muted">Nada pendiente.</li>}
              </ul>
              <Link href="/admin/moderacion" className="mt-2 inline-block text-sm font-semibold text-blue hover:underline">Ir a Moderación</Link>
            </div>
          </div>
        )}
      </Modal>

      <MotivoModal key={`b-${bloquear?.id}`} r={bloquear} titulo="Bloquear relevador" boton="Bloquear"
        texto="No va a poder cargar obras ni avances desde la app. Las obras que ya cargó siguen en el portal."
        onClose={() => setBloquear(null)}
        onConfirm={(r, motivo) => { actualizar(r.id, { estado: "bloqueado", motivoBloqueo: motivo }); setBloquear(null); toast.show(`${r.nombre} fue bloqueado`); }} />
      <MotivoModal key={`r-${rechazar?.id}`} r={rechazar} titulo="Rechazar solicitud" boton="Rechazar"
        texto="La persona sigue con su cuenta pero no va a poder cargar obras. Le llega un email con el motivo."
        onClose={() => setRechazar(null)}
        onConfirm={(r, motivo) => { actualizar(r.id, { estado: "bloqueado", motivoBloqueo: `Solicitud rechazada: ${motivo}` }); setRechazar(null); toast.show(`Solicitud de ${r.nombre} rechazada`); }} />
      {toast.node}
    </>
  );
}

function Vacio({ texto }: { texto: string }) {
  return (
    <Card className="flex flex-col items-center gap-2 border-dashed px-6 py-14 text-center">
      <Check className="text-green" size={28} />
      <p className="font-semibold text-navy">{texto}</p>
    </Card>
  );
}

function MotivoModal({ r, titulo, texto, boton, onClose, onConfirm }: {
  r: Relevador | null; titulo: string; texto: string; boton: string; onClose: () => void; onConfirm: (r: Relevador, motivo: string) => void;
}) {
  const [motivo, setMotivo] = useState("");
  return (
    <Modal open={!!r} onClose={onClose} title={`${titulo}: ${r?.nombre ?? ""}`}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button className="!bg-danger hover:!bg-[#b92f2f]" disabled={motivo.trim().length < 4} onClick={() => r && onConfirm(r, motivo.trim())}>{boton}</Button>
      </>}>
      <p className="mb-4 text-sm text-muted">{texto}</p>
      <label className="block">
        <span className={labelClass}>Motivo (obligatorio)</span>
        <textarea rows={3} value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ej.: cargó fotos que no son de la obra." className={`${inputClass} h-auto py-2.5`} />
      </label>
    </Modal>
  );
}

function LiquidacionView({ lista, onToast }: { lista: Relevador[]; onToast: (m: string) => void }) {
  const [pagos, setPagos] = useState<Record<string, string | undefined>>(
    Object.fromEntries(LIQUIDACION.filas.map((f) => [f.relevadorId, f.pagado])),
  );
  const [abierta, setAbierta] = useState<string | null>(null);
  const filas = useMemo(() => LIQUIDACION.filas.map((f) => ({ f, r: lista.find((x) => x.id === f.relevadorId)!, t: totalLiquidacion(f) })), [lista]);
  const total = filas.reduce((s, x) => s + x.t.total, 0);
  const pagado = filas.filter((x) => pagos[x.f.relevadorId]).reduce((s, x) => s + x.t.total, 0);

  const copiar = async () => {
    const tsv = ["Relevador\tAlias\tObras\tAvances\tTotal\tEstado",
      ...filas.map(({ r, f, t }) => `${r.nombre}\t${r.alias}\t${t.cantidadObras}\t${f.avances}\t${t.total}\t${pagos[f.relevadorId] ? "Pagado" : "Pendiente"}`)].join("\n");
    try { await navigator.clipboard.writeText(tsv); onToast("Liquidación copiada: pegala en una planilla"); } catch { onToast("No se pudo copiar"); }
  };

  return (
    <>
      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <Card className="p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted">Total {LIQUIDACION.periodo}</p><p className="mt-1 font-display text-2xl font-bold text-navy">{pesos(total)}</p><p className="text-xs text-muted">Corte al {LIQUIDACION.corte} · {filas.length} relevadores</p></Card>
        <Card className="p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted">Pagado</p><p className="mt-1 font-display text-2xl font-bold text-green-600">{pesos(pagado)}</p><p className="text-xs text-muted">{filas.filter((x) => pagos[x.f.relevadorId]).length} transferencia(s)</p></Card>
        <Card className="p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted">Falta pagar</p><p className="mt-1 font-display text-2xl font-bold text-navy">{pesos(total - pagado)}</p><p className="text-xs text-muted">{filas.filter((x) => !pagos[x.f.relevadorId]).length} pendientes</p></Card>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
          <h2 className="text-base font-bold text-navy">Liquidación {LIQUIDACION.periodo}</h2>
          <span className="text-sm text-muted">Obras y avances aprobados hasta el {LIQUIDACION.corte}</span>
          <Button size="sm" variant="outline" className="ml-auto" onClick={copiar}><ClipboardCopy size={15} /> Copiar para planilla</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Relevador</th>
                <th className="px-3 py-3 font-semibold">Alias de cobro</th>
                <th className="px-3 py-3 text-right font-semibold">Obras</th>
                <th className="px-3 py-3 text-right font-semibold">Avances</th>
                <th className="px-3 py-3 text-right font-semibold">Total</th>
                <th className="px-5 py-3 text-right font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filas.map(({ f, r, t }) => {
                const open = abierta === f.relevadorId;
                const pago = pagos[f.relevadorId];
                return (
                  <Fragment key={f.relevadorId}>
                    <tr className="hover:bg-surface/60">
                      <td className="px-5 py-3">
                        <button type="button" onClick={() => setAbierta(open ? null : f.relevadorId)} className="flex items-center gap-2 text-left font-semibold text-navy" aria-expanded={open}>
                          <ChevronDown size={16} className={`text-muted transition-transform ${open ? "rotate-180" : ""}`} /> {r.nombre}
                          {r.estado === "bloqueado" && <Badge tone="gray" className="!px-2 !py-0.5 text-[11px]">Bloqueado</Badge>}
                        </button>
                      </td>
                      <td className="px-3 py-3"><span className="inline-flex items-center gap-1 font-medium">{r.alias} <CopyButton value={r.alias} /></span></td>
                      <td className="px-3 py-3 text-right tabular-nums">{t.cantidadObras}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{f.avances}</td>
                      <td className="whitespace-nowrap px-3 py-3 text-right font-bold tabular-nums text-navy">{pesos(t.total)}</td>
                      <td className="px-5 py-3 text-right">
                        {pago ? (
                          <button type="button" title="Deshacer" onClick={() => setPagos((p) => ({ ...p, [f.relevadorId]: undefined }))}>
                            <Badge tone="green"><Check size={12} /> Pagado {pago.slice(0, 5)}</Badge>
                          </button>
                        ) : (
                          <Button size="sm" variant="secondary" onClick={() => { setPagos((p) => ({ ...p, [f.relevadorId]: hoy })); onToast(`Pago a ${r.nombre} registrado`); }}>Marcar pagado</Button>
                        )}
                      </td>
                    </tr>
                    {open && (
                      <tr className="bg-surface/60">
                        <td colSpan={6} className="px-5 pb-4 pt-1">
                          <div className="ml-6 grid gap-1 text-[13px] sm:max-w-md">
                            {f.obras.map((o) => (
                              <div key={o.tipo} className="flex justify-between gap-4"><span className="text-muted">{o.cantidad} × {o.tipo} ({pesos(VALOR_OBRA[o.tipo])})</span><span className="tabular-nums">{pesos(VALOR_OBRA[o.tipo] * o.cantidad)}</span></div>
                            ))}
                            {f.avances > 0 && <div className="flex justify-between gap-4"><span className="text-muted">{f.avances} × avance ({pesos(VALOR_AVANCE)})</span><span className="tabular-nums">{pesos(t.avances)}</span></div>}
                            <div className="mt-1 flex justify-between gap-4 border-t border-line pt-1 font-semibold text-navy"><span>Total</span><span className="tabular-nums">{pesos(t.total)}</span></div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="mt-5 p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <h2 className="text-base font-bold text-navy">Valores vigentes</h2>
          <span className="text-sm text-muted">Lo que cobra el relevador por cada obra aprobada según su tipo, y por cada avance.</span>
          <Link href="/admin/valores" className="ml-auto text-sm font-semibold text-blue hover:underline">Editar valores</Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {TIPOS_OBRA.map((t) => (
            <span key={t} className="rounded-full bg-surface px-3 py-1.5 text-[13px]"><span className="text-muted">{t}</span> <span className="font-semibold text-navy">{pesos(VALOR_OBRA[t])}</span></span>
          ))}
          <span className="rounded-full bg-green-50 px-3 py-1.5 text-[13px]"><span className="text-green-600">Cada avance</span> <span className="font-semibold text-navy">{pesos(VALOR_AVANCE)}</span></span>
        </div>
      </Card>
    </>
  );
}
