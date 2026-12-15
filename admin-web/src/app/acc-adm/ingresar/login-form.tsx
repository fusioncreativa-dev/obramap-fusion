"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Eye, EyeOff, KeyRound, MailCheck, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Logo } from "@admin/components/logo";
import { Button } from "@admin/components/ui";
import { inputClass, labelClass } from "@admin/components/admin-ui";
import { createClient } from "@/lib/supabase/client";
import { isTwoFactorBypassEmail } from "@/lib/two-factor";

export function LoginForm() {
  const router = useRouter();
  const [ver, setVer] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [recuperar, setRecuperar] = useState(false);
  const [recEmail, setRecEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [twoFa, setTwoFa] = useState(false);
  const [twoFaEmail, setTwoFaEmail] = useState("");
  const [twoFaCode, setTwoFaCode] = useState("");
  const [twoFaNext, setTwoFaNext] = useState("/acc-adm");
  const [twoFaInfo, setTwoFaInfo] = useState("");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const nextParam = q.get("next");
    if (nextParam && nextParam.startsWith("/acc-adm")) {
      setTwoFaNext(nextParam);
    }
    if (q.get("2fa") === "1") {
      setTwoFa(true);
      const supabase = createClient();
      supabase.auth.getUser().then(({ data }) => {
        if (data.user?.email) setTwoFaEmail(data.user.email);
      });
    }
  }, []);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const password = String(f.get("clave") ?? "");
    if (!email.includes("@") || password.length < 4) {
      setError("Revisá el email y la contraseña.");
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { data, error: authErr } = await supabase.auth.signInWithPassword({ email, password });
    if (authErr || !data.user) {
      setLoading(false);
      setError("Email o contraseña incorrectos.");
      return;
    }

    const { data: perfil } = await supabase
      .from("perfiles")
      .select("rol_admin, estado_admin")
      .eq("id", data.user.id)
      .single();

    if (!perfil?.rol_admin || perfil.estado_admin !== "activo") {
      await supabase.auth.signOut();
      setLoading(false);
      setError("Tu cuenta no tiene permisos de administrador activo.");
      return;
    }

    if (isTwoFactorBypassEmail(data.user.email ?? email)) {
      setLoading(false);
      router.push(twoFaNext);
      router.refresh();
      return;
    }

    const sendRes = await fetch("/api/auth/2fa/send", { method: "POST" });
    const sendJson = await sendRes.json().catch(() => ({}));
    setLoading(false);
    if (!sendRes.ok) {
      await supabase.auth.signOut();
      setError(sendJson.error ?? "No se pudo enviar el código de verificación.");
      return;
    }

    setTwoFaEmail(sendJson.email ?? email);
    setTwoFaCode("");
    setTwoFaInfo("Te enviamos un código de 6 dígitos a tu correo.");
    setTwoFa(true);
  };

  const handleVerify2fa = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setTwoFaInfo("");
    if (twoFaCode.replace(/\D/g, "").length !== 6) {
      setError("Ingresá el código de 6 dígitos.");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/auth/2fa/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: twoFaCode }),
    });
    const json = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(json.error ?? "Código incorrecto o vencido.");
      return;
    }
    router.push(twoFaNext);
    router.refresh();
  };

  const handleResend2fa = async () => {
    setError("");
    setTwoFaInfo("");
    setLoading(true);
    const res = await fetch("/api/auth/2fa/send", { method: "POST" });
    const json = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(json.error ?? "No se pudo reenviar el código.");
      return;
    }
    setTwoFaInfo("Enviamos un nuevo código a tu correo.");
  };

  const handleCancel2fa = async () => {
    setError("");
    setTwoFaInfo("");
    setTwoFaCode("");
    setTwoFa(false);
    await fetch("/api/auth/2fa/clear", { method: "POST" }).catch(() => {});
    const supabase = createClient();
    await supabase.auth.signOut();
  };

  const handleRecover = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (!recEmail.includes("@")) {
      setError("Ingresá un email válido.");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/auth/recuperar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: recEmail, origen: "admin" }),
    });
    const json = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(json.error ?? "No se pudo enviar el email de recuperación.");
      return;
    }
    setEnviado(true);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-brand-gradient p-12 text-white lg:flex">
        <Logo variant="light" />
        <div>
          <h1 className="max-w-md text-4xl font-bold leading-tight">Administrador de ObraMap</h1>
          <p className="mt-3 max-w-md text-white/80">Moderación de obras, relevadores, verificaciones, suscripciones y configuración de la plataforma.</p>
        </div>
        <p className="text-sm text-white/60">Inversiones Mendoza · Acceso solo para el equipo</p>
        <svg className="pointer-events-none absolute -right-24 top-1/3 opacity-10" width="420" height="420" viewBox="0 0 34 42" aria-hidden>
          <path d="M17 41 C13 32 1 25 1 15 A16 16 0 0 1 33 15 C33 25 21 32 17 41Z" fill="#fff" />
        </svg>
      </div>

      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden"><Logo /></div>
          {twoFa ? (
            <form onSubmit={handleVerify2fa} noValidate>
              <span className="mb-3 inline-flex size-11 items-center justify-center rounded-xl bg-green/10 text-green">
                <KeyRound size={22} />
              </span>
              <h2 className="text-2xl font-bold text-navy">Verificación en 2 pasos</h2>
              <p className="mt-1 text-sm text-muted">
                Ingresá el código de 6 dígitos que enviamos a{" "}
                <strong className="text-navy">{twoFaEmail || "tu correo"}</strong>.
              </p>
              <label className="mt-6 block">
                <span className={labelClass}>Código de verificación</span>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={twoFaCode}
                  onChange={(e) => setTwoFaCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  className={`${inputClass} text-center font-mono text-2xl tracking-[0.4em]`}
                />
              </label>
              {twoFaInfo && (
                <p className="mt-3 flex items-center gap-2 rounded-xl bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
                  <MailCheck size={15} /> {twoFaInfo}
                </p>
              )}
              {error && <p role="alert" className="mt-3 text-sm font-medium text-danger">{error}</p>}
              <Button type="submit" size="lg" className="mt-6 w-full" disabled={loading}>
                {loading ? "Verificando…" : "Verificar e ingresar"}
              </Button>
              <div className="mt-4 flex items-center justify-between text-sm">
                <button type="button" onClick={handleResend2fa} disabled={loading} className="font-semibold text-blue hover:underline">
                  Reenviar código
                </button>
                <button type="button" onClick={handleCancel2fa} disabled={loading} className="font-semibold text-muted hover:text-navy">
                  Cambiar cuenta
                </button>
              </div>
            </form>
          ) : !recuperar ? (
            <form onSubmit={handleLogin} noValidate>
              <h2 className="text-2xl font-bold text-navy">Ingresar</h2>
              <p className="mt-1 text-sm text-muted">Usá el email con el que te dio de alta el Super administrador.</p>
              <label className="mt-6 block">
                <span className={labelClass}>Email</span>
                <input suppressHydrationWarning name="email" type="email" autoComplete="username" placeholder="admin@obramap.com" className={inputClass} />
              </label>
              <label className="mt-4 block">
                <span className={labelClass}>Contraseña</span>
                <span className="relative block">
                  <input suppressHydrationWarning name="clave" type={ver ? "text" : "password"} autoComplete="current-password" placeholder="Tu contraseña" className={`${inputClass} pr-11`} />
                  <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? "Ocultar contraseña" : "Mostrar contraseña"} className="absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:text-navy">
                    {ver ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </span>
              </label>
              {error && <p role="alert" className="mt-3 text-sm font-medium text-danger">{error}</p>}
              <Button type="submit" size="lg" className="mt-6 w-full" disabled={loading}>
                {loading ? "Ingresando…" : "Ingresar"}
              </Button>
              <button type="button" onClick={() => { setError(""); setRecuperar(true); }} className="mt-4 w-full text-center text-sm font-semibold text-blue hover:underline">Olvidé mi contraseña</button>
              <p className="mt-8 flex items-center justify-center gap-1.5 text-xs text-muted"><ShieldCheck size={14} /> No hay registro: las cuentas las crea el Super administrador.</p>
            </form>
          ) : (
            <form onSubmit={handleRecover}>
              <h2 className="text-2xl font-bold text-navy">Recuperar contraseña</h2>
              {enviado ? (
                <p className="mt-4 rounded-xl bg-green-50 p-4 text-sm text-green-600">Si el email está dado de alta, te llega un enlace para crear una nueva contraseña.</p>
              ) : (
                <>
                  <p className="mt-1 text-sm text-muted">Te enviamos un enlace para crear una nueva.</p>
                  <label className="mt-6 block">
                    <span className={labelClass}>Email</span>
                    <input type="email" required value={recEmail} onChange={(e) => setRecEmail(e.target.value)} className={inputClass} />
                  </label>
                  {error && <p role="alert" className="mt-3 text-sm font-medium text-danger">{error}</p>}
                  <Button type="submit" size="lg" className="mt-6 w-full" disabled={loading}>
                    {loading ? "Enviando…" : "Enviar enlace"}
                  </Button>
                </>
              )}
              <button type="button" onClick={() => { setError(""); setRecuperar(false); setEnviado(false); }} className="mt-4 w-full text-center text-sm font-semibold text-blue hover:underline">Volver a ingresar</button>
            </form>
          )}
          <Link href="/acc-adm" className="sr-only">Ir al inicio</Link>
        </div>
      </div>
    </div>
  );
}
