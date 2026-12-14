"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle, ArrowLeft, BadgeCheck, Ban, Building2, CalendarClock, Check, FileText, HardHat, Image as ImageIcon, Landmark, MailQuestion, Send,
} from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { Modal, Tabs, useToast, inputClass, labelClass } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import {
  MATRICULAS_POR_VENCER, MOTIVOS_RECHAZO_REGISTRO, PLAZO_VERIFICACION, REGISTROS, TIPO_CUENTA_LABEL, type Documento, type Registro, type TipoCuenta,
} from "@admin/lib/data";

type Tab = "pendientes" | "aprobados" | "rechazados" | "vencimientos";
const ICONO: Record<TipoCuenta, typeof HardHat> = { profesional: HardHat, empresa: Building2, organismo: Landmark };
const hoy = new Date(2026, 11, 4);
const aFecha = (s: string) => { const [d, m, y] = s.split("/").map(Number); return new Date(y, m - 1, d); };
const restan = (r: Registro) => PLAZO_VERIFICACION - r.diasDesde;

const CONTROLES: Record<TipoCuenta, string[]> = {
  profesional: ["La matrícula figura en el padrón del colegio o consejo", "El nombre coincide con la constancia", "La fecha de vencimiento coincide con la constancia"],
  empresa: ["El CUIT es válido y corresponde a la razón social", "La persona acredita representar a la empresa"],
  organismo: ["El email es institucional del organismo", "La nota o el acto de designación es válido"],
};

function Plazo({ r }: { r: Registro }) {
  const n = restan(r);
  if (n <= 0) return <Badge tone="gray" className="!bg-[#fdeaea] !text-danger">Plazo vencido</Badge>;
  if (n <= 2) return <Badge tone="amber"><CalendarClock size={12} /> {n === 1 ? "Queda 1 día" : `Quedan ${n} días`}</Badge>;
  return <Badge tone="gray"><CalendarClock size={12} /> Quedan {n} días</Badge>;
}

export function VerificacionesManager() {
  const [lista, setLista] = useState<Registro[]>(REGISTROS);
  const [tab, setTab] = useState<Tab>("pendientes");
  const [selId, setSelId] = useState<string>("");
  const [movil, setMovil] = useState(false);
  const [modal, setModal] = useState<null | "rechazar" | "pedir">(null);
  const [avisados, setAvisados] = useState<string[]>([]);
  const toast = useToast();

  const pendientes = useMemo(() => lista.filter((r) => r.estado === "pendiente" || r.estado === "esperando").sort((a, b) => restan(a) - restan(b)), [lista]);
  const sel = pendientes.find((r) => r.id === selId) ?? pendientes[0];
  const actualizar = (id: string, c: Partial<Registro>) => setLista((xs) => xs.map((r) => (r.id === id ? { ...r, ...c } : r)));
  const siguiente = (id: string) => { const resto = pendientes.filter((r) => r.id !== id); setSelId(resto[0]?.id ?? ""); setModal(null); };

  return (
    <>
      <PageHeader title="Verificación de registros"
        subtitle={`Profesionales, empresas desarrolladoras y organismos que se registraron en el portal. Hay que responder dentro de los ${PLAZO_VERIFICACION} días.`} />

      <div data-tour="verif-tabs" className="mb-5">
        <Tabs<Tab> value={tab} onChange={(t) => { setTab(t); setMovil(false); }} tabs={[
          { id: "pendientes", label: "Por verificar", count: pendientes.length },
          { id: "aprobados", label: "Aprobados", count: lista.filter((r) => r.estado === "aprobado").length },
          { id: "rechazados", label: "Rechazados", count: lista.filter((r) => r.estado === "rechazado").length },
          { id: "vencimientos", label: "Matrículas por vencer", count: MATRICULAS_POR_VENCER.length },
        ]} />
      </div>

      {tab === "pendientes" && (
        pendientes.length === 0 ? (
          <Card className="flex flex-col items-center gap-2 border-dashed px-6 py-14 text-center">
            <Check size={28} className="text-green" />
            <p className="font-semibold text-navy">No quedan registros por verificar.</p>
          </Card>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
            <ul data-tour="verif-lista" className={`space-y-2 ${movil ? "hidden lg:block" : ""}`}>
              {pendientes.map((r) => {
                const Icon = ICONO[r.tipo];
                const on = sel?.id === r.id;
                return (
                  <li key={r.id}>
                    <button type="button" onClick={() => { setSelId(r.id); setMovil(true); }}
                      className={`flex w-full gap-3 rounded-card border bg-white p-3.5 text-left transition-colors ${on ? "border-blue ring-2 ring-blue-100" : "border-line hover:border-blue/40"}`}>
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue"><Icon size={18} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-navy">{r.razonSocial ?? r.organismo ?? r.nombre}</span>
                        <span className="block truncate text-xs text-muted">{r.tipo === "profesional" ? r.profesion : TIPO_CUENTA_LABEL[r.tipo]} · Plan {r.plan}</span>
                        <span className="mt-1.5 flex flex-wrap gap-1.5">
                          <Plazo r={r} />
                          {r.estado === "esperando" && <Badge tone="blue" className="!px-2 !py-0.5 text-[11px]">Esperando datos</Badge>}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {sel && (
              <div data-tour="verif-detalle" className={movil ? "" : "hidden lg:block"}>
                <button type="button" onClick={() => setMovil(false)} className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-blue lg:hidden"><ArrowLeft size={16} /> Volver a la lista</button>
                <Detalle key={sel.id} r={sel} onAccion={setModal}
                  onAprobar={() => { actualizar(sel.id, { estado: "aprobado" }); toast.show(`${sel.razonSocial ?? sel.organismo ?? sel.nombre} verificado`); siguiente(sel.id); }} />
              </div>
            )}
          </div>
        )
      )}

      {(tab === "aprobados" || tab === "rechazados") && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Cuenta</th>
                  <th className="px-3 py-3 font-semibold">Tipo</th>
                  <th className="px-3 py-3 font-semibold">Plan</th>
                  <th className="px-3 py-3 font-semibold">Registro</th>
                  {tab === "rechazados" && <th className="px-5 py-3 font-semibold">Motivo</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {lista.filter((r) => r.estado === (tab === "aprobados" ? "aprobado" : "rechazado")).map((r) => (
                  <tr key={r.id}>
                    <td className="px-5 py-3"><span className="flex items-center gap-2 font-semibold text-navy">{tab === "aprobados" && <BadgeCheck size={16} className="text-green" />}{r.razonSocial ?? r.organismo ?? r.nombre}</span><span className="text-xs text-muted">{r.email}</span></td>
                    <td className="px-3 py-3">{r.tipo === "profesional" ? r.profesion : TIPO_CUENTA_LABEL[r.tipo]}</td>
                    <td className="px-3 py-3">{r.plan}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-muted">{r.fecha}</td>
                    {tab === "rechazados" && <td className="px-5 py-3 text-muted">{r.motivo}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "vencimientos" && (
        <>
          <p className="mb-3 text-sm text-muted">Profesionales verificados cuya matrícula vence en los próximos 60 días, según la fecha que cargaron. Avisales para que suban la constancia renovada.</p>
          <Card className="overflow-hidden">
            <ul className="divide-y divide-line">
              {MATRICULAS_POR_VENCER.map((m) => {
                const ok = avisados.includes(m.matricula);
                return (
                  <li key={m.matricula} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-navy">{m.nombre} <span className="font-normal text-muted">· {m.profesion} · {m.matricula}</span></p>
                      <p className={`text-sm ${m.dias <= 30 ? "font-semibold text-[#8a6400]" : "text-muted"}`}>Vence el {m.vence} (en {m.dias} días)</p>
                    </div>
                    {ok ? <Badge tone="green"><Check size={12} /> Aviso enviado</Badge> : (
                      <Button size="sm" variant="outline" onClick={() => { setAvisados((a) => [...a, m.matricula]); toast.show(`Aviso enviado a ${m.nombre}`); }}><Send size={14} /> Avisar por email</Button>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>
        </>
      )}

      {sel && (
        <>
          <MotivoRegistroModal open={modal === "rechazar"} r={sel} onClose={() => setModal(null)}
            onConfirm={(motivo) => { actualizar(sel.id, { estado: "rechazado", motivo }); toast.show("Registro rechazado: se le avisa por email"); siguiente(sel.id); }} />
          <PedirDatosModal open={modal === "pedir"} r={sel} onClose={() => setModal(null)}
            onConfirm={(motivo) => { actualizar(sel.id, { estado: "esperando", motivo }); setModal(null); toast.show("Pedido enviado por email"); }} />
        </>
      )}
      {toast.node}
    </>
  );
}

function Detalle({ r, onAccion, onAprobar }: { r: Registro; onAccion: (m: "rechazar" | "pedir") => void; onAprobar: () => void }) {
  const [hechos, setHechos] = useState<string[]>([]);
  const [doc, setDoc] = useState<Documento | null>(null);
  const Icon = ICONO[r.tipo];
  const controles = CONTROLES[r.tipo];
  const listo = controles.every((c) => hechos.includes(c));
  const venc = r.vencimientoMatricula ? aFecha(r.vencimientoMatricula) : null;
  const vencida = venc ? venc < hoy : false;
  const diasVenc = venc ? Math.round((venc.getTime() - hoy.getTime()) / 86400000) : 0;

  const filas: [string, string | undefined][] = r.tipo === "profesional"
    ? [["Profesión", r.profesion], [r.profesion === "Escribano/a" ? "Registro notarial" : "Matrícula", r.matricula], ["Colegio o consejo", r.colegio], ["Vencimiento de matrícula", r.vencimientoMatricula]]
    : r.tipo === "empresa"
      ? [["Razón social", r.razonSocial], ["Nombre comercial", r.nombreComercial], ["CUIT", r.cuit], ["Responsable", `${r.nombre} · ${r.cargo}`]]
      : [["Organismo", r.organismo], ["Tipo", `${r.tipoOrganismo} · ${r.nivel}`], ["CUIT", r.cuit], ["Responsable", `${r.nombre} · ${r.cargo}`], ["Email institucional", r.emailInstitucional]];

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
        <span className="flex size-11 items-center justify-center rounded-full bg-blue-50 text-blue"><Icon size={20} /></span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-bold text-navy">{r.razonSocial ?? r.organismo ?? r.nombre}</p>
          <p className="text-sm text-muted">{TIPO_CUENTA_LABEL[r.tipo]} · se registró el {r.fecha} · Plan {r.plan}</p>
        </div>
        <Plazo r={r} />
      </div>

      <div className="grid gap-6 p-5 xl:grid-cols-2">
        <div className="space-y-5">
          {r.estado === "esperando" && r.motivo && (
            <div className="rounded-xl border border-blue/30 bg-blue-50 p-3.5 text-sm">
              <p className="flex items-center gap-2 font-semibold text-navy"><MailQuestion size={16} className="text-blue" /> Esperando datos</p>
              <p className="mt-1 text-ink">Le pedimos: {r.motivo}</p>
            </div>
          )}
          {vencida && (
            <div className="rounded-xl border border-danger/30 bg-[#fdeaea] p-3.5 text-sm">
              <p className="flex items-center gap-2 font-semibold text-danger"><AlertTriangle size={16} /> La matrícula venció el {r.vencimientoMatricula}</p>
              <p className="mt-1 text-ink">Pedile la constancia renovada antes de aprobar.</p>
            </div>
          )}
          <dl className="grid gap-x-4 gap-y-3 text-sm sm:grid-cols-2">
            {filas.map(([k, v]) => (
              <div key={k}>
                <dt className="text-muted">{k}</dt>
                <dd className={`font-semibold ${k === "Vencimiento de matrícula" && vencida ? "text-danger" : "text-ink"}`}>
                  {v}{k === "Vencimiento de matrícula" && !vencida && diasVenc <= 120 && <span className="ml-1 font-normal text-[#8a6400]">(en {diasVenc} días)</span>}
                </dd>
              </div>
            ))}
            <div className="min-w-0"><dt className="text-muted">Email</dt><dd className="font-semibold text-ink [overflow-wrap:anywhere]">{r.email}</dd></div>
            <div><dt className="text-muted">Teléfono</dt><dd className="font-semibold text-ink">{r.telefono}</dd></div>
            <div><dt className="text-muted">Zona</dt><dd className="font-semibold text-ink">{r.zona}</dd></div>
          </dl>
          <div>
            <p className={labelClass}>Documentación</p>
            <ul className="space-y-2">
              {r.documentos.map((d) => (
                <li key={d.nombre}>
                  <button type="button" onClick={() => setDoc(d)} className="flex w-full items-center gap-3 rounded-xl border border-line p-3 text-left text-sm hover:border-blue/40 hover:bg-surface">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-surface text-blue">{d.tipo === "pdf" ? <FileText size={18} /> : <ImageIcon size={18} />}</span>
                    <span className="min-w-0 flex-1"><span className="block font-semibold text-navy">{d.etiqueta}</span><span className="text-xs text-muted">{d.nombre} · {d.peso}</span></span>
                    <span className="font-semibold text-blue">Ver</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div>
          <p className={labelClass}>Controles antes de aprobar</p>
          <ul className="space-y-2">
            {controles.map((c) => {
              const ok = hechos.includes(c);
              return (
                <li key={c}>
                  <label className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm ${ok ? "border-green/40 bg-green-50" : "border-line hover:bg-surface"}`}>
                    <input type="checkbox" checked={ok} onChange={() => setHechos((h) => (ok ? h.filter((x) => x !== c) : [...h, c]))} className="mt-0.5 size-4 accent-[#07b231]" />
                    <span className={ok ? "font-medium text-navy" : "text-ink"}>{c}</span>
                  </label>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 rounded-xl bg-surface p-3.5 text-sm text-muted">
            {r.tipo === "organismo"
              ? "Al aprobarlo aparece en el Directorio con la etiqueta Organismo, con cualquier plan."
              : r.plan === "Básico"
                ? "Queda verificado. Su perfil aparece en el Directorio cuando contrate Plus o Premium."
                : `Al aprobarlo, su perfil aparece en el Directorio como verificado (plan ${r.plan}).`}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-line bg-white px-5 py-4 sm:flex-row sm:items-center">
        <p className="text-sm text-muted">{listo ? "Controles completos." : `Marcá los ${controles.length} controles para aprobar.`}</p>
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          <Button variant="ghost" className="!text-danger hover:!bg-[#fdeaea]" onClick={() => onAccion("rechazar")}><Ban size={17} /> Rechazar</Button>
          <Button variant="outline" onClick={() => onAccion("pedir")}><MailQuestion size={17} /> Pedir datos</Button>
          <Button disabled={!listo} onClick={onAprobar}><BadgeCheck size={18} /> Aprobar</Button>
        </div>
      </div>

      <Modal open={!!doc} onClose={() => setDoc(null)} title={doc?.etiqueta ?? ""}>
        {doc && (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-line bg-surface px-6 py-12 text-center">
            {doc.tipo === "pdf" ? <FileText size={40} className="text-blue" /> : <ImageIcon size={40} className="text-blue" />}
            <p className="font-semibold text-navy">{doc.nombre}</p>
            <p className="text-sm text-muted">En producción acá se ve el archivo que subió, con zoom y descarga.</p>
          </div>
        )}
      </Modal>
    </Card>
  );
}

function MotivoRegistroModal({ open, r, onClose, onConfirm }: { open: boolean; r: Registro; onClose: () => void; onConfirm: (m: string) => void }) {
  const [motivo, setMotivo] = useState<string>(MOTIVOS_RECHAZO_REGISTRO[0]);
  const [detalle, setDetalle] = useState("");
  const otro = motivo === "Otro motivo";
  return (
    <Modal open={open} onClose={onClose} title={`Rechazar registro de ${r.razonSocial ?? r.organismo ?? r.nombre}`}
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button className="!bg-danger hover:!bg-[#b92f2f]" disabled={otro && detalle.trim().length < 4} onClick={() => onConfirm(otro ? detalle.trim() : motivo)}>Rechazar registro</Button>
      </>}>
      <p className="mb-4 text-sm text-muted">Le llega un email con el motivo. La cuenta sigue activa como público general.</p>
      <fieldset className="space-y-2">
        <legend className={labelClass}>Motivo</legend>
        {MOTIVOS_RECHAZO_REGISTRO.map((m) => (
          <label key={m} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm ${motivo === m ? "border-blue bg-blue-50 font-semibold text-navy" : "border-line hover:bg-surface"}`}>
            <input type="radio" checked={motivo === m} onChange={() => setMotivo(m)} className="accent-[#01559a]" /> {m}
          </label>
        ))}
      </fieldset>
      <label className="mt-4 block">
        <span className={labelClass}>Comentario {otro ? "(obligatorio)" : "(opcional)"}</span>
        <textarea rows={3} value={detalle} onChange={(e) => setDetalle(e.target.value)} className={`${inputClass} h-auto py-2.5`} />
      </label>
    </Modal>
  );
}

function PedirDatosModal({ open, r, onClose, onConfirm }: { open: boolean; r: Registro; onClose: () => void; onConfirm: (m: string) => void }) {
  const sugerencias = r.tipo === "profesional"
    ? ["Una foto completa y legible de la matrícula", "La constancia de matrícula renovada", "La fecha de vencimiento correcta"]
    : r.tipo === "empresa" ? ["La constancia de CUIT actualizada", "El poder o estatuto que acredite la representación"] : ["La nota oficial firmada", "Un email institucional del organismo"];
  const [texto, setTexto] = useState("");
  return (
    <Modal open={open} onClose={onClose} title="Pedir más datos"
      footer={<>
        <Button variant="ghost" onClick={onClose}>Cancelar</Button>
        <Button variant="secondary" disabled={texto.trim().length < 4} onClick={() => onConfirm(texto.trim())}><Send size={15} /> Enviar pedido</Button>
      </>}>
      <p className="mb-3 text-sm text-muted">Le llega un email a {r.email} con lo que tiene que completar desde Mi cuenta.</p>
      <div className="mb-3 flex flex-wrap gap-2">
        {sugerencias.map((s) => (
          <button key={s} type="button" onClick={() => setTexto(s)} className="rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-navy hover:bg-blue-50">{s}</button>
        ))}
      </div>
      <label className="block">
        <span className={labelClass}>Qué le falta</span>
        <textarea rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escribí o elegí una sugerencia" className={`${inputClass} h-auto py-2.5`} />
      </label>
    </Modal>
  );
}

