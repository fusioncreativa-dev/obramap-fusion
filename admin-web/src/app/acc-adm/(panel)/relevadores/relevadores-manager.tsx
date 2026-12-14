"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Ban, Check, MapPin, Phone, RefreshCw, Search, ShieldOff, UserCheck, Wallet, X } from "lucide-react";
import { Badge, Button, Card } from "@admin/components/ui";
import { CopyButton, Modal, Tabs, useToast, inputClass, labelClass } from "@admin/components/admin-ui";
import { PageHeader } from "@admin/components/admin-shell";
import { pesos } from "@admin/lib/data";
import { createClient } from "@/lib/supabase/client";

type Tab = "pendientes" | "habilitados" | "bloqueados" | "liquidacion";
const TABS: Tab[] = ["pendientes", "habilitados", "bloqueados", "liquidacion"];

type RelevadorRow = {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  aliasCobro: string;
  departamento: string;
  estado: "pendiente" | "habilitado" | "suspendido" | "bloqueado";
  motivoBloqueo?: string | null;
  creadoEn: string;
  obrasAprobadas: number;
};

type LiquidacionRow = {
  id: string;
  relevadorId: string;
  nombre: string;
  alias: string;
  periodo: string;
  cantObras: number;
  cantAvances: number;
  total: number;
  estado: "abierta" | "cerrada" | "pagada";
  pagadoEn: string | null;
};

const iniciales = (n: string) =>
  n.split(" ").filter(Boolean).map((p) => p[0]).slice(0, 2).join("").toUpperCase() || "RE";

export function RelevadoresManager() {
  const [lista, setLista] = useState<RelevadorRow[]>([]);
  const [liquidaciones, setLiquidaciones] = useState<LiquidacionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const hash = useSyncExternalStore(
    (fn) => {
      window.addEventListener("hashchange", fn);
      return () => window.removeEventListener("hashchange", fn);
    },
    () => location.hash,
    () => "",
  );
  const [tabSel, setTab] = useState<Tab | null>(null);
  const tab: Tab = tabSel ?? TABS.find((t) => hash.endsWith(t)) ?? "pendientes";
  const [q, setQ] = useState("");
  const [bloquear, setBloquear] = useState<RelevadorRow | null>(null);
  const [generando, setGenerando] = useState(false);
  const toast = useToast();

  const loadAll = async () => {
    const supabase = createClient();
    const [relRes, liqRes, obrasRes] = await Promise.all([
      supabase
        .from("relevadores")
        .select("perfil_id, alias_cobro, estado, motivo_bloqueo, creado_en, perfil:perfiles!relevadores_perfil_id_fkey(nombre, email, telefono), departamentos(nombre)")
        .order("creado_en", { ascending: false }),
      supabase
        .from("liquidaciones")
        .select("id, relevador_id, periodo, cant_obras, cant_avances, total, estado, pagado_en")
        .order("periodo", { ascending: false }),
      supabase.from("obras").select("relevador_id").eq("estado", "aprobada"),
    ]);

    const obrasCount = new Map<string, number>();
    for (const o of obrasRes.data ?? []) {
      obrasCount.set(o.relevador_id, (obrasCount.get(o.relevador_id) ?? 0) + 1);
    }

    const mappedRel: RelevadorRow[] = (relRes.data ?? []).map((r) => {
      const p = Array.isArray(r.perfil) ? r.perfil[0] : r.perfil;
      const d = Array.isArray(r.departamentos) ? r.departamentos[0] : r.departamentos;
      return {
        id: r.perfil_id,
        nombre: p?.nombre || p?.email || "Relevador",
        email: p?.email || "—",
        telefono: p?.telefono || "—",
        aliasCobro: r.alias_cobro,
        departamento: d?.nombre ?? "—",
        estado: r.estado,
        motivoBloqueo: r.motivo_bloqueo,
        creadoEn: new Date(r.creado_en).toLocaleDateString("es-AR"),
        obrasAprobadas: obrasCount.get(r.perfil_id) ?? 0,
      };
    });
    setLista(mappedRel);

    const relMap = new Map(mappedRel.map((x) => [x.id, x]));
    setLiquidaciones(
      (liqRes.data ?? []).map((l) => {
        const rel = relMap.get(l.relevador_id);
        return {
          id: l.id,
          relevadorId: l.relevador_id,
          nombre: rel?.nombre ?? "Relevador",
          alias: rel?.aliasCobro ?? "—",
          periodo: l.periodo,
          cantObras: l.cant_obras,
          cantAvances: l.cant_avances,
          total: l.total,
          estado: l.estado,
          pagadoEn: l.pagado_en ? new Date(l.pagado_en).toLocaleDateString("es-AR") : null,
        };
      }),
    );
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const counts = useMemo(
    () => ({
      pendientes: lista.filter((r) => r.estado === "pendiente").length,
      habilitados: lista.filter((r) => r.estado === "habilitado").length,
      bloqueados: lista.filter((r) => r.estado === "bloqueado" || r.estado === "suspendido").length,
    }),
    [lista],
  );

  const filtrados = useMemo(
    () =>
      lista
        .filter((r) =>
          tab === "pendientes"
            ? r.estado === "pendiente"
            : tab === "habilitados"
              ? r.estado === "habilitado"
              : r.estado === "bloqueado" || r.estado === "suspendido",
        )
        .filter((r) => !q || `${r.nombre} ${r.email} ${r.departamento} ${r.aliasCobro}`.toLowerCase().includes(q.toLowerCase())),
    [lista, tab, q],
  );

  const cambiarEstadoRelevador = async (
    r: RelevadorRow,
    estado: RelevadorRow["estado"],
    motivo?: string,
    msg?: string,
  ) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("relevadores")
      .update({ estado, motivo_bloqueo: motivo ?? null })
      .eq("perfil_id", r.id);
    if (error) {
      toast.show(`Error: ${error.message}`);
      return;
    }
    setLista((xs) => xs.map((x) => (x.id === r.id ? { ...x, estado, motivoBloqueo: motivo ?? null } : x)));
    toast.show(msg ?? `Estado de ${r.nombre} actualizado`);
  };

  const generarMesActual = async () => {
    setGenerando(true);
    const supabase = createClient();
    const hoy = new Date().toISOString().slice(0, 10);
    const { data, error } = await supabase.rpc("generar_liquidaciones", { p_periodo: hoy });
    setGenerando(false);
    if (error) {
      toast.show(`Error al liquidar: ${error.message}`);
      return;
    }
    await loadAll();
    toast.show(`Liquidación actualizada (${data ?? 0} registros)`);
  };

  const marcarPagado = async (liq: LiquidacionRow) => {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { error } = await supabase
      .from("liquidaciones")
      .update({ estado: "pagada", pagado_en: new Date().toISOString(), pagado_por: user?.id ?? null })
      .eq("id", liq.id);
    if (error) {
      toast.show(`Error: ${error.message}`);
      return;
    }
    setLiquidaciones((xs) =>
      xs.map((x) => (x.id === liq.id ? { ...x, estado: "pagada", pagadoEn: new Date().toLocaleDateString("es-AR") } : x)),
    );
    toast.show(`Pago registrado para ${liq.nombre}`);
  };

  const totalLiq = liquidaciones.reduce((s, l) => s + l.total, 0);
  const pagadoLiq = liquidaciones.filter((l) => l.estado === "pagada").reduce((s, l) => s + l.total, 0);

  return (
    <>
      <PageHeader
        title="Relevadores"
        subtitle="Gestión del rol de relevador de calle (independiente de su plan en el portal) y liquidaciones mensuales."
      />

      <div data-tour="relevadores-filtros" className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs<Tab>
          value={tab}
          onChange={setTab}
          tabs={[
            { id: "pendientes", label: "Pendientes de habilitación", count: counts.pendientes },
            { id: "habilitados", label: "Habilitados", count: counts.habilitados },
            { id: "bloqueados", label: "Suspendidos / Bloqueados", count: counts.bloqueados },
            { id: "liquidacion", label: "Liquidación" },
          ]}
        />
        {tab !== "liquidacion" && (
          <label className="relative lg:w-72">
            <span className="sr-only">Buscar relevador</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nombre, zona o alias" className={`${inputClass} h-10 rounded-full pl-9 text-sm`} />
          </label>
        )}
      </div>

      {loading ? (
        <Card className="p-10 text-center text-muted">Cargando relevadores desde Supabase…</Card>
      ) : tab !== "liquidacion" ? (
        filtrados.length === 0 ? (
          <Card className="border-dashed p-12 text-center">
            <UserCheck className="mx-auto mb-2 text-green" size={30} />
            <p className="font-semibold text-navy">No hay relevadores en esta vista</p>
          </Card>
        ) : (
          <div data-tour="relevadores-lista" className="grid gap-4 md:grid-cols-2">
            {filtrados.map((r) => (
              <Card key={r.id} className="flex flex-col gap-4 p-5">
                <div className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-blue-50 font-bold text-blue">
                    {iniciales(r.nombre)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display font-bold text-navy">{r.nombre}</h2>
                      <Badge tone={r.estado === "habilitado" ? "green" : r.estado === "pendiente" ? "amber" : "gray"}>
                        {r.estado}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-sm text-muted">
                      {r.email} · <MapPin size={13} className="inline" /> {r.departamento}
                    </p>
                    <p className="mt-1 flex flex-wrap gap-x-4 text-xs text-muted">
                      <span><Phone size={12} className="inline" /> {r.telefono}</span>
                      <span>Alias: <b className="text-navy">{r.aliasCobro}</b></span>
                      <span>Obras aprobadas: <b className="text-navy">{r.obrasAprobadas}</b></span>
                    </p>
                    {r.motivoBloqueo && <p className="mt-2 rounded-lg bg-[#fdeaea] px-3 py-1.5 text-xs text-danger">Motivo: {r.motivoBloqueo}</p>}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 border-t border-line pt-3">
                  {r.estado === "pendiente" && (
                    <>
                      <Button size="sm" onClick={() => cambiarEstadoRelevador(r, "habilitado", undefined, `${r.nombre} ya puede cargar obras`)}>
                        <Check size={15} /> Habilitar relevador
                      </Button>
                      <Button size="sm" variant="ghost" className="!text-danger" onClick={() => setBloquear(r)}>
                        <X size={15} /> Rechazar / Bloquear
                      </Button>
                    </>
                  )}
                  {r.estado === "habilitado" && (
                    <Button size="sm" variant="ghost" className="!text-danger" onClick={() => setBloquear(r)}>
                      <Ban size={15} /> Suspender / Bloquear rol
                    </Button>
                  )}
                  {(r.estado === "bloqueado" || r.estado === "suspendido") && (
                    <Button size="sm" variant="outline" onClick={() => cambiarEstadoRelevador(r, "habilitado", undefined, `${r.nombre} fue habilitado nuevamente`)}>
                      <ShieldOff size={15} /> Rehabilitar relevador
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )
      ) : (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Total liquidado</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-navy">{pesos(totalLiq)}</p>
            </Card>
            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Pagado</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-green">{pesos(pagadoLiq)}</p>
            </Card>
            <Card className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Pendiente</p>
                <p className="mt-1 font-display text-2xl font-extrabold text-navy">{pesos(totalLiq - pagadoLiq)}</p>
              </div>
              <Button size="sm" disabled={generando} onClick={generarMesActual}>
                <RefreshCw size={14} /> {generando ? "Calculando…" : "Calcular mes"}
              </Button>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="bg-surface text-left text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Relevador</th>
                    <th className="px-3 py-3 font-semibold">Período</th>
                    <th className="px-3 py-3 font-semibold">Alias</th>
                    <th className="px-3 py-3 text-right font-semibold">Obras / Avances</th>
                    <th className="px-3 py-3 text-right font-semibold">Total</th>
                    <th className="px-5 py-3 text-right font-semibold">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {liquidaciones.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-5 py-10 text-center text-muted">
                        Todavía no hay liquidaciones generadas. Tocá <strong>Calcular mes</strong> para sumar las obras aprobadas.
                      </td>
                    </tr>
                  ) : (
                    liquidaciones.map((l) => (
                      <tr key={l.id} className="hover:bg-surface/60">
                        <td className="px-5 py-3 font-semibold text-navy">{l.nombre}</td>
                        <td className="px-3 py-3 text-muted">{l.periodo}</td>
                        <td className="px-3 py-3 font-mono text-xs text-ink">
                          {l.alias} <CopyButton value={l.alias} />
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums text-muted">
                          {l.cantObras} / {l.cantAvances}
                        </td>
                        <td className="px-3 py-3 text-right font-bold tabular-nums text-navy">{pesos(l.total)}</td>
                        <td className="px-5 py-3 text-right">
                          {l.estado === "pagada" ? (
                            <Badge tone="green">Pagado {l.pagadoEn}</Badge>
                          ) : (
                            <Button size="sm" onClick={() => marcarPagado(l)}>
                              <Wallet size={14} /> Marcar pagado
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      <BloquearRelevadorModal
        key={bloquear?.id ?? "no-rel"}
        r={bloquear}
        onClose={() => setBloquear(null)}
        onConfirm={async (r, motivo) => {
          await cambiarEstadoRelevador(r, "bloqueado", motivo, `Rol relevador de ${r.nombre} bloqueado (su cuenta del portal sigue activa)`);
          setBloquear(null);
        }}
      />
      {toast.node}
    </>
  );
}

function BloquearRelevadorModal({
  r,
  onClose,
  onConfirm,
}: {
  r: RelevadorRow | null;
  onClose: () => void;
  onConfirm: (r: RelevadorRow, motivo: string) => Promise<void>;
}) {
  const [motivo, setMotivo] = useState("");
  return (
    <Modal
      open={!!r}
      onClose={onClose}
      title={`Bloquear rol relevador de ${r?.nombre ?? ""}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button className="!bg-danger hover:!bg-[#b92f2f]" disabled={motivo.trim().length < 4} onClick={() => r && onConfirm(r, motivo.trim())}>
            Bloquear relevador
          </Button>
        </>
      }
    >
      <p className="mb-4 text-sm text-muted">
        No podrá cargar obras ni avances desde la app. Su suscripción o cuenta del portal web siguen funcionando normalmente.
      </p>
      <label className="block">
        <span className={labelClass}>Motivo (obligatorio)</span>
        <textarea rows={3} value={motivo} onChange={(e) => setMotivo(e.target.value)} className={`${inputClass} h-auto py-2.5`} />
      </label>
    </Modal>
  );
}
