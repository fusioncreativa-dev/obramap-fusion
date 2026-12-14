"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, HardHat, Smartphone } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Depto = { id: number; nombre: string };

export function SumarmeRelevadorCard() {
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [estadoRel, setEstadoRel] = useState<string | null>(null);
  const [deptos, setDeptos] = useState<Depto[]>([]);
  const [alias, setAlias] = useState("");
  const [deptoId, setDeptoId] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const [userRes, dRes] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from("departamentos").select("id, nombre").order("nombre"),
      ]);
      if (dRes.data) {
        setDeptos(dRes.data);
        if (dRes.data[0]) setDeptoId(String(dRes.data[0].id));
      }
      const user = userRes.data.user;
      if (user) {
        setLoggedIn(true);
        const { data: rel } = await supabase
          .from("relevadores")
          .select("estado, alias_cobro")
          .eq("perfil_id", user.id)
          .maybeSingle();
        if (rel) {
          setEstadoRel(rel.estado);
          setAlias(rel.alias_cobro);
        }
      }
      setLoading(false);
    };
    load();
  }, []);

  const activar = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setMsg("");
    if (alias.trim().length < 4) {
      setErr("Ingresá tu alias o CBU para recibir los pagos.");
      return;
    }
    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase.rpc("sumarme_como_relevador", {
      p_alias_cobro: alias.trim(),
      p_departamento_id: deptoId ? Number(deptoId) : undefined,
    });
    setSaving(false);
    if (error) {
      setErr(error.message);
      return;
    }
    setEstadoRel("pendiente");
    setMsg("¡Solicitud enviada! Tu rol de relevador quedó pendiente de habilitación por el equipo.");
  };

  return (
    <div id="relevador" className="scroll-mt-24 rounded-3xl bg-navy p-8 text-white md:p-10">
      <div className="flex flex-col items-start gap-6 md:flex-row md:items-center">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/10">
          <Smartphone size={28} className="text-green" />
        </span>
        <div className="flex-1">
          <h2 className="text-2xl font-bold">¿Querés relevar obras?</h2>
          <p className="mt-1.5 text-white/75">
            Los relevadores registran obras y avances en la calle y cobran por cada carga aprobada. Es independiente de tu plan en el portal.
          </p>
        </div>
      </div>

      {!loading && !loggedIn && (
        <div className="mt-6 flex flex-wrap gap-3 border-t border-white/15 pt-6">
          <Link href="/ingresar" className="inline-flex h-11 items-center rounded-full bg-white px-6 text-sm font-semibold text-navy hover:bg-blue-50">
            Ingresar con mi cuenta
          </Link>
          <Link href="/registro" className="inline-flex h-11 items-center rounded-full border border-white/30 px-6 text-sm font-semibold text-white hover:bg-white/10">
            Crear cuenta gratis
          </Link>
        </div>
      )}

      {!loading && loggedIn && estadoRel && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white/10 p-4">
          <div className="flex items-center gap-3">
            {estadoRel === "habilitado" ? (
              <CheckCircle2 size={22} className="text-green" />
            ) : (
              <Clock3 size={22} className="text-amber" />
            )}
            <div className="text-sm">
              <p className="font-semibold">
                Modo relevador:{" "}
                <span className="uppercase">{estadoRel}</span>
              </p>
              <p className="text-white/75">Alias de cobro: {alias}</p>
            </div>
          </div>
          <Link href="/mi-cuenta?tab=produccion" className="inline-flex h-10 items-center rounded-full bg-green px-5 text-sm font-semibold text-white hover:bg-green-600">
            Ver mi producción
          </Link>
        </div>
      )}

      {!loading && loggedIn && !estadoRel && (
        <form onSubmit={activar} className="mt-6 grid gap-3 border-t border-white/15 pt-6 md:grid-cols-[1fr_14rem_auto] md:items-end">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-white/80">Alias o CBU para transferencias *</span>
            <input
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              placeholder="Ej: mi.alias.mp"
              className="h-11 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 text-sm text-white placeholder:text-white/50 outline-none focus:border-green"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-white/80">Departamento</span>
            <select
              value={deptoId}
              onChange={(e) => setDeptoId(e.target.value)}
              className="h-11 w-full rounded-xl border border-white/20 bg-navy px-3.5 text-sm text-white outline-none focus:border-green"
            >
              {deptos.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nombre}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-green px-6 text-sm font-semibold text-white hover:bg-green-600 disabled:opacity-60"
          >
            <HardHat size={16} />
            {saving ? "Activando…" : "Activar modo relevador"}
          </button>
          {err && <p className="text-xs font-semibold text-[#ffb4b4] md:col-span-3">{err}</p>}
          {msg && <p className="text-xs font-semibold text-green md:col-span-3">{msg}</p>}
        </form>
      )}
    </div>
  );
}
