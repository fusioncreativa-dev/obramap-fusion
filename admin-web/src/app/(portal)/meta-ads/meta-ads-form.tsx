"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Megaphone, ClipboardList, Palette, Settings2, BarChart3, CheckCircle2, Info, Lock, FolderOpen } from "lucide-react";
import { ButtonLink } from "@/components/ui";
import { Check, Field, Input, Select, Textarea } from "@/components/form/fields";
import { createClient } from "@/lib/supabase/client";

const OBJETIVOS = ["Generar consultas", "Agendar visitas", "Lanzamiento", "Reconocimiento"];
const DURACIONES = ["7 días", "15 días", "30 días"];
const RUBROS = ["Empresa desarrolladora", "Profesional", "Organismo"];
const EJEMPLO = "Contanos si necesitás que también editemos los videos, qué mensaje querés destacar o cualquier otra información importante";

const PASOS = [
  { icon: ClipboardList, t: "Revisión y brief comercial", d: "Analizamos tu desarrollo o servicio y definimos el mensaje." },
  { icon: Palette, t: "Diseño de anuncios", d: "Preparamos las piezas y te las mandamos para aprobar." },
  { icon: Settings2, t: "Configuración de campañas", d: "Respetando las restricciones de Meta para anuncios de vivienda." },
  { icon: BarChart3, t: "Reporte de resultados", d: "Te enviamos las consultas y los resultados de la campaña." },
];

type UserMetaState = {
  loading: boolean;
  loggedIn: boolean;
  canRequest: boolean;
  id: string;
  nombre: string;
  email: string;
  telefono: string;
};

const vacio = {
  rubro: "",
  promo: "",
  objetivo: "",
  presupuesto: "",
  duracion: "",
  zona: "",
  destino: "",
  materialUrl: "",
  videos: false,
  imagenes: false,
  comentarios: "",
};

export function MetaAdsForm() {
  const [userState, setUserState] = useState<UserMetaState>({
    loading: true,
    loggedIn: false,
    canRequest: false,
    id: "",
    nombre: "",
    email: "",
    telefono: "",
  });

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setUserState((s) => ({ ...s, loading: false, loggedIn: false }));
        return;
      }

      const [perfRes, planRes] = await Promise.all([
        supabase.from("perfiles").select("id, nombre, email, telefono, rol_admin, estado_admin").eq("id", user.id).single(),
        supabase.rpc("plan_actual"),
      ]);

      const p = perfRes.data;
      const plan = planRes.data ?? "basico";
      const isAdmin = !!p?.rol_admin && p.estado_admin === "activo";
      setUserState({
        loading: false,
        loggedIn: true,
        canRequest: plan === "plus" || plan === "premium" || isAdmin,
        id: user.id,
        nombre: p?.nombre || user.email || "",
        email: p?.email || user.email || "",
        telefono: p?.telefono || "",
      });
    };
    load();
  }, []);

  return (
    <>
      <section className="bg-brand-gradient text-white">
        <div className="container-page py-10 md:py-14">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
            <Megaphone size={14} className="text-green" /> Plus y Premium
          </span>
          <h1 className="mt-4 text-3xl font-extrabold md:text-4xl">Campañas en Meta Ads</h1>
          <p className="mt-2 max-w-2xl text-white/80">
            Promocioná tu desarrollo o tu servicio en Facebook e Instagram. Completá la solicitud y compartinos tu carpeta de Drive con el material.
          </p>
        </div>
      </section>

      <section className="container-page grid gap-8 py-10 lg:grid-cols-[1fr_22rem]">
        <div>
          {userState.loading ? (
            <div className="rounded-card border border-line bg-white p-10 text-center text-muted shadow-card">
              Cargando…
            </div>
          ) : !userState.loggedIn ? (
            <div className="flex flex-col items-center gap-3 rounded-card border border-line bg-white p-10 text-center shadow-card">
              <span className="flex size-12 items-center justify-center rounded-full bg-navy text-white"><Lock size={20} /></span>
              <h2 className="text-xl font-bold text-navy">Ingresá con tu cuenta</h2>
              <p className="max-w-md text-muted">Necesitás iniciar sesión con una cuenta Plus o Premium para solicitar una campaña en Meta Ads.</p>
              <ButtonLink href="/ingresar">Ingresar</ButtonLink>
            </div>
          ) : !userState.canRequest ? (
            <div className="flex flex-col items-center gap-3 rounded-card border border-line bg-white p-10 text-center shadow-card">
              <span className="flex size-12 items-center justify-center rounded-full bg-navy text-white"><Lock size={20} /></span>
              <h2 className="text-xl font-bold text-navy">Disponible en los planes Plus y Premium</h2>
              <p className="max-w-md text-muted">Cualquier cuenta con plan Plus o Premium puede pedir una campaña: desarrolladores, profesionales u organismos.</p>
              <ButtonLink href="/planes">Ver planes</ButtonLink>
            </div>
          ) : (
            <Formulario user={userState} />
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-card border border-line bg-white p-6 shadow-card">
            <h2 className="font-bold text-navy">Cómo trabajamos</h2>
            <ol className="mt-4 space-y-4">
              {PASOS.map((p, i) => (
                <li key={p.t} className="flex gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green"><p.icon size={18} /></span>
                  <div>
                    <p className="text-sm font-semibold text-navy">{i + 1}. {p.t}</p>
                    <p className="text-sm text-muted">{p.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <p className="flex gap-2 rounded-xl bg-amber-50 p-4 text-sm text-[#8a6400]">
            <Info size={18} className="mt-0.5 shrink-0" /> Los honorarios de gestión y el presupuesto de pauta se cotizan aparte; no están incluidos en tu plan.
          </p>
        </aside>
      </section>
    </>
  );
}

function Formulario({ user }: { user: UserMetaState }) {
  const [f, setF] = useState(vacio);
  const [err, setErr] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [sentCodigo, setSentCodigo] = useState<string | null>(null);
  const set = (k: keyof typeof vacio) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const n: Record<string, string> = {};
    if (!f.rubro) n.rubro = "Elegí tu rubro.";
    if (!f.promo.trim()) n.promo = "Contanos qué querés promocionar.";
    if (!f.objetivo) n.objetivo = "Elegí un objetivo.";
    if (!(Number(f.presupuesto) > 0)) n.presupuesto = "Ingresá un monto en USD.";
    if (!f.duracion) n.duracion = "Elegí la duración.";
    if (f.materialUrl.trim() && !/^https?:\/\//i.test(f.materialUrl.trim())) {
      n.materialUrl = "Ingresá un enlace válido (que empiece con https://).";
    }
    setErr(n);
    if (Object.keys(n).length) return;

    setSaving(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("solicitudes_meta_ads")
      .insert({
        perfil_id: user.id,
        cliente: user.nombre,
        contacto: user.nombre,
        email: user.email,
        telefono: user.telefono || null,
        rubro: f.rubro,
        objetivo: f.objetivo,
        duracion: f.duracion,
        tiene_videos: f.videos,
        tiene_imagenes: f.imagenes,
        desarrollo: f.promo.trim(),
        descripcion: f.comentarios.trim() || "Sin comentarios adicionales.",
        material_url: f.materialUrl.trim() || null,
        zona_pauta: f.zona.trim() || null,
        presupuesto_estimado: f.presupuesto ? `USD ${f.presupuesto}` : null,
        destino_url: f.destino.trim() || null,
      })
      .select("codigo")
      .single();

    setSaving(false);
    if (error) {
      setErr({ form: error.message });
      return;
    }

    const codigo = data?.codigo ?? "Recibida";
    fetch("/api/meta-ads/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        codigo,
        nombre: user.nombre,
        email: user.email,
        telefono: user.telefono,
        rubro: f.rubro,
        objetivo: f.objetivo,
        duracion: f.duracion,
        presupuesto: f.presupuesto ? `USD ${f.presupuesto}` : "-",
        desarrollo: f.promo.trim(),
        materialUrl: f.materialUrl.trim(),
      }),
    }).catch(() => {});

    setSentCodigo(codigo);
  };

  if (sentCodigo) {
    return (
      <div className="rounded-card border border-line bg-white p-8 text-center shadow-card">
        <CheckCircle2 size={48} className="mx-auto text-green" />
        <h2 className="mt-4 text-2xl font-bold text-navy">Recibimos tu solicitud ({sentCodigo})</h2>
        <p className="mx-auto mt-2 max-w-md text-muted">
          El equipo de ObraMap revisa la información y el material de Drive y te contacta por email o WhatsApp con la cotización de la campaña.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={() => { setF(vacio); setSentCodigo(null); }} className="h-12 rounded-full px-6 font-semibold text-navy hover:bg-surface">
            Hacer otra solicitud
          </button>
          <Link href="/mi-cuenta" className="flex h-12 items-center rounded-full bg-green px-6 font-semibold text-white hover:bg-green-600">
            Ir a Mi cuenta
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="rounded-card border border-line bg-white p-6 shadow-card md:p-8">
      <h2 className="text-xl font-bold text-navy">Solicitud de campaña</h2>
      {err.form && <p role="alert" className="mt-4 rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">{err.form}</p>}
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <Field label="Rubro" error={err.rubro}>
          <Select value={f.rubro} onChange={set("rubro")} invalid={!!err.rubro}>
            <option value="">Elegí una opción</option>
            {RUBROS.map((r) => <option key={r}>{r}</option>)}
          </Select>
        </Field>
        <Field label="Desarrollo o servicio a promocionar" error={err.promo}>
          <Input value={f.promo} onChange={set("promo")} invalid={!!err.promo} placeholder="Ej.: Terrazas de Chacras" />
        </Field>
        <Field label="Objetivo" error={err.objetivo}>
          <Select value={f.objetivo} onChange={set("objetivo")} invalid={!!err.objetivo}>
            <option value="">Elegí un objetivo</option>
            {OBJETIVOS.map((o) => <option key={o}>{o}</option>)}
          </Select>
        </Field>
        <Field label="Duración" error={err.duracion}>
          <Select value={f.duracion} onChange={set("duracion")} invalid={!!err.duracion}>
            <option value="">Elegí la duración</option>
            {DURACIONES.map((d) => <option key={d}>{d}</option>)}
          </Select>
        </Field>
        <Field label="Presupuesto de pauta (USD)" error={err.presupuesto} hint="Lo que querés invertir en anuncios. No incluye los honorarios de gestión.">
          <Input type="number" min={1} inputMode="numeric" value={f.presupuesto} onChange={set("presupuesto")} invalid={!!err.presupuesto} placeholder="Ej.: 500" />
        </Field>
        <Field label="Zona a pautar" hint="Ej.: Gran Mendoza, Luján de Cuyo, radio 15 km.">
          <Input value={f.zona} onChange={set("zona")} placeholder="Ej.: Gran Mendoza y Luján de Cuyo" />
        </Field>
        <Field label="Destino de los clics (WhatsApp, Instagram o Web)" className="md:col-span-2">
          <Input value={f.destino} onChange={set("destino")} placeholder="Ej.: https://wa.me/549261... o @tuinstagram" />
        </Field>

        <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4 md:col-span-2">
          <Field
            label="Link de Google Drive con tus fotos, videos y logos"
            error={err.materialUrl}
            hint="Importante: compartí la carpeta como 'Cualquier persona con el enlace puede ver' para que ObraMap pueda descargar el material."
          >
            <div className="relative">
              <FolderOpen size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-blue" />
              <Input
                type="url"
                value={f.materialUrl}
                onChange={set("materialUrl")}
                invalid={!!err.materialUrl}
                placeholder="https://drive.google.com/drive/folders/..."
                className="pl-10"
              />
            </div>
          </Field>
        </div>

        <fieldset className="md:col-span-2">
          <legend className="mb-1.5 block text-sm font-semibold text-navy">Material disponible</legend>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Check checked={f.videos} onChange={(v) => setF({ ...f, videos: v })}>Ya tengo los videos</Check>
            <Check checked={f.imagenes} onChange={(v) => setF({ ...f, imagenes: v })}>Ya tengo las imágenes</Check>
          </div>
        </fieldset>
        <Field label="Comentarios" className="md:col-span-2">
          <Textarea rows={4} value={f.comentarios} onChange={set("comentarios")} placeholder={EJEMPLO} />
        </Field>
      </div>
      <div className="mt-6 flex flex-col-reverse items-stretch gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted">Te contactamos a {user.email}.</p>
        <button type="submit" disabled={saving} className="h-12 rounded-full bg-green px-8 font-semibold text-white hover:bg-green-600 disabled:opacity-60">
          {saving ? "Enviando…" : "Enviar solicitud"}
        </button>
      </div>
    </form>
  );
}
