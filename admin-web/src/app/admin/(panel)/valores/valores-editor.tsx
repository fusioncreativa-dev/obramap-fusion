"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, History, Info, RotateCcw, Save, Smartphone } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { Modal, useToast, labelClass } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import { HISTORIAL_VALORES, LIQUIDACION, TIPOS_OBRA, VALOR_AVANCE, VALOR_OBRA, pesos, type TipoObra } from "@admin/lib/data";

type Valores = { obra: Record<TipoObra, number>; avance: number };
type Desde = "hoy" | "corte";
const PROXIMO_CORTE = "01/01/2027";

function Monto({ value, onChange, label, changed }: { value: number; onChange: (n: number) => void; label: string; changed: boolean }) {
  return (
    <span className="relative block w-36">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">$</span>
      <input inputMode="numeric" aria-label={label} value={value ? value.toLocaleString("es-AR") : ""}
        onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, "")) || 0)}
        className={`h-11 w-full rounded-xl border bg-white pl-7 pr-3 text-right text-[15px] font-semibold tabular-nums outline-none focus:ring-2 focus:ring-blue-100 ${changed ? "border-amber bg-amber-50 text-navy" : "border-line text-ink focus:border-blue"}`} />
    </span>
  );
}

export function ValoresEditor() {
  const [vigentes, setVigentes] = useState<Valores>({ obra: { ...VALOR_OBRA }, avance: VALOR_AVANCE });
  const [borrador, setBorrador] = useState<Valores>({ obra: { ...VALOR_OBRA }, avance: VALOR_AVANCE });
  const [historial, setHistorial] = useState(HISTORIAL_VALORES);
  const [confirmar, setConfirmar] = useState(false);
  const [desde, setDesde] = useState<Desde>("corte");
  const toast = useToast();

  const cambios = useMemo(() => {
    const c: { label: string; antes: number; ahora: number }[] = TIPOS_OBRA
      .filter((t) => borrador.obra[t] !== vigentes.obra[t])
      .map((t) => ({ label: t, antes: vigentes.obra[t], ahora: borrador.obra[t] }));
    if (borrador.avance !== vigentes.avance) c.push({ label: "Cada avance", antes: vigentes.avance, ahora: borrador.avance });
    return c;
  }, [borrador, vigentes]);

  /** Cuánto hubiera costado la liquidación del último mes con cada juego de valores. */
  const costo = (v: Valores) => LIQUIDACION.filas.reduce((s, f) => s + f.obras.reduce((a, o) => a + v.obra[o.tipo] * o.cantidad, 0) + f.avances * v.avance, 0);
  const antes = costo(vigentes), despues = costo(borrador);
  const sinValor = TIPOS_OBRA.filter((t) => !borrador.obra[t]);

  const guardar = () => {
    const texto = cambios.map((c) => `${c.label}: ${pesos(c.antes)} → ${pesos(c.ahora)}`).join(". ") + ".";
    setHistorial((h) => [{ fecha: "04/12/2026", quien: "Vos", cambio: texto, desde: desde === "hoy" ? "04/12/2026" : PROXIMO_CORTE }, ...h]);
    setVigentes(borrador);
    setConfirmar(false);
    toast.show(desde === "hoy" ? "Valores guardados: rigen desde hoy" : `Valores guardados: rigen desde el ${PROXIMO_CORTE}`);
  };

  return (
    <>
      <PageHeader title="Valores para relevadores"
        subtitle="Lo que cobra el relevador por cada obra aprobada según su tipo, y por cada avance aprobado. Se liquida con corte mensual." />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-4">
              <h2 className="text-base font-bold text-navy">Por obra nueva, según el tipo</h2>
              <Link href="/admin/listas" className="ml-auto text-sm font-semibold text-blue hover:underline">Editar tipos de obra</Link>
            </div>
            <ul className="divide-y divide-line">
              {TIPOS_OBRA.map((t) => {
                const changed = borrador.obra[t] !== vigentes.obra[t];
                return (
                  <li key={t} className="flex items-center gap-3 px-5 py-2.5">
                    <span className="min-w-0 flex-1 font-medium text-ink">{t}</span>
                    {changed && <span className="hidden text-xs text-muted line-through sm:inline">{pesos(vigentes.obra[t])}</span>}
                    {!borrador.obra[t] && <Badge tone="amber" className="!px-2 !py-0.5 text-[11px]">Sin valor</Badge>}
                    <Monto label={`Valor por obra ${t}`} value={borrador.obra[t]} changed={changed}
                      onChange={(n) => setBorrador((b) => ({ ...b, obra: { ...b.obra, [t]: n } }))} />
                  </li>
                );
              })}
            </ul>
            <p className="flex items-start gap-2 border-t border-line bg-surface px-5 py-3 text-xs text-muted">
              <Info size={14} className="mt-0.5 shrink-0" /> Si agregás un tipo de obra en Listas configurables, aparece acá sin valor hasta que lo cargues. No se puede guardar con tipos sin valor.
            </p>
          </Card>

          <Card className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
            <div className="flex-1">
              <h2 className="text-base font-bold text-navy">Por cada avance aprobado</h2>
              <p className="text-sm text-muted">Mismo valor para cualquier tipo de obra y etapa.</p>
            </div>
            <Monto label="Valor por avance" value={borrador.avance} changed={borrador.avance !== vigentes.avance}
              onChange={(n) => setBorrador((b) => ({ ...b, avance: n }))} />
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="text-base font-bold text-navy">Impacto estimado</h2>
            <p className="mt-1 text-sm text-muted">Lo que hubiera costado la liquidación de {LIQUIDACION.periodo.toLowerCase()} con estos valores.</p>
            <div className="mt-4 flex items-end gap-3">
              <div>
                <p className="text-xs text-muted">Valores vigentes</p>
                <p className="font-display text-xl font-bold text-navy">{pesos(antes)}</p>
              </div>
              <ArrowRight size={18} className="mb-1.5 text-muted" />
              <div>
                <p className="text-xs text-muted">Con los cambios</p>
                <p className={`font-display text-xl font-bold ${despues > antes ? "text-[#8a6400]" : despues < antes ? "text-green-600" : "text-navy"}`}>{pesos(despues)}</p>
              </div>
            </div>
            {despues !== antes && (
              <p className="mt-2 text-sm font-semibold text-ink">{despues > antes ? "+" : "−"}{pesos(Math.abs(despues - antes))} ({despues > antes ? "+" : "−"}{Math.abs(Math.round(((despues - antes) / antes) * 100))}%)</p>
            )}
          </Card>

          <Card className="flex gap-3 p-5">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue"><Smartphone size={18} /></span>
            <p className="text-sm text-muted">El relevador ve estos valores en Mi cuenta de la app, junto con su acumulado del mes. Un cambio no modifica lo que ya está aprobado antes de la fecha desde la que rige.</p>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-navy"><History size={18} className="text-muted" /> Historial de cambios</h2>
            <ol className="space-y-4">
              {historial.map((h, i) => (
                <li key={i} className="border-l-2 border-line pl-4 text-sm">
                  <p className="font-semibold text-navy">{h.fecha} · {h.quien}</p>
                  <p className="text-ink">{h.cambio}</p>
                  <p className="text-xs text-muted">Rige desde el {h.desde}</p>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>

      {cambios.length > 0 && (
        <div className="sticky bottom-4 z-30 mt-6 flex flex-wrap items-center gap-3 rounded-card bg-navy px-5 py-3 text-white shadow-float">
          <p className="flex-1 text-sm font-semibold">{cambios.length} {cambios.length === 1 ? "cambio sin guardar" : "cambios sin guardar"}{sinValor.length > 0 && <span className="font-normal text-amber"> · faltan valores</span>}</p>
          <Button variant="ghost" size="sm" className="!text-white hover:!bg-white/10" onClick={() => setBorrador(vigentes)}><RotateCcw size={15} /> Descartar</Button>
          <Button size="sm" onClick={() => setConfirmar(true)} disabled={sinValor.length > 0}><Save size={15} /> Guardar</Button>
        </div>
      )}

      <Modal open={confirmar} onClose={() => setConfirmar(false)} title="Confirmar nuevos valores"
        footer={<>
          <Button variant="ghost" onClick={() => setConfirmar(false)}>Cancelar</Button>
          <Button onClick={guardar}><Save size={16} /> Guardar valores</Button>
        </>}>
        <ul className="mb-5 divide-y divide-line rounded-xl border border-line text-sm">
          {cambios.map((c) => (
            <li key={c.label} className="flex items-center gap-2 px-3.5 py-2.5">
              <span className="flex-1 font-medium text-ink">{c.label}</span>
              <span className="text-muted line-through">{pesos(c.antes)}</span>
              <ArrowRight size={14} className="text-muted" />
              <span className="font-semibold text-navy">{pesos(c.ahora)}</span>
            </li>
          ))}
        </ul>
        <fieldset className="space-y-2">
          <legend className={labelClass}>¿Desde cuándo rigen?</legend>
          {([["corte", `Desde el próximo corte (${PROXIMO_CORTE})`, "Diciembre se sigue pagando con los valores actuales. Recomendado."], ["hoy", "Desde hoy", "Lo que se apruebe desde hoy se paga con los valores nuevos; lo aprobado antes, no cambia."]] as const).map(([id, t, d]) => (
            <label key={id} className={`flex cursor-pointer gap-3 rounded-xl border p-3 text-sm ${desde === id ? "border-blue bg-blue-50" : "border-line"}`}>
              <input type="radio" checked={desde === id} onChange={() => setDesde(id)} className="mt-0.5 accent-[#01559a]" />
              <span><span className="font-semibold text-navy">{t}</span><span className="block text-muted">{d}</span></span>
            </label>
          ))}
        </fieldset>
      </Modal>
      {toast.node}
    </>
  );
}
