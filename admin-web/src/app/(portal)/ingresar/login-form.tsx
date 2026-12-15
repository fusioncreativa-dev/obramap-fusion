"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, KeyRound, MailCheck } from "lucide-react";
import { Divider, Field, GoogleButton, Input, PasswordInput, isEmail } from "@/components/form/fields";
import { createClient } from "@/lib/supabase/client";
import { isTwoFactorBypassEmail } from "@/lib/two-factor";

/** Inicio de sesión con email y contraseña o Google, y recuperación de contraseña. */
export function LoginForm() {
  const router = useRouter();
  const [view, setView] = useState<"login" | "2fa" | "recuperar" | "enviado">("login");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [twoFaCode, setTwoFaCode] = useState("");
  const [twoFaInfo, setTwoFaInfo] = useState("");
  const [err, setErr] = useState<{ email?: string; pass?: string; code?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("error") === "auth") {
      setErr({ form: "No pudimos completar el ingreso con Google. Intentá nuevamente." });
    }
    if (q.get("2fa") === "1") {
      setView("2fa");
      const supabase = createClient();
      supabase.auth.getUser().then(({ data }) => {
        if (data.user?.email) setEmail(data.user.email);
      });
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
    if (error) {
      setLoading(false);
      setErr({ form: "El email o la contraseña no son correctos." });
      return;
    }

    if (isTwoFactorBypassEmail(email)) {
      setLoading(false);
      router.push("/mi-cuenta");
      router.refresh();
      return;
    }

    const sendRes = await fetch("/api/auth/2fa/send", { method: "POST" });
    const sendJson = await sendRes.json().catch(() => ({}));
    setLoading(false);
    if (!sendRes.ok) {
      await supabase.auth.signOut();
      setErr({ form: sendJson.error ?? "No se pudo enviar el código de verificación." });
      return;
    }

    setTwoFaCode("");
    setTwoFaInfo("Te enviamos un código de 6 dígitos a tu email.");
    setView("2fa");
  };

  const verify2fa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (twoFaCode.replace(/\D/g, "").length !== 6) {
      return setErr({ code: "Ingresá el código de 6 dígitos." });
    }
    setErr({});
    setTwoFaInfo("");
    setLoading(true);
    const res = await fetch("/api/auth/2fa/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: twoFaCode }),
    });
    const json = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setErr({ form: json.error ?? "El código ingresado es incorrecto." });
      return;
    }
    router.push("/mi-cuenta");
    router.refresh();
  };

  const resend2fa = async () => {
    setErr({});
    setTwoFaInfo("");
    setLoading(true);
    const res = await fetch("/api/auth/2fa/send", { method: "POST" });
    const json = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setErr({ form: json.error ?? "No se pudo reenviar el código." });
      return;
    }
    setTwoFaInfo("Enviamos un nuevo código a tu email.");
  };

  const cancel2fa = async () => {
    setErr({});
    setTwoFaInfo("");
    setTwoFaCode("");
    setView("login");
    await fetch("/api/auth/2fa/clear", { method: "POST" }).catch(() => {});
    const supabase = createClient();
    await supabase.auth.signOut();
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

      {view === "2fa" && (
        <>
          <button type="button" onClick={cancel2fa} className="mb-4 flex items-center gap-1 text-sm font-semibold text-navy hover:underline">
            <ArrowLeft size={16} /> Volver
          </button>
          <span className="mb-3 inline-flex size-11 items-center justify-center rounded-xl bg-green/10 text-green">
            <KeyRound size={22} />
          </span>
          <h1 className="text-2xl font-bold text-navy">Verificación en 2 pasos</h1>
          <p className="mt-1 text-sm text-muted">
            Ingresá el código de 6 dígitos que enviamos a <strong className="text-navy">{email || "tu correo"}</strong>.
          </p>
          <form onSubmit={verify2fa} noValidate className="mt-6 space-y-4">
            {err.form && <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">{err.form}</p>}
            {twoFaInfo && <p className="rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-700">{twoFaInfo}</p>}
            <Field label="Código de 6 dígitos" error={err.code}>
              <Input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={twoFaCode}
                onChange={(e) => setTwoFaCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                invalid={!!err.code}
                placeholder="000000"
                className="text-center font-mono text-2xl tracking-[0.4em]"
              />
            </Field>
            <button disabled={loading} className="h-12 w-full rounded-full bg-green font-semibold text-white transition hover:bg-green-600 disabled:opacity-60">
              {loading ? "Verificando…" : "Verificar e ingresar"}
            </button>
            <div className="text-center">
              <button type="button" onClick={resend2fa} disabled={loading} className="text-sm font-semibold text-blue hover:underline">
                Reenviar código
              </button>
            </div>
          </form>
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
