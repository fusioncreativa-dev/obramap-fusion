"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { UserRound, HardHat, Building2, Landmark, ArrowLeft, ArrowRight, Check as CheckIcon, Clock3, CheckCircle2, ShieldCheck } from "lucide-react";
import { Check, Divider, Field, FileDrop, GoogleButton, Input, PasswordInput, Select, isCuit, isEmail } from "@/components/form/fields";
import { createClient } from "@/lib/supabase/client";

/**
 * Crear cuenta (documento guía, módulo 13).
 * Público general: solo email o Google, sin verificación (2 pasos).
 * Profesional, empresa desarrolladora y organismo: 3 pasos (tipo de cuenta, datos, documentación)
 * y la cuenta queda "En verificación" (respuesta en 7 días).
 */
type Tipo = "publico" | "profesional" | "empresa" | "organismo";

const TIPOS: { id: Tipo; icon: typeof UserRound; t: string; d: string }[] = [
  { id: "publico", icon: UserRound, t: "Público general", d: "Para explorar obras, guardar favoritos y recibir el resumen mensual." },
  { id: "profesional", icon: HardHat, t: "Profesional", d: "Arquitectos, ingenieros, MMO, agrimensores y escribanos." },
  { id: "empresa", icon: Building2, t: "Empresa desarrolladora", d: "Para reclamar tus obras y publicar información comercial." },
  { id: "organismo", icon: Landmark, t: "Organismo", d: "Municipios, colegios y consejos profesionales, entes públicos." },
];
const PROFESIONES = ["Arquitecto/a", "Ingeniero/a", "Maestro Mayor de Obras", "Agrimensor/a", "Escribano/a"];

type Data = Record<string, string>;
type Errors = Record<string, string | undefined>;

export function RegistroWizard() {
  const [tipo, setTipo] = useState<Tipo | "">("");
  const [step, setStep] = useState(1);
  const [d, setD] = useState<Data>({});
  const [files, setFiles] = useState<Record<string, string | undefined>>({});
  const [terms, setTerms] = useState(false);
  const [consent, setConsent] = useState(false);
  const [err, setErr] = useState<Errors>({});
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  // Preselección desde enlaces como /registro?tipo=profesional
  // (también acepta #registro?tipo=... para la vista previa estática)
  useEffect(() => {
    const leer = () => {
      const q = window.location.search || window.location.hash.split("?")[1] || "";
      const t = new URLSearchParams(q).get("tipo") as Tipo | null;
      if (t && TIPOS.some((x) => x.id === t)) setTipo(t);
    };
    leer();
    window.addEventListener("hashchange", leer);
    return () => window.removeEventListener("hashchange", leer);
  }, []);

  const total = tipo === "publico" ? 2 : 3;
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setD({ ...d, [k]: e.target.value });
  const v = (k: string) => d[k] ?? "";
  const escribano = v("profesion") === "Escribano/a";

  const registerWithGoogle = async (selectedTipo: Tipo | "") => {
    setLoading(true);
    setErr({});
    const supabase = createClient();
    const cuenta = selectedTipo || "publico";
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/mi-cuenta&tipo=${cuenta}`,
      },
    });
    if (error) {
      setLoading(false);
      setErr({ form: "No pudimos conectar con Google. Intentá nuevamente." });
    }
  };

  const validate = (): Errors => {
    const e: Errors = {};
    const req = (k: string, msg = "Completá este dato.") => { if (!v(k).trim()) e[k] = msg; };
    if (step === 1) {
      if (!tipo) e.tipo = "Elegí un tipo de cuenta.";
      if (tipo === "profesional") req("profesion", "Elegí tu profesión.");
    }
    if (step === 2) {
      if (!isEmail(v("email"))) e.email = "Ingresá un email válido.";
      if (v("pass").length < 8) e.pass = "Usá al menos 8 caracteres.";
      req("nombre");
      if (tipo !== "publico") req("telefono");
      if (tipo === "profesional") { req("matricula"); req("colegio"); }
      if (tipo === "empresa") { req("razon"); req("comercial"); req("cargo"); }
      if (tipo === "organismo") { req("organismo"); req("tipoOrg", "Elegí una opción."); req("nivel", "Elegí una opción."); req("cargo"); if (!isEmail(v("emailInst"))) e.emailInst = "Ingresá un email válido."; }
      if (tipo === "empresa" || tipo === "organismo") { if (!isCuit(v("cuit"))) e.cuit = "Ingresá un CUIT válido (11 números)."; }
      if (tipo === "publico") { if (!terms) e.terms = "Necesitamos que aceptes para continuar."; if (!consent) e.consent = "Necesitamos tu consentimiento."; }
    }
    if (step === 3) {
      if (tipo === "profesional" && !files.matricula) e.matricula = "Subí la constancia o foto de la matrícula.";
      if (tipo === "empresa") { if (!files.cuit) e.cuitDoc = "Subí la constancia del CUIT."; if (!files.repr) e.repr = "Subí la documentación de representación."; }
      if (tipo === "organismo" && !files.nota) e.nota = "Subí la nota oficial o el acto de designación.";
      if (!terms) e.terms = "Necesitamos que aceptes para continuar.";
      if (!consent) e.consent = "Necesitamos tu consentimiento.";
    }
    return e;
  };

  const next = async () => {
    const e = validate();
    setErr(e);
    if (Object.keys(e).length) return;
    if (step < total) {
      setStep(step + 1);
      window.scrollTo({ top: 0 });
      return;
    }

    setLoading(true);
    const supabase = createClient();
    const { data, error: signUpErr } = await supabase.auth.signUp({
      email: v("email").trim(),
      password: v("pass"),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/mi-cuenta`,
        data: {
          nombre: v("nombre").trim(),
          telefono: v("telefono").trim() || null,
          tipo_cuenta: tipo || "publico",
        },
      },
    });

    if (signUpErr) {
      setLoading(false);
      setErr({ email: signUpErr.message });
      return;
    }

    // Si el usuario quedó autenticado de inmediato y eligió profesional/empresa/organismo,
    // creamos la ficha y la solicitud de verificación.
    if (data.session && data.user && tipo && tipo !== "publico") {
      const uid = data.user.id;
      if (tipo === "profesional") {
        const { data: prof } = await supabase
          .from("profesiones")
          .select("id")
          .ilike("nombre", `%${v("profesion").slice(0, 5)}%`)
          .limit(1)
          .maybeSingle();
        await supabase.from("profesionales").upsert({
          perfil_id: uid,
          profesion_id: prof?.id ?? 1,
          matricula: v("matricula").trim() || "Pendiente",
          colegio: v("colegio").trim() || null,
        });
      } else if (tipo === "empresa") {
        await supabase.from("empresas").upsert({
          perfil_id: uid,
          razon_social: v("razon").trim(),
          nombre_comercial: v("comercial").trim() || null,
          cargo: v("cargo").trim() || null,
          cuit: v("cuit").trim() || null,
        });
      } else if (tipo === "organismo") {
        await supabase.from("organismos").upsert({
          perfil_id: uid,
          nombre: v("organismo").trim(),
          tipo_organismo: v("tipoOrg") || null,
          nivel: v("nivel") || null,
          email_institucional: v("emailInst").trim() || null,
        });
      }
      await supabase.from("verificaciones").insert({
        perfil_id: uid,
        tipo_cuenta: tipo,
      });
    }

    setLoading(false);
    setDone(true);
    window.scrollTo({ top: 0 });
  };
  const back = () => { setErr({}); setStep(step - 1); };
  const reset = () => { setTipo(""); setStep(1); setD({}); setFiles({}); setTerms(false); setConsent(false); setErr({}); setDone(false); };

  if (done) {
    const verif = tipo !== "publico";
    return (
      <div className="mx-auto max-w-lg rounded-[1.5rem] border border-line bg-white p-8 text-center shadow-card">
        {verif ? <Clock3 size={52} className="mx-auto text-blue" /> : <CheckCircle2 size={52} className="mx-auto text-green" />}
        <h1 className="mt-4 text-2xl font-bold text-navy">{verif ? "Tu cuenta quedó en verificación" : "¡Tu cuenta está lista!"}</h1>
        <p className="mt-2 text-muted">
          {verif
            ? "El equipo de ObraMap revisa tus datos y la documentación. Te respondemos por email dentro de los 7 días. Mientras tanto podés explorar obras con el plan Básico."
            : "Ya podés guardar obras en favoritos y vas a recibir por email el resumen mensual de obras nuevas."}
        </p>
        {verif && (
          <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue">
            Cuando se apruebe, completá desde tu perfil lo que falta: zonas, especialidades, descripción, sitio web e imágenes.
          </p>
        )}
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <Link href="/obras" className="flex h-12 items-center justify-center rounded-full bg-green font-semibold text-white hover:bg-green-600">Explorar obras</Link>
          <Link href="/planes" className="flex h-12 items-center justify-center rounded-full border-2 border-navy font-semibold text-navy hover:bg-blue-50">Ver planes</Link>
        </div>
        <button onClick={reset} className="mt-4 text-sm font-semibold text-blue hover:underline">Ver de nuevo el registro</button>
      </div>
    );
  }

  const stepNames = tipo === "publico" ? ["Tipo de cuenta", "Tus datos"] : ["Tipo de cuenta", "Datos", "Documentación"];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-bold text-navy md:text-4xl">Crear cuenta</h1>
        <p className="mt-1 text-muted">¿Ya tenés cuenta? <Link href="/ingresar" className="font-semibold text-green hover:underline">Ingresá</Link></p>
      </div>

      {/* Pasos */}
      <ol className="mx-auto mb-6 flex max-w-xl items-center gap-2" aria-label="Pasos del registro">
        {stepNames.map((n, i) => {
          const s = i + 1; const state = s < step ? "done" : s === step ? "now" : "next";
          return (
            <li key={n} className="flex flex-1 items-center gap-2" aria-current={state === "now" ? "step" : undefined}>
              <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${state === "next" ? "bg-line text-muted" : "bg-green text-white"}`}>
                {state === "done" ? <CheckIcon size={16} strokeWidth={3} /> : s}
              </span>
              <span className={`hidden text-sm font-semibold sm:block ${state === "next" ? "text-muted" : "text-navy"}`}>{n}</span>
              {s < stepNames.length && <span className={`h-0.5 flex-1 rounded ${s < step ? "bg-green" : "bg-line"}`} />}
            </li>
          );
        })}
      </ol>

      <div className="rounded-[1.5rem] border border-line bg-white p-5 shadow-card md:p-8">
        <p className="mb-1 text-sm font-semibold text-green">Paso {step} de {total}</p>

        {step === 1 && (
          <>
            <h2 className="text-xl font-bold text-navy">¿Qué tipo de cuenta querés crear?</h2>
            <p className="mt-1 text-sm text-muted">El formulario cambia según lo que elijas. Cualquier cuenta puede contratar cualquier plan.</p>
            <div className="mt-5">
              <GoogleButton onClick={() => registerWithGoogle(tipo)}>Registrarme con Google</GoogleButton>
            </div>
            <Divider>o elegí tu tipo de cuenta para registrarte con email</Divider>
            {err.form && <p role="alert" className="mb-3 rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">{err.form}</p>}
            <div role="radiogroup" className="mt-5 grid gap-3 sm:grid-cols-2">
              {TIPOS.map(({ id, icon: Icon, t, d: desc }) => (
                <button key={id} type="button" role="radio" aria-checked={tipo === id} onClick={() => { setTipo(id); setErr({}); }}
                  className={`flex gap-3 rounded-card border-2 p-4 text-left transition ${tipo === id ? "border-green bg-green-50/60" : "border-line hover:border-blue-100"}`}>
                  <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${tipo === id ? "bg-green text-white" : "bg-surface text-navy"}`}><Icon size={22} /></span>
                  <span>
                    <span className="block font-display font-semibold text-navy">{t}</span>
                    <span className="block text-sm text-muted">{desc}</span>
                  </span>
                </button>
              ))}
            </div>
            {err.tipo && <p role="alert" className="mt-3 text-sm text-danger">{err.tipo}</p>}
            {tipo === "profesional" && (
              <Field label="Profesión" error={err.profesion} className="mt-5 max-w-sm">
                <Select value={v("profesion")} onChange={set("profesion")} invalid={!!err.profesion}>
                  <option value="">Elegí tu profesión</option>
                  {PROFESIONES.map((p) => <option key={p}>{p}</option>)}
                </Select>
              </Field>
            )}
            {tipo && tipo !== "publico" && (
              <p className="mt-5 flex gap-2 rounded-xl bg-blue-50 p-3 text-sm text-blue"><ShieldCheck size={18} className="mt-0.5 shrink-0" /> Vamos a verificar tu cuenta con la documentación del paso 3. Te respondemos en 7 días.</p>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="text-xl font-bold text-navy">{tipo === "publico" ? "Tus datos" : "Datos de la cuenta"}</h2>
            <div className="mt-5"><GoogleButton onClick={() => registerWithGoogle(tipo)}>Registrarme con Google</GoogleButton></div>
            <Divider>o completá tus datos</Divider>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label={tipo === "empresa" || tipo === "organismo" ? "Nombre y apellido del responsable" : "Nombre y apellido"} error={err.nombre} className="md:col-span-2">
                <Input value={v("nombre")} onChange={set("nombre")} invalid={!!err.nombre} autoComplete="name" />
              </Field>
              <Field label="Email" error={err.email}><Input type="email" value={v("email")} onChange={set("email")} invalid={!!err.email} autoComplete="email" placeholder="nombre@correo.com" /></Field>
              <Field label="Contraseña" error={err.pass} hint="Mínimo 8 caracteres."><PasswordInput value={v("pass")} onChange={set("pass")} invalid={!!err.pass} autoComplete="new-password" /></Field>
              {tipo !== "publico" && (
                <Field label="Teléfono (WhatsApp)" error={err.telefono} hint="Es el número de contacto del perfil. Lo podés cambiar en Mi cuenta.">
                  <Input type="tel" value={v("telefono")} onChange={set("telefono")} invalid={!!err.telefono} placeholder="261 555 0000" autoComplete="tel" />
                </Field>
              )}

              {tipo === "profesional" && (
                <>
                  <Field label={escribano ? "Registro notarial" : "Matrícula"} error={err.matricula}><Input value={v("matricula")} onChange={set("matricula")} invalid={!!err.matricula} placeholder={escribano ? "N.º de registro" : "N.º de matrícula"} /></Field>
                  <Field label={escribano ? "Colegio notarial" : "Colegio o consejo"} error={err.colegio} className="md:col-span-2"><Input value={v("colegio")} onChange={set("colegio")} invalid={!!err.colegio} placeholder={escribano ? "Ej.: Colegio Notarial de Mendoza" : "Ej.: Colegio de Arquitectos de Mendoza"} /></Field>
                </>
              )}

              {tipo === "empresa" && (
                <>
                  <Field label="Cargo del responsable" error={err.cargo}><Input value={v("cargo")} onChange={set("cargo")} invalid={!!err.cargo} placeholder="Ej.: Socio gerente" /></Field>
                  <Field label="Razón social" error={err.razon}><Input value={v("razon")} onChange={set("razon")} invalid={!!err.razon} /></Field>
                  <Field label="Nombre comercial" error={err.comercial}><Input value={v("comercial")} onChange={set("comercial")} invalid={!!err.comercial} /></Field>
                  <Field label="CUIT" error={err.cuit}><Input inputMode="numeric" value={v("cuit")} onChange={set("cuit")} invalid={!!err.cuit} placeholder="30-12345678-9" /></Field>
                </>
              )}

              {tipo === "organismo" && (
                <>
                  <Field label="Cargo del responsable" error={err.cargo}><Input value={v("cargo")} onChange={set("cargo")} invalid={!!err.cargo} placeholder="Ej.: Director de Obras Privadas" /></Field>
                  <Field label="Nombre del organismo" error={err.organismo} className="md:col-span-2"><Input value={v("organismo")} onChange={set("organismo")} invalid={!!err.organismo} /></Field>
                  <Field label="Tipo" error={err.tipoOrg}>
                    <Select value={v("tipoOrg")} onChange={set("tipoOrg")} invalid={!!err.tipoOrg}>
                      <option value="">Elegí una opción</option>
                      <option>Municipio</option><option>Colegio o consejo profesional</option><option>Ente u organismo público</option><option>Otro</option>
                    </Select>
                  </Field>
                  <Field label="Nivel" error={err.nivel}>
                    <Select value={v("nivel")} onChange={set("nivel")} invalid={!!err.nivel}>
                      <option value="">Elegí una opción</option>
                      <option>Municipal</option><option>Provincial</option><option>Nacional</option>
                    </Select>
                  </Field>
                  <Field label="CUIT" error={err.cuit}><Input inputMode="numeric" value={v("cuit")} onChange={set("cuit")} invalid={!!err.cuit} placeholder="30-12345678-9" /></Field>
                  <Field label="Email institucional" error={err.emailInst}><Input type="email" value={v("emailInst")} onChange={set("emailInst")} invalid={!!err.emailInst} placeholder="obras@municipio.gob.ar" /></Field>
                </>
              )}
            </div>
            {tipo === "publico" && <Legales terms={terms} setTerms={setTerms} consent={consent} setConsent={setConsent} err={err} />}
          </>
        )}

        {step === 3 && (
          <>
            <h2 className="text-xl font-bold text-navy">Documentación para verificar</h2>
            <p className="mt-1 text-sm text-muted">Foto, imagen o PDF. Solo la ve el equipo de ObraMap.</p>
            <div className="mt-5 grid gap-4">
              {tipo === "profesional" && <FileDrop label={escribano ? "Constancia del registro notarial" : "Constancia o foto de la matrícula"} hint="JPG, PNG o PDF hasta 10 MB" file={files.matricula} onChange={(f) => setFiles({ ...files, matricula: f })} error={err.matricula} />}
              {tipo === "empresa" && (
                <>
                  <FileDrop label="Constancia de inscripción del CUIT" hint="JPG, PNG o PDF hasta 10 MB" file={files.cuit} onChange={(f) => setFiles({ ...files, cuit: f })} error={err.cuitDoc} />
                  <FileDrop label="Documentación de representación" hint="Poder, estatuto o acta que te designa" file={files.repr} onChange={(f) => setFiles({ ...files, repr: f })} error={err.repr} />
                </>
              )}
              {tipo === "organismo" && <FileDrop label="Nota oficial o acto de designación del responsable" hint="JPG, PNG o PDF hasta 10 MB" file={files.nota} onChange={(f) => setFiles({ ...files, nota: f })} error={err.nota} />}
            </div>
            <Legales terms={terms} setTerms={setTerms} consent={consent} setConsent={setConsent} err={err} />
          </>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:justify-between">
          {step > 1 ? (
            <button type="button" onClick={back} className="flex h-12 items-center justify-center gap-2 rounded-full px-5 font-semibold text-navy hover:bg-surface"><ArrowLeft size={18} /> Atrás</button>
          ) : <span />}
          <button type="button" onClick={next} disabled={loading}
            className="flex h-12 items-center justify-center gap-2 rounded-full bg-green px-7 font-semibold text-white hover:bg-green-600 disabled:opacity-60">
            {step < total ? <>Siguiente <ArrowRight size={18} /></> : loading ? "Creando cuenta…" : tipo === "publico" ? "Crear cuenta" : "Enviar para verificación"}
          </button>
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-muted">¿Querés ser relevador? Registrate desde la app de ObraMap.</p>
    </div>
  );
}

function Legales({ terms, setTerms, consent, setConsent, err }: { terms: boolean; setTerms: (v: boolean) => void; consent: boolean; setConsent: (v: boolean) => void; err: Errors }) {
  return (
    <div className="mt-6 space-y-3 rounded-xl bg-surface p-4">
      <Check checked={terms} onChange={setTerms} error={err.terms}>Acepto los <Link href="/legales/terminos" className="font-semibold text-blue hover:underline">términos y condiciones</Link> y la <Link href="/legales/privacidad" className="font-semibold text-blue hover:underline">política de privacidad</Link>.</Check>
      <Check checked={consent} onChange={setConsent} error={err.consent}>Doy mi consentimiento para el tratamiento de mis datos personales.</Check>
    </div>
  );
}
