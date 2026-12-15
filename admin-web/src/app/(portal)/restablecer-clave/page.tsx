"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, KeyRound } from "lucide-react";
import { Field, PasswordInput } from "@/components/form/fields";
import { createClient } from "@/lib/supabase/client";

export default function RestablecerClavePage() {
  const router = useRouter();
  const [pass, setPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [esAdmin, setEsAdmin] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    setEsAdmin(q.get("origen") === "admin");
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (pass.length < 8) return setErr("La contraseña debe tener al menos 8 caracteres.");
    if (pass !== confirm) return setErr("Las contraseñas no coinciden.");

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password: pass });
    setLoading(false);

    if (error) {
      setErr(error.message || "El enlace venció o no tenés una sesión activa. Volvé a pedir el cambio.");
      return;
    }

    setDone(true);
    setTimeout(() => {
      router.push(esAdmin ? "/acc-adm" : "/mi-cuenta");
      router.refresh();
    }, 1500);
  };

  return (
    <div className="container-page flex flex-1 items-center justify-center py-14">
      <div className="w-full max-w-md rounded-[1.5rem] border border-line bg-white p-6 shadow-card md:p-8">
        {done ? (
          <div className="py-4 text-center">
            <CheckCircle2 size={48} className="mx-auto text-green" />
            <h1 className="mt-4 text-2xl font-bold text-navy">¡Contraseña actualizada!</h1>
            <p className="mt-2 text-sm text-muted">Ya podés ingresar con tu nueva contraseña.</p>
            <Link href={esAdmin ? "/acc-adm/ingresar" : "/ingresar"} className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-green px-6 font-semibold text-white hover:bg-green-600">
              Ir a ingresar
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-blue-50 text-blue">
              <KeyRound size={24} />
            </div>
            <h1 className="text-2xl font-bold text-navy">Crear nueva contraseña</h1>
            <p className="mt-1 text-sm text-muted">Elegí una contraseña nueva para tu cuenta de ObraMap.</p>
            <form onSubmit={submit} className="mt-6 space-y-4">
              {err && <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">{err}</p>}
              <Field label="Nueva contraseña" hint="Mínimo 8 caracteres.">
                <PasswordInput value={pass} onChange={(e) => setPass(e.target.value)} autoComplete="new-password" placeholder="Nueva contraseña" />
              </Field>
              <Field label="Repetir contraseña">
                <PasswordInput value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" placeholder="Repetí la contraseña" />
              </Field>
              <button disabled={loading} className="h-12 w-full rounded-full bg-green font-semibold text-white transition hover:bg-green-600 disabled:opacity-60">
                {loading ? "Guardando…" : "Guardar contraseña"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
