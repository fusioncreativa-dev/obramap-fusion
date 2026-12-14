"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, MailCheck } from "lucide-react";
import { Divider, Field, GoogleButton, Input, PasswordInput, isEmail } from "@/components/form/fields";
import { createClient } from "@/lib/supabase/client";

/** Inicio de sesión con email y contraseña o Google, y recuperación de contraseña. */
export function LoginForm() {
  const router = useRouter();
  const [view, setView] = useState<"login" | "recuperar" | "enviado">("login");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState<{ email?: string; pass?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("error") === "auth") {
      setErr({ form: "No pudimos completar el ingreso con Google. Intentá nuevamente." });
    }
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const n: typeof err = {};
    if (!isEmail(email)) n.email = "Ingresá un email válido.";
    if (!pass) n.pass = "Ingresá tu contraseña.";
    setErr(n);
    if (Object.keys(n).length) return;

    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pass });
    setLoading(false);
    if (error) {
      setErr({ form: "El email o la contraseña no son correctos." });
      return;
    }
    router.push("/mi-cuenta");
    router.refresh();
  };

  const loginGoogle = async () => {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=/mi-cuenta` },
    });
    if (error) {
      setLoading(false);
      setErr({ form: "No pudimos iniciar sesión con Google." });
    }
  };

  const recover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) return setErr({ email: "Ingresá un email válido." });
    setErr({});
    setLoading(true);
    const res = await fetch("/api/auth/recuperar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim() }),
    });
    const json = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setErr({ form: json.error ?? "No se pudo enviar el email de recuperación." });
      return;
    }
    setView("enviado");
  };

  return (
    <div className="w-full max-w-md rounded-[1.5rem] border border-line bg-white p-6 shadow-card md:p-8">
      {view === "login" && (
        <>
          <h1 className="text-2xl font-bold text-navy md:text-3xl">Ingresar</h1>
          <p className="mt-1 text-muted">¡Hola de nuevo! Ingresá con tu cuenta de ObraMap.</p>
          <div className="mt-6"><GoogleButton onClick={loginGoogle} /></div>
          <Divider>o con tu email</Divider>
          <form onSubmit={submit} noValidate className="space-y-4">
            {err.form && <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">{err.form}</p>}
            <Field label="Email" error={err.email}>
              <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} invalid={!!err.email} placeholder="nombre@correo.com" />
            </Field>
            <Field label="Contraseña" error={err.pass}>
              <PasswordInput autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} invalid={!!err.pass} placeholder="Tu contraseña" />
            </Field>
            <div className="flex justify-end">
              <button type="button" onClick={() => { setErr({}); setView("recuperar"); }} className="text-sm font-semibold text-blue hover:underline">¿Olvidaste tu contraseña?</button>
            </div>
            <button disabled={loading} className="h-12 w-full rounded-full bg-green font-semibold text-white transition hover:bg-green-600 disabled:opacity-60">
              {loading ? "Ingresando…" : "Ingresar"}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-muted">¿No tenés cuenta? <Link href="/registro" className="font-semibold text-green hover:underline">Creá una gratis</Link></p>
        </>
      )}

      {view === "recuperar" && (
        <>
          <button onClick={() => setView("login")} className="mb-4 flex items-center gap-1 text-sm font-semibold text-navy hover:underline"><ArrowLeft size={16} /> Volver</button>
          <h1 className="text-2xl font-bold text-navy">Recuperar contraseña</h1>
          <p className="mt-1 text-muted">Te mandamos un enlace para crear una nueva.</p>
          <form onSubmit={recover} noValidate className="mt-6 space-y-4">
            {err.form && <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">{err.form}</p>}
            <Field label="Email de tu cuenta" error={err.email}>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} invalid={!!err.email} placeholder="nombre@correo.com" />
            </Field>
            <button disabled={loading} className="h-12 w-full rounded-full bg-green font-semibold text-white hover:bg-green-600 disabled:opacity-60">{loading ? "Enviando…" : "Enviar enlace"}</button>
          </form>
        </>
      )}

      {view === "enviado" && (
        <div className="py-4 text-center">
          <MailCheck size={48} className="mx-auto text-green" />
          <h1 className="mt-4 text-2xl font-bold text-navy">Revisá tu email</h1>
          <p className="mt-2 text-muted">Si <strong className="text-navy">{email}</strong> tiene una cuenta, te llega un enlace para crear una nueva contraseña.</p>
          <button onClick={() => setView("login")} className="mt-6 h-12 w-full rounded-full border-2 border-navy font-semibold text-navy hover:bg-blue-50">Volver a ingresar</button>
        </div>
      )}
    </div>
  );
}
