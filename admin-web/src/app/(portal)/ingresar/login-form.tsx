"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, MailCheck } from "lucide-react";
import { Divider, Field, GoogleButton, Input, PasswordInput, isEmail } from "@/components/form/fields";

/** Inicio de sesión con email y contraseña o Google, y recuperación de contraseña (documento guía). */
export function LoginForm() {
  const [view, setView] = useState<"login" | "recuperar" | "enviado" | "ok">("login");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState<{ email?: string; pass?: string; form?: string }>({});
  const [loading, setLoading] = useState(false);

  const fake = (next: typeof view) => { setLoading(true); setTimeout(() => { setLoading(false); setView(next); }, 700); };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n: typeof err = {};
    if (!isEmail(email)) n.email = "Ingresá un email válido.";
    if (!pass) n.pass = "Ingresá tu contraseña.";
    else if (pass.length < 8) n.form = "El email o la contraseña no son correctos.";
    setErr(n);
    if (!Object.keys(n).length) fake("ok");
  };
  const recover = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) return setErr({ email: "Ingresá un email válido." });
    setErr({}); fake("enviado");
  };

  return (
    <div className="w-full max-w-md rounded-[1.5rem] border border-line bg-white p-6 shadow-card md:p-8">
      {view === "login" && (
        <>
          <h1 className="text-2xl font-bold text-navy md:text-3xl">Ingresar</h1>
          <p className="mt-1 text-muted">¡Hola de nuevo! Ingresá con tu cuenta de ObraMap.</p>
          <div className="mt-6"><GoogleButton onClick={() => fake("ok")} /></div>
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

      {view === "ok" && (
        <div className="py-4 text-center">
          <CheckCircle2 size={48} className="mx-auto text-green" />
          <h1 className="mt-4 text-2xl font-bold text-navy">¡Listo, ya ingresaste!</h1>
          <p className="mt-2 text-muted">En la versión final te llevamos a donde estabas o a Mi cuenta.</p>
          <Link href="/mi-cuenta" className="mt-6 flex h-12 w-full items-center justify-center rounded-full bg-green font-semibold text-white hover:bg-green-600">Ir a Mi cuenta</Link>
          <Link href="/obras" className="mt-3 flex h-12 w-full items-center justify-center rounded-full font-semibold text-navy hover:bg-surface">Explorar obras</Link>
          <button onClick={() => { setView("login"); setPass(""); }} className="mt-3 text-sm font-semibold text-blue hover:underline">Ver de nuevo el formulario</button>
        </div>
      )}
    </div>
  );
}
