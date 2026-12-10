"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Logo } from "@admin/components/logo";
import { Button } from "@admin/components/ui";
import { inputClass, labelClass } from "@admin/components/admin-ui";

export function LoginForm() {
  const router = useRouter();
  const [ver, setVer] = useState(false);
  const [error, setError] = useState("");
  const [recuperar, setRecuperar] = useState(false);
  const [enviado, setEnviado] = useState(false);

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
          {!recuperar ? (
            <form onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              if (!String(f.get("email")).includes("@") || String(f.get("clave")).length < 4) { setError("Revisá el email y la contraseña."); return; }
              router.push("/admin");
            }} noValidate>
              <h2 className="text-2xl font-bold text-navy">Ingresar</h2>
              <p className="mt-1 text-sm text-muted">Usá el email con el que te dio de alta el Super administrador.</p>
              <label className="mt-6 block">
                <span className={labelClass}>Email</span>
                <input name="email" type="email" autoComplete="username" defaultValue="marcos@inversionesmendoza.com.ar" className={inputClass} />
              </label>
              <label className="mt-4 block">
                <span className={labelClass}>Contraseña</span>
                <span className="relative block">
                  <input name="clave" type={ver ? "text" : "password"} autoComplete="current-password" defaultValue="obramap" className={`${inputClass} pr-11`} />
                  <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? "Ocultar contraseña" : "Mostrar contraseña"} className="absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-muted hover:text-navy">
                    {ver ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </span>
              </label>
              {error && <p role="alert" className="mt-3 text-sm font-medium text-danger">{error}</p>}
              <Button type="submit" size="lg" className="mt-6 w-full">Ingresar</Button>
              <button type="button" onClick={() => setRecuperar(true)} className="mt-4 w-full text-center text-sm font-semibold text-blue hover:underline">Olvidé mi contraseña</button>
              <p className="mt-8 flex items-center justify-center gap-1.5 text-xs text-muted"><ShieldCheck size={14} /> No hay registro: las cuentas las crea el Super administrador.</p>
            </form>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setEnviado(true); }}>
              <h2 className="text-2xl font-bold text-navy">Recuperar contraseña</h2>
              {enviado ? (
                <p className="mt-4 rounded-xl bg-green-50 p-4 text-sm text-green-600">Si el email está dado de alta, te llega un enlace para crear una nueva contraseña.</p>
              ) : (
                <>
                  <p className="mt-1 text-sm text-muted">Te enviamos un enlace para crear una nueva.</p>
                  <label className="mt-6 block"><span className={labelClass}>Email</span><input type="email" required className={inputClass} /></label>
                  <Button type="submit" size="lg" className="mt-6 w-full">Enviar enlace</Button>
                </>
              )}
              <button type="button" onClick={() => { setRecuperar(false); setEnviado(false); }} className="mt-4 w-full text-center text-sm font-semibold text-blue hover:underline">Volver a ingresar</button>
            </form>
          )}
          <Link href="/admin" className="sr-only">Ir al inicio</Link>
        </div>
      </div>
    </div>
  );
}
