"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  UserRound, CreditCard, Heart, BellRing, ClipboardList, Building2, HardHat, LogOut, Check as CheckIcon, Download,
  Lock, Mail, Star, Megaphone, FileText, Clock, CheckCircle2, XCircle, Plus, Info,
} from "lucide-react";
import { OBRAS, PLANES, getObra } from "@/lib/data";
import { useQueryParam } from "@/lib/use-query";
import { createClient } from "@/lib/supabase/client";
import { ObraCard } from "@/components/obra-card";
import { ButtonLink } from "@/components/ui";
import { Check, Field, FileDrop, Input, PasswordInput, Select, Textarea } from "@/components/form/fields";
import { Gestor as AlertasGestor } from "@/app/(portal)/alertas/alertas-manager";
import { SolicitudModal } from "@/app/(portal)/destacados/destacados-explorer";

/**
 * Mi cuenta (documento guía, módulo 14), solo en el portal web.
 * Pestañas: Perfil, Plan y recibos, Favoritos, Alertas y Producción (solo relevadores).
 * Las cuentas de empresa suman "Desarrollador" (portal de desarrolladores, módulo 9).
 * La barra amarilla es solo para el diseño: en producción la cuenta sale de la sesión.
 */
type TipoCuenta = "publico" | "profesional" | "empresa" | "organismo";
type PlanId = "basico" | "plus" | "premium";

type CuentaSession = {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  tipoCuenta: TipoCuenta;
  tipoLabel: string;
  plan: PlanId;
  esRelevador: boolean;
  relevadorEstado: string | null;
  aliasCobro: string;
};

const TIPO_LABEL: Record<TipoCuenta, string> = {
  publico: "Público general",
  profesional: "Profesional",
  empresa: "Empresa desarrolladora",
  organismo: "Organismo",
};

type Tab = "perfil" | "plan" | "favoritos" | "alertas" | "produccion" | "desarrollador";
const TABS: { id: Tab; label: string; icon: typeof UserRound }[] = [
  { id: "perfil", label: "Perfil", icon: UserRound },
  { id: "plan", label: "Plan y recibos", icon: CreditCard },
  { id: "favoritos", label: "Favoritos", icon: Heart },
  { id: "alertas", label: "Alertas", icon: BellRing },
  { id: "produccion", label: "Producción", icon: ClipboardList },
  { id: "desarrollador", label: "Desarrollador", icon: Building2 },
];

export function MiCuenta() {
  const router = useRouter();
  const qTab = useQueryParam("tab") as Tab | null;
  const qObra = useQueryParam("obra");
  const qPlan = useQueryParam("plan");
  const [c, setCuenta] = useState<CuentaSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("perfil");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const [perfRes, relRes, susRes] = await Promise.all([
        supabase
          .from("perfiles")
          .select("id, nombre, email, telefono, tipo_cuenta, es_relevador")
          .eq("id", user.id)
          .single(),
        supabase
          .from("relevadores")
          .select("estado, alias_cobro")
          .eq("perfil_id", user.id)
          .maybeSingle(),
        supabase
          .from("suscripciones")
          .select("plan, estado")
          .eq("perfil_id", user.id)
          .in("estado", ["activa", "cancela"])
          .maybeSingle(),
      ]);

      const p = perfRes.data;
      if (p) {
        const tc = (p.tipo_cuenta ?? "publico") as TipoCuenta;
        setCuenta({
          id: p.id,
          nombre: p.nombre || p.email,
          email: p.email,
          telefono: p.telefono ?? "",
          tipoCuenta: tc,
          tipoLabel: TIPO_LABEL[tc],
          plan: (susRes.data?.plan ?? "basico") as PlanId,
          esRelevador: p.es_relevador,
          relevadorEstado: relRes.data?.estado ?? null,
          aliasCobro: relRes.data?.alias_cobro ?? "",
        });
      }
      setLoading(false);
    };
    load();
  }, []);

  useEffect(() => {
    if (qTab && TABS.some((t) => t.id === qTab)) {
      setTab(qTab); // eslint-disable-line react-hooks/set-state-in-effect
    }
  }, [qTab, qPlan]);

  const flash = (t: string) => {
    setToast(t);
    setTimeout(() => setToast(""), 2600);
  };

  const cerrarSesion = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/ingresar");
    router.refresh();
  };

  if (loading) {
    return (
      <div className="container-page py-16 text-center text-muted">Cargando tu cuenta…</div>
    );
  }

  if (!c) {
    return (
      <div className="container-page flex items-center justify-center py-16">
        <div className="w-full max-w-md rounded-card border border-line bg-white p-8 text-center shadow-card">
          <h1 className="text-2xl font-bold text-navy">Ingresá a tu cuenta</h1>
          <p className="mt-2 text-sm text-muted">Iniciá sesión para ver tu perfil, tu plan, favoritos o tu producción como relevador.</p>
          <div className="mt-6 flex flex-col gap-3">
            <ButtonLink href="/ingresar">Ingresar</ButtonLink>
            <ButtonLink href="/registro" variant="secondary">Crear cuenta gratis</ButtonLink>
          </div>
        </div>
      </div>
    );
  }

  const visibles = TABS.filter((t) =>
    t.id === "produccion" ? c.esRelevador : t.id === "desarrollador" ? c.tipoCuenta === "empresa" : true,
  );
  const actual = visibles.some((t) => t.id === tab) ? tab : "perfil";

  return (
    <div>
      <section className="bg-brand-gradient text-white">
        <div className="container-page flex flex-wrap items-center gap-5 py-8">
          <span className="flex size-16 items-center justify-center rounded-full bg-white font-display text-xl font-bold text-navy">
            {c.nombre.split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}
          </span>
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold md:text-3xl">{c.nombre}</h1>
            <p className="text-white/80">
              {c.tipoLabel}
              {c.esRelevador ? " · Relevador" : ""}
            </p>
          </div>
          <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold">
            Plan {PLANES.find((p) => p.id === c.plan)?.nombre}
          </span>
          <button onClick={cerrarSesion} className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold hover:bg-white/10">
            <LogOut size={16} /> Cerrar sesión
          </button>
        </div>
      </section>

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[15rem_1fr]">
        <nav aria-label="Secciones de Mi cuenta" className="lg:sticky lg:top-24 lg:self-start">
          <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col">
            {visibles.map((t) => (
              <li key={t.id}>
                <button onClick={() => setTab(t.id)} aria-current={actual === t.id ? "page" : undefined}
                  className={`flex w-full items-center gap-2.5 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold ${actual === t.id ? "bg-navy text-white" : "bg-white text-navy hover:bg-blue-50"}`}>
                  <t.icon size={18} /> {t.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0">
          {actual === "perfil" && <Perfil key={c.id} cuenta={c} onUpdated={(patch) => setCuenta({ ...c, ...patch })} flash={flash} />}
          {actual === "plan" && <PlanRecibos key={c.id} plan={c.plan} sugerido={qPlan} flash={flash} />}
          {actual === "favoritos" && <Favoritos />}
          {actual === "alertas" && (c.plan === "basico" ? <ResumenBasico flash={flash} /> : <div className="-mx-4 sm:mx-0 [&_.container-page]:px-0"><AlertasGestor /></div>)}
          {actual === "produccion" && <Produccion cuenta={c} />}
          {actual === "desarrollador" && <Desarrollador obraInicial={qObra} flash={flash} />}
        </div>
      </div>

      {toast && <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-navy px-5 py-3 text-sm font-semibold text-white shadow-float">{toast}</div>}
    </div>
  );
}

function Panel({ title, subtitle, children, action }: { title: string; subtitle?: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="rounded-card border border-line bg-white p-6 shadow-card md:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div><h2 className="text-xl font-bold text-navy">{title}</h2>{subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}</div>
        {action}
      </div>
      {children}
    </section>
  );
}

/* ---------------- Perfil ---------------- */
function Perfil({
  cuenta,
  onUpdated,
  flash,
}: {
  cuenta: CuentaSession;
  onUpdated: (patch: Partial<CuentaSession>) => void;
  flash: (t: string) => void;
}) {
  const [nombre, setNombre] = useState(cuenta.nombre);
  const [telefono, setTelefono] = useState(cuenta.telefono);
  const [aliasCobro, setAliasCobro] = useState(cuenta.aliasCobro);
  const [saving, setSaving] = useState(false);

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("perfiles")
      .update({ nombre: nombre.trim(), telefono: telefono.trim() || null })
      .eq("id", cuenta.id);

    if (cuenta.esRelevador && aliasCobro.trim()) {
      await supabase
        .from("relevadores")
        .update({ alias_cobro: aliasCobro.trim() })
        .eq("perfil_id", cuenta.id);
    }

    setSaving(false);
    if (error) {
      flash(`Error: ${error.message}`);
      return;
    }
    onUpdated({ nombre: nombre.trim(), telefono: telefono.trim(), aliasCobro: aliasCobro.trim() });
    flash("Cambios guardados.");
  };

  return (
    <div className="space-y-6">
      <form onSubmit={guardar}>
        <Panel title="Datos de la cuenta" subtitle={cuenta.tipoCuenta === "publico" ? undefined : "Lo que completes acá se muestra en tu perfil del Directorio."}>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label={cuenta.tipoCuenta === "empresa" ? "Nombre comercial" : "Nombre y apellido"}>
              <Input value={nombre} onChange={(e) => setNombre(e.target.value)} required />
            </Field>
            <Field label="Email"><Input type="email" value={cuenta.email} disabled /></Field>
            <Field label="Teléfono" hint={cuenta.tipoCuenta === "profesional" ? "Es el número del botón de WhatsApp de tu perfil." : undefined}>
              <Input type="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
            </Field>
            {cuenta.esRelevador && (
              <Field label="Alias de cobro (relevador)" hint="Lo ve el equipo para hacerte las transferencias.">
                <Input value={aliasCobro} onChange={(e) => setAliasCobro(e.target.value)} />
              </Field>
            )}
          </div>
          <div className="mt-6 flex justify-end">
            <button disabled={saving} className="h-12 rounded-full bg-green px-8 font-semibold text-white hover:bg-green-600 disabled:opacity-60">
              {saving ? "Guardando…" : "Guardar cambios"}
            </button>
          </div>
        </Panel>
      </form>

      {!cuenta.esRelevador && (
        <div className="flex flex-col items-start gap-4 rounded-card border border-line bg-white p-6 shadow-card sm:flex-row sm:items-center">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue">
            <HardHat size={24} />
          </span>
          <div className="flex-1">
            <p className="font-display text-base font-bold text-navy">¿Querés sumar ingresos relevando obras?</p>
            <p className="text-sm text-muted">Activá el modo relevador en tu misma cuenta, sin cambiar tu plan del portal.</p>
          </div>
          <ButtonLink href="/sumate#relevador" variant="secondary" size="sm">Activar modo relevador</ButtonLink>
        </div>
      )}

      <form onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        const nueva = String(fd.get("nueva") ?? "");
        if (nueva.length < 8) return flash("La contraseña debe tener al menos 8 caracteres.");
        const supabase = createClient();
        const { error } = await supabase.auth.updateUser({ password: nueva });
        if (error) return flash(`Error: ${error.message}`);
        flash("Contraseña actualizada.");
        form.reset();
      }}>
        <Panel title="Cambiar contraseña">
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Contraseña nueva" hint="Mínimo 8 caracteres."><PasswordInput name="nueva" required minLength={8} /></Field>
          </div>
          <div className="mt-6 flex justify-end"><button className="h-12 rounded-full bg-navy px-8 font-semibold text-white hover:bg-navy-700">Actualizar contraseña</button></div>
        </Panel>
      </form>
    </div>
  );
}

/* ---------------- Plan y recibos ---------------- */
const RECIBOS = [["01/12/2026", "Plus", "$79.000"], ["01/11/2026", "Plus", "$79.000"], ["01/10/2026", "Plus", "$79.000"]];

function PlanRecibos({ plan: inicial, sugerido, flash }: { plan: "basico" | "plus" | "premium"; sugerido?: string | null; flash: (t: string) => void }) {
  const [plan, setPlan] = useState(inicial);
  const [proximo, setProximo] = useState<string | null>(null);
  const [baja, setBaja] = useState(false);
  const [confirmBaja, setConfirmBaja] = useState(false);
  const actual = PLANES.find((p) => p.id === plan)!;

  const elegir = (id: string) => {
    if (plan === "basico") { setPlan(id as typeof plan); flash("Te llevamos a Mercado Pago para el primer cobro (simulado)."); return; }
    setProximo(id); flash("El cambio rige desde el próximo cobro, sin prorrateo.");
  };

  return (
    <div className="space-y-6">
      <Panel title="Tu plan">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-surface p-5"><p className="text-sm text-muted">Plan actual</p><p className="mt-1 font-display text-2xl font-bold text-navy">{actual.nombre}</p><p className="text-sm text-muted">{actual.precio} {plan !== "basico" && "por mes"}</p></div>
          <div className="rounded-2xl bg-surface p-5"><p className="text-sm text-muted">Próximo cobro</p><p className="mt-1 font-display text-2xl font-bold text-navy">{plan === "basico" ? "—" : baja ? "Sin cobro" : "01/01/2027"}</p><p className="text-sm text-muted">{plan === "basico" ? "Plan gratuito" : "Mercado Pago"}</p></div>
          <div className="rounded-2xl bg-surface p-5"><p className="text-sm text-muted">Estado de pago</p><p className="mt-1 flex items-center gap-2 font-display text-2xl font-bold text-green"><CheckCircle2 size={22} /> {plan === "basico" ? "Sin pagos" : "Al día"}</p></div>
        </div>
        {proximo && !baja && <p className="mt-4 flex gap-2 rounded-xl bg-blue-50 p-3 text-sm text-blue"><Info size={18} className="mt-0.5 shrink-0" /> Desde el 01/01/2027 pasás al plan {PLANES.find((p) => p.id === proximo)?.nombre}. <button onClick={() => setProximo(null)} className="font-semibold underline">Cancelar cambio</button></p>}
        {baja && <p className="mt-4 flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-[#8a6400]"><Info size={18} className="mt-0.5 shrink-0" /> Diste de baja tu plan. Lo conservás hasta el 31/12/2026 y después pasás a Básico. <button onClick={() => setBaja(false)} className="font-semibold underline">Volver a activarlo</button></p>}
      </Panel>

      <Panel title={plan === "basico" ? "Contratar un plan" : "Cambiar de plan"} subtitle="Sin permanencia. Los cambios rigen desde el siguiente cobro, sin prorrateo.">
        <div className="grid gap-4 md:grid-cols-3">
          {PLANES.map((p) => {
            const es = p.id === plan;
            const marcado = !es && plan === "basico" && sugerido === p.id;
            return (
              <div key={p.id} className={`flex flex-col rounded-2xl border-2 p-5 ${es ? "border-green bg-green-50/50" : marcado ? "border-blue ring-4 ring-blue/10" : "border-line"}`}>
                {marcado && <span className="mb-2 w-fit rounded-full bg-blue px-2.5 py-0.5 text-xs font-bold text-white">Elegiste este plan</span>}
                <p className="font-display text-lg font-bold text-navy">{p.nombre}</p>
                <p className="text-2xl font-extrabold text-navy">{p.precio}<span className="text-sm font-medium text-muted"> {p.id !== "basico" && "/ mes"}</span></p>
                <ul className="mt-3 flex-1 space-y-1.5 text-sm text-ink">{p.items.slice(0, 3).map((i) => <li key={i} className="flex gap-2"><CheckIcon size={16} className="mt-0.5 shrink-0 text-green" />{i}</li>)}</ul>
                {es ? <span className="mt-4 flex h-11 items-center justify-center rounded-full bg-green/10 text-sm font-semibold text-green">Tu plan actual</span>
                  : p.id === "basico" ? null
                  : <button onClick={() => elegir(p.id)} className="mt-4 h-11 rounded-full bg-navy text-sm font-semibold text-white hover:bg-navy-700">{plan === "basico" ? "Contratar" : `Cambiar a ${p.nombre}`}</button>}
              </div>
            );
          })}
        </div>
        {plan !== "basico" && !baja && (
          <div className="mt-6 border-t border-line pt-5">
            {confirmBaja ? (
              <div className="flex flex-wrap items-center gap-3 rounded-xl bg-surface p-4 text-sm">
                <span className="flex-1 text-ink">¿Seguro? Conservás tu plan hasta el 31/12/2026. Tus datos se guardan si volvés a contratar.</span>
                <button onClick={() => setConfirmBaja(false)} className="rounded-full px-4 py-2 font-semibold text-navy hover:bg-white">No, volver</button>
                <button onClick={() => { setBaja(true); setConfirmBaja(false); flash("Baja registrada."); }} className="rounded-full bg-danger px-4 py-2 font-semibold text-white">Sí, dar de baja</button>
              </div>
            ) : <button onClick={() => setConfirmBaja(true)} className="text-sm font-semibold text-danger hover:underline">Dar de baja mi plan</button>}
          </div>
        )}
      </Panel>

      <Panel title="Recibos" subtitle="Recibos digitales de cada cobro mensual.">
        {plan === "basico" ? <p className="text-sm text-muted">Todavía no tenés recibos.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[28rem] text-left text-sm">
              <thead><tr className="border-b border-line text-muted"><th className="py-2 font-semibold">Fecha</th><th className="font-semibold">Plan</th><th className="font-semibold">Importe</th><th className="font-semibold">Estado</th><th /></tr></thead>
              <tbody>
                {RECIBOS.map(([f, p, i]) => (
                  <tr key={f} className="border-b border-line last:border-0">
                    <td className="py-3 text-ink">{f}</td><td>{plan === "premium" ? "Premium" : p}</td><td className="font-semibold text-navy">{plan === "premium" ? "$119.000" : i}</td>
                    <td><span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-600">Pagado</span></td>
                    <td className="text-right"><button onClick={() => flash("Descargando recibo (simulado).")} className="inline-flex items-center gap-1 font-semibold text-blue hover:underline"><Download size={14} /> PDF</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}

/* ---------------- Favoritos ---------------- */
function Favoritos() {
  const [ids, setIds] = useState(["1048", "1046", "1041"]);
  const obras = ids.map(getObra).filter((o) => !!o);
  return (
    <Panel title="Favoritos" subtitle="Obras que guardaste con el corazón.">
      {obras.length ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {obras.map((o) => (
            <div key={o.id} className="relative">
              <ObraCard obra={o} />
              <button onClick={() => setIds(ids.filter((x) => x !== o.id))} className="mt-2 w-full rounded-full py-2 text-sm font-semibold text-danger hover:bg-surface">Quitar de favoritos</button>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-10 text-center">
          <Heart className="mx-auto text-line" size={40} />
          <p className="mt-3 font-semibold text-navy">No tenés obras guardadas</p>
          <ButtonLink href="/obras" size="sm" className="mt-4">Explorar obras</ButtonLink>
        </div>
      )}
    </Panel>
  );
}

/* ---------------- Alertas (Básico) ---------------- */
function ResumenBasico({ flash }: { flash: (t: string) => void }) {
  const [on, setOn] = useState(true);
  return (
    <div className="space-y-6">
      <Panel title="Resumen mensual por email" subtitle="Con tu plan Básico recibís un resumen con las obras nuevas publicadas, el día del corte mensual.">
        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-surface p-5">
          <span className="flex items-center gap-3"><Mail className="text-green" /><span><span className="block font-semibold text-navy">Recibir el resumen mensual</span><span className="text-sm text-muted">Se envía a tu email registrado.</span></span></span>
          <button role="switch" aria-checked={on} onClick={() => { setOn(!on); flash(on ? "Resumen desactivado." : "Resumen activado."); }}
            className={`relative h-7 w-12 shrink-0 rounded-full transition ${on ? "bg-green" : "bg-line"}`}><span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${on ? "left-6" : "left-1"}`} /></button>
        </label>
      </Panel>
      <div className="flex flex-col items-start gap-4 rounded-card bg-navy p-6 text-white md:flex-row md:items-center md:p-8">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10"><Lock className="text-green" /></span>
        <div className="flex-1"><p className="font-display text-lg font-bold">Alertas por zona: Disponible en los planes Plus y Premium</p><p className="text-sm text-white/75">Elegí departamento, tipo de obra y etapa, y recibí un aviso por email cuando se aprueban obras que coinciden.</p></div>
        <ButtonLink href="/planes" variant="light">Ver planes</ButtonLink>
      </div>
    </div>
  );
}

/* ---------------- Producción (relevador) ---------------- */
const RELEVAMIENTOS = [
  { cod: "OB-214", dir: "Viamonte 4520, Chacras de Coria", tipo: "Obra", estado: "Aprobada", monto: 6000 },
  { cod: "OB-214 · Av. 2", dir: "Viamonte 4520 · Estructura", tipo: "Avance", estado: "Aprobada", monto: 2500 },
  { cod: "OB-221", dir: "Ozamis 950, Maipú", tipo: "Obra", estado: "Aprobada", monto: 6000 },
  { cod: "OB-226", dir: "Belgrano 1150, Capital", tipo: "Obra", estado: "Pendiente", monto: 6000 },
  { cod: "OB-229", dir: "San Juan 870, Capital", tipo: "Obra", estado: "Rechazada", monto: 6000, motivo: "La foto no muestra la obra; está tomada desde muy lejos." },
  { cod: "OB-230", dir: "Paso de los Andes 2200, Las Heras", tipo: "Obra", estado: "Duplicada", monto: 6000 },
];
const ESTADO: Record<string, string> = { Aprobada: "bg-green-50 text-green-600", Pendiente: "bg-amber-50 text-[#8a6400]", Rechazada: "bg-red-50 text-danger", Duplicada: "bg-surface text-muted" };
const $ = (n: number) => `$${n.toLocaleString("es-AR")}`;

function Produccion({ cuenta }: { cuenta: CuentaSession }) {
  const [items, setItems] = useState<{ cod: string; dir: string; tipo: string; estado: string; monto: number; motivo?: string | null }[]>([]);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("obras")
        .select("codigo, direccion, estado, monto_relevador, motivo_texto, tipos_obra(nombre)")
        .eq("relevador_id", cuenta.id)
        .order("creado_en", { ascending: false });
      if (data) {
        setItems(
          data.map((o) => {
            const tipoObj = Array.isArray(o.tipos_obra) ? o.tipos_obra[0] : o.tipos_obra;
            const est = o.estado === "aprobada" ? "Aprobada" : o.estado === "pendiente" ? "Pendiente" : o.estado === "rechazada" ? "Rechazada" : "Duplicada";
            return {
              cod: o.codigo ?? "Pendiente",
              dir: o.direccion,
              tipo: tipoObj?.nombre ?? "Obra",
              estado: est,
              monto: o.monto_relevador ?? 0,
              motivo: o.motivo_texto,
            };
          }),
        );
      }
    };
    load();
  }, [cuenta.id]);

  const aprobado = items.filter((r) => r.estado === "Aprobada").reduce((s, r) => s + r.monto, 0);
  const pendientesCount = items.filter((r) => r.estado === "Pendiente").length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {[
          ["Estado de relevador", cuenta.relevadorEstado?.toUpperCase() ?? "PENDIENTE", "Habilitación para cargar"],
          ["Total aprobado", $(aprobado), "Acumulado en obras aprobadas"],
          ["En revisión", String(pendientesCount), "Obras pendientes de moderación"],
        ].map(([t, v, d]) => (
          <div key={t} className="rounded-card border border-line bg-white p-5 shadow-card"><p className="text-sm text-muted">{t}</p><p className="mt-1 font-display text-2xl font-bold text-navy">{v}</p><p className="text-xs text-muted">{d}</p></div>
        ))}
      </div>
      <p className="flex items-center gap-2 rounded-xl bg-blue-50 p-3 text-sm text-blue"><Clock size={16} /> Alias de cobro configurado: <strong>{cuenta.aliasCobro || "Sin cargar"}</strong>. La liquidación es con corte mensual.</p>
      <Panel title="Mis relevamientos" subtitle="Obras cargadas con tu cuenta.">
        {items.length === 0 ? (
          <p className="text-sm text-muted">Todavía no cargaste obras como relevador.</p>
        ) : (
          <ul className="divide-y divide-line">
            {items.map((r, idx) => (
              <li key={`${r.cod}-${idx}`} className="flex flex-wrap items-center gap-3 py-3.5">
                <span className="w-28 shrink-0 font-mono text-sm font-semibold text-navy">{r.cod}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-ink">{r.dir}</p>
                  {r.motivo && <p className="mt-0.5 text-xs text-danger">Motivo: {r.motivo}</p>}
                </div>
                <span className="text-xs text-muted">{r.tipo}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${ESTADO[r.estado]}`}>{r.estado}</span>
                <span className="w-24 text-right text-sm font-semibold tabular-nums text-navy">{r.estado === "Aprobada" ? $(r.monto) : r.estado === "Pendiente" ? "a confirmar" : "—"}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

/* ---------------- Desarrollador (empresa Premium) ---------------- */
type Reclamo = { id: string; obra: string; estado: "En revisión" | "Aprobado" | "Rechazado" };
const ESTADO_RECLAMO = { "En revisión": { cls: "bg-amber-50 text-[#8a6400]", icon: Clock }, Aprobado: { cls: "bg-green-50 text-green-600", icon: CheckCircle2 }, Rechazado: { cls: "bg-red-50 text-danger", icon: XCircle } };

function Desarrollador({ obraInicial, flash }: { obraInicial: string | null; flash: (t: string) => void }) {
  const [reclamos, setReclamos] = useState<Reclamo[]>([
    { id: "r1", obra: "1048", estado: "Aprobado" },
    { id: "r2", obra: "1047", estado: "Aprobado" },
    { id: "r3", obra: "1043", estado: "En revisión" },
  ]);
  const [form, setForm] = useState(false);
  const [solicitud, setSolicitud] = useState(false);
  const [editando, setEditando] = useState<string | null>("1048");
  useEffect(() => { if (obraInicial && getObra(obraInicial)) setForm(true); }, [obraInicial]); // eslint-disable-line react-hooks/set-state-in-effect

  const aprobados = reclamos.filter((r) => r.estado === "Aprobado");
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <button onClick={() => setForm(true)} className="flex items-center gap-3 rounded-card border border-line bg-white p-5 text-left shadow-card hover:border-green">
          <span className="flex size-11 items-center justify-center rounded-xl bg-green-50 text-green"><Plus /></span>
          <span><span className="block font-semibold text-navy">Reclamar una obra</span><span className="text-sm text-muted">Texto y un adjunto</span></span>
        </button>
        <button onClick={() => setSolicitud(true)} className="flex items-center gap-3 rounded-card border border-line bg-white p-5 text-left shadow-card hover:border-green">
          <span className="flex size-11 items-center justify-center rounded-xl bg-amber-50 text-[#8a6400]"><Star /></span>
          <span><span className="block font-semibold text-navy">Solicitar destacado</span><span className="text-sm text-muted">1 activo con Premium</span></span>
        </button>
        <Link href="/meta-ads" className="flex items-center gap-3 rounded-card border border-line bg-white p-5 shadow-card hover:border-green">
          <span className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue"><Megaphone /></span>
          <span><span className="block font-semibold text-navy">Campaña en Meta Ads</span><span className="text-sm text-muted">Cotización aparte</span></span>
        </Link>
      </div>

      {form && <ReclamoForm obraInicial={obraInicial} onCancel={() => setForm(false)} onSend={(obra) => { setReclamos([{ id: `r${Date.now()}`, obra, estado: "En revisión" }, ...reclamos]); setForm(false); flash("Reclamo enviado. Te avisamos cuando se resuelva."); }} />}

      <Panel title="Mis reclamos de obra" subtitle="El equipo revisa cada reclamo y te avisa por email cuando cambia el estado.">
        <ul className="divide-y divide-line">
          {reclamos.map((r) => {
            const o = getObra(r.obra); const E = ESTADO_RECLAMO[r.estado];
            return (
              <li key={r.id} className="flex flex-wrap items-center gap-3 py-3.5">
                <FileText size={18} className="text-muted" />
                <span className="min-w-0 flex-1 text-sm"><span className="font-semibold text-navy">{o?.direccion}</span> <span className="text-muted">· {o?.localidad}</span></span>
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${E.cls}`}><E.icon size={12} /> {r.estado}</span>
                {r.estado === "Aprobado" && <button onClick={() => setEditando(r.obra)} className="text-sm font-semibold text-blue hover:underline">Información comercial</button>}
              </li>
            );
          })}
        </ul>
      </Panel>

      {editando && aprobados.some((r) => r.obra === editando) && <InfoComercial key={editando} obraId={editando} flash={flash} />}
      {solicitud && <SolicitudModal onClose={() => setSolicitud(false)} />}
    </div>
  );
}

function ReclamoForm({ obraInicial, onCancel, onSend }: { obraInicial: string | null; onCancel: () => void; onSend: (obra: string) => void }) {
  const [obra, setObra] = useState(obraInicial && getObra(obraInicial) ? obraInicial : "");
  const [texto, setTexto] = useState("");
  const [file, setFile] = useState<string>();
  const [err, setErr] = useState<Record<string, string>>({});
  const enviar = (e: React.FormEvent) => {
    e.preventDefault();
    const n: Record<string, string> = {};
    if (!obra) n.obra = "Elegí la obra.";
    if (texto.trim().length < 10) n.texto = "Contanos brevemente por qué la obra es de tu empresa.";
    if (!file) n.file = "Adjuntá una foto, documento o PDF.";
    setErr(n);
    if (!Object.keys(n).length) onSend(obra);
  };
  return (
    <form onSubmit={enviar} noValidate>
      <Panel title="Reclamar una obra" subtitle="Una vez aprobado el reclamo, la información comercial que cargues se publica en la ficha.">
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Obra" error={err.obra}>
            <Select value={obra} onChange={(e) => setObra(e.target.value)} invalid={!!err.obra}>
              <option value="">Elegí la obra</option>
              {OBRAS.map((o) => <option key={o.id} value={o.id}>{o.direccion} · {o.localidad}</option>)}
            </Select>
          </Field>
          <FileDrop label="Adjunto" hint="Foto del cartel, documento o PDF que acredite la obra." file={file} onChange={setFile} error={err.file} />
          <Field label="¿Por qué es de tu empresa?" error={err.texto} className="md:col-span-2">
            <Textarea rows={3} value={texto} onChange={(e) => setTexto(e.target.value)} invalid={!!err.texto} placeholder="Ej.: Somos la desarrolladora; el cartel de obra muestra nuestro nombre y el del director técnico." />
          </Field>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onCancel} className="h-12 rounded-full px-6 font-semibold text-navy hover:bg-surface">Cancelar</button>
          <button className="h-12 rounded-full bg-green px-8 font-semibold text-white hover:bg-green-600">Enviar reclamo</button>
        </div>
      </Panel>
    </form>
  );
}

function InfoComercial({ obraId, flash }: { obraId: string; flash: (t: string) => void }) {
  const o = getObra(obraId)!;
  const [renders, setRenders] = useState<string>();
  const [publicar, setPublicar] = useState(true);
  return (
    <form onSubmit={(e) => { e.preventDefault(); flash("Información comercial guardada y publicada en la ficha."); }}>
      <Panel title="Información comercial" subtitle={`${o.direccion} · se publica en la ficha de la obra.`} action={<Link href={`/obras/${o.id}`} className="text-sm font-semibold text-blue hover:underline">Ver ficha</Link>}>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Nombre del desarrollo"><Input defaultValue={obraId === "1048" ? "Terrazas de Chacras" : "Torre San Martín"} /></Field>
          <Field label="Empresa"><Input defaultValue="Andes Desarrollos" /></Field>
          <Field label="Departamento"><Input defaultValue={o.departamento} /></Field>
          <Field label="Tipo"><Input defaultValue={o.tipo} /></Field>
          <Field label="Unidades disponibles"><Input defaultValue="24 unidades · 1 a 3 dormitorios" /></Field>
          <Field label="Precio desde (USD, opcional)"><Input inputMode="numeric" defaultValue="92000" /></Field>
          <Field label="Fecha estimada de entrega"><Input type="month" defaultValue="2027-12" /></Field>
          <Field label="Contacto comercial"><Input defaultValue="ventas@andesdesarrollos.com.ar · 261 555 0000" /></Field>
          <Field label="Descripción" hint="Superficies, amenities, financiación." className="md:col-span-2"><Textarea rows={4} defaultValue="Tres bloques con terrazas propias, pileta y cocheras. Financiación en cuotas en pesos." /></Field>
          <FileDrop label="Renders" hint="Imágenes JPG o PNG." file={renders} onChange={setRenders} />
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
          <Check checked={publicar} onChange={setPublicar}>Mostrar esta información en la ficha</Check>
          <button className="h-12 rounded-full bg-green px-8 font-semibold text-white hover:bg-green-600">Guardar</button>
        </div>
      </Panel>
    </form>
  );
}
