"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { History, Info, RotateCcw, Save } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { Modal, useToast } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import { pesos } from "@admin/lib/data";
import { createClient } from "@/lib/supabase/client";

type TipoValor = { id: number; nombre: string; valor: number };
type HistorialItem = { id: number; fecha: string; cambio: string };

function Monto({ value, onChange, label, changed }: { value: number; onChange: (n: number) => void; label: string; changed: boolean }) {
  return (
    <span className="relative block w-36">
      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">$</span>
      <input
        inputMode="numeric"
        aria-label={label}
        value={value ? value.toLocaleString("es-AR") : ""}
        onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, "")) || 0)}
        className={`h-11 w-full rounded-xl border bg-white pl-7 pr-3 text-right text-[15px] font-semibold tabular-nums outline-none focus:ring-2 focus:ring-blue-100 ${
          changed ? "border-amber bg-amber-50 text-navy" : "border-line text-ink focus:border-blue"
        }`}
      />
    </span>
  );
}

export function ValoresEditor() {
  const [tiposVig, setTiposVig] = useState<TipoValor[]>([]);
  const [tiposDraft, setTiposDraft] = useState<TipoValor[]>([]);
  const [avanceVig, setAvanceVig] = useState(1200);
  const [avanceDraft, setAvanceDraft] = useState(1200);
  const [historial, setHistorial] = useState<HistorialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmar, setConfirmar] = useState(false);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const [tRes, cRes, hRes] = await Promise.all([
        supabase.from("tipos_obra").select("id, nombre, valor_relevador").order("orden"),
        supabase.from("configuracion").select("valor").eq("clave", "valor_avance").maybeSingle(),
        supabase.from("historial_valores").select("id, cambio, creado_en").order("creado_en", { ascending: false }).limit(20),
      ]);

      const tMapped = (tRes.data ?? []).map((t) => ({ id: t.id, nombre: t.nombre, valor: t.valor_relevador }));
      setTiposVig(tMapped);
      setTiposDraft(tMapped);

      const av = cRes.data?.valor != null ? Number(cRes.data.valor) || 1200 : 1200;
      setAvanceVig(av);
      setAvanceDraft(av);

      setHistorial(
        (hRes.data ?? []).map((h) => ({
          id: h.id,
          fecha: new Date(h.creado_en).toLocaleDateString("es-AR"),
          cambio: h.cambio,
        })),
      );
      setLoading(false);
    };
    load();
  }, []);

  const cambios = useMemo(() => {
    const list: { label: string; de: number; a: number; tipoId?: number }[] = [];
    for (const d of tiposDraft) {
      const v = tiposVig.find((x) => x.id === d.id);
      if (v && v.valor !== d.valor) list.push({ label: d.nombre, de: v.valor, a: d.valor, tipoId: d.id });
    }
    if (avanceDraft !== avanceVig) list.push({ label: "Avance aprobado", de: avanceVig, a: avanceDraft });
    return list;
  }, [tiposDraft, tiposVig, avanceDraft, avanceVig]);

  const guardar = async () => {
    setSaving(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    for (const c of cambios) {
      if (c.tipoId !== undefined) {
        await supabase.from("tipos_obra").update({ valor_relevador: c.a }).eq("id", c.tipoId);
      } else {
        await supabase.from("configuracion").upsert({ clave: "valor_avance", valor: c.a, actualizado_por: user?.id ?? null });
      }
      await supabase.from("historial_valores").insert({
        cambio: `${c.label}: ${pesos(c.de)} → ${pesos(c.a)}`,
        rige_desde: new Date().toISOString().slice(0, 10),
        cambiado_por: user?.id ?? null,
      });
    }

    setTiposVig(tiposDraft);
    setAvanceVig(avanceDraft);
    const { data: hData } = await supabase
      .from("historial_valores")
      .select("id, cambio, creado_en")
      .order("creado_en", { ascending: false })
      .limit(20);
    if (hData) {
      setHistorial(
        hData.map((h) => ({
          id: h.id,
          fecha: new Date(h.creado_en).toLocaleDateString("es-AR"),
          cambio: h.cambio,
        })),
      );
    }

    setSaving(false);
    setConfirmar(false);
    toast.show("Valores actualizados en Supabase");
  };

  return (
    <>
      <PageHeader
        title="Valores para relevadores"
        subtitle="Cuánto cobra el relevador por cada obra o avance aprobado. Los cambios se aplican a futuras aprobaciones."
      />

      {loading ? (
        <Card className="p-10 text-center text-muted">Cargando valores desde Supabase…</Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div className="space-y-6">
            <Card className="overflow-hidden">
              <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-4">
                <h2 className="font-display text-lg font-bold text-navy">Obra nueva aprobada (por tipo)</h2>
                <Link href="/acc-adm/listas" className="ml-auto text-sm font-semibold text-blue hover:underline">Editar tipos de obra</Link>
              </div>
              <ul className="divide-y divide-line">
                {tiposDraft.map((t) => {
                  const vig = tiposVig.find((x) => x.id === t.id)?.valor ?? t.valor;
                  const changed = t.valor !== vig;
                  return (
                    <li key={t.id} className="flex flex-wrap items-center gap-4 px-5 py-3.5">
                      <span className="min-w-0 flex-1 font-medium text-navy">{t.nombre}</span>
                      {changed && <span className="text-xs text-muted">Antes {pesos(vig)}</span>}
                      <Monto
                        label={`Valor para ${t.nombre}`}
                        value={t.valor}
                        changed={changed}
                        onChange={(n) => setTiposDraft((xs) => xs.map((x) => (x.id === t.id ? { ...x, valor: n } : x)))}
                      />
                    </li>
                  );
                })}
              </ul>
            </Card>

            <Card className="p-5">
              <div className="flex flex-wrap items-center gap-4">
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-lg font-bold text-navy">Avance de obra aprobado</h2>
                  <p className="text-sm text-muted">Monto único para cualquier tipo de obra.</p>
                </div>
                {avanceDraft !== avanceVig && <span className="text-xs text-muted">Antes {pesos(avanceVig)}</span>}
                <Monto label="Valor por avance" value={avanceDraft} changed={avanceDraft !== avanceVig} onChange={setAvanceDraft} />
              </div>
            </Card>

            {cambios.length > 0 && (
              <Card className="flex flex-wrap items-center gap-3 border-amber/60 bg-amber-50 p-4">
                <p className="text-sm font-semibold text-navy">{cambios.length} cambio(s) sin guardar</p>
                <div className="ml-auto flex gap-2">
                  <Button variant="ghost" onClick={() => { setTiposDraft(tiposVig); setAvanceDraft(avanceVig); }}>
                    <RotateCcw size={15} /> Descartar
                  </Button>
                  <Button onClick={() => setConfirmar(true)}>
                    <Save size={15} /> Guardar cambios
                  </Button>
                </div>
              </Card>
            )}
          </div>

          <Card className="h-fit p-5">
            <h2 className="mb-3 flex items-center gap-2 font-display text-base font-bold text-navy">
              <History size={17} className="text-blue" /> Historial de cambios
            </h2>
            {historial.length === 0 ? (
              <p className="text-sm text-muted">Todavía no hay cambios registrados.</p>
            ) : (
              <ul className="space-y-3 text-sm">
                {historial.map((h) => (
                  <li key={h.id} className="border-b border-line pb-2.5 last:border-0 last:pb-0">
                    <p className="font-medium text-navy">{h.cambio}</p>
                    <p className="text-xs text-muted">{h.fecha}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}

      <Modal
        open={confirmar}
        onClose={() => setConfirmar(false)}
        title="Confirmar cambios de valores"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmar(false)}>Cancelar</Button>
            <Button disabled={saving} onClick={guardar}>{saving ? "Guardando…" : "Confirmar y guardar"}</Button>
          </>
        }
      >
        <p className="mb-3 flex items-center gap-2 rounded-xl bg-blue-50 p-3 text-sm text-blue">
          <Info size={16} className="shrink-0" /> Se aplican a las próximas aprobaciones en Moderación.
        </p>
        <ul className="space-y-2 text-sm">
          {cambios.map((c) => (
            <li key={c.label} className="flex items-center justify-between rounded-xl border border-line px-3.5 py-2">
              <span className="font-semibold text-navy">{c.label}</span>
              <span>
                <Badge tone="gray">{pesos(c.de)}</Badge> → <Badge tone="green">{pesos(c.a)}</Badge>
              </span>
            </li>
          ))}
        </ul>
      </Modal>
      {toast.node}
    </>
  );
}
