"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShieldCheck, CheckCircle2, Info, MapPin } from "lucide-react";
import { useQueryParam } from "@/lib/use-query";
import { createClient } from "@/lib/supabase/client";
import { ObraArt } from "@/components/obra-art";
import { Check, Field, FileDrop, Input, Select, Textarea, isEmail } from "@/components/form/fields";

type ObraOpcion = {
  id: string;
  direccion: string;
  localidad: string;
  departamento: string;
  tipo: string;
  foto: "casa" | "torre" | "complejo";
  miniaturaUrl?: string;
};

const vacio = { nombre: "", email: "", telefono: "", relacion: "", obra: "", motivo: "" };

export function RetiroForm() {
  const q = useQueryParam("obra");
  const [obras, setObras] = useState<ObraOpcion[]>([]);
  const [loadingObras, setLoadingObras] = useState(true);
  const [f, setF] = useState(vacio);
  const [doc, setDoc] = useState<string>();
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sentCodigo, setSentCodigo] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const [obrasRes, authRes] = await Promise.all([
        supabase
          .from("v_obras_publicas")
          .select("id, direccion, localidad, departamento, tipo, miniatura_path")
          .order("actualizado_en", { ascending: false }),
        supabase.auth.getUser(),
      ]);

      if (obrasRes.data) {
        setObras(
          obrasRes.data.map((row) => {
            const tipoNombre = row.tipo ?? "Casa";
            return {
              id: row.id ?? "",
              direccion: row.direccion ?? "",
              localidad: row.localidad ?? row.departamento ?? "",
              departamento: row.departamento ?? "",
              tipo: tipoNombre,
              foto: tipoNombre.toLowerCase().includes("edificio")
                ? "torre"
                : tipoNombre.toLowerCase().includes("casa")
                  ? "casa"
                  : "complejo",
              miniaturaUrl: row.miniatura_path
                ? supabase.storage.from("fotos-miniaturas").getPublicUrl(row.miniatura_path).data.publicUrl
                : undefined,
            };
          }),
        );
      }

      if (authRes.data.user?.email) {
        setF((prev) => ({
          ...prev,
          email: prev.email || authRes.data.user?.email || "",
          nombre: prev.nombre || (authRes.data.user?.user_metadata?.full_name as string | undefined) || "",
        }));
      }

      setLoadingObras(false);
    };
    load();
  }, []);

  useEffect(() => {
    if (q && obras.some((o) => o.id === q)) {
      setF((x) => ({ ...x, obra: q }));
    }
  }, [q, obras]);

  const set =
    (k: keyof typeof vacio) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setF({ ...f, [k]: e.target.value });

  const obra = obras.find((o) => o.id === f.obra);

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    const n: Record<string, string> = {};
    if (!f.nombre.trim()) n.nombre = "Completá tu nombre.";
    if (!isEmail(f.email)) n.email = "Ingresá un email válido.";
    if (f.telefono.replace(/\D/g, "").length < 8) n.telefono = "Ingresá un teléfono válido.";
    if (!f.relacion) n.relacion = "Elegí una opción.";
    if (!f.obra) n.obra = "Elegí la obra.";
    if (!doc) n.doc = "Adjuntá un documento que acredite la titularidad.";
    if (!ok) n.ok = "Necesitamos que confirmes los datos.";
    setErr(n);
    if (Object.keys(n).length) return;

    setSending(true);
    const res = await fetch("/api/solicitudes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clase: "retiro",
        obraId: f.obra,
        obraLabel: obra ? `${obra.direccion} · ${obra.localidad}` : f.obra,
        nombre: f.nombre.trim(),
        email: f.email.trim(),
        telefono: f.telefono.trim(),
        relacion: f.relacion,
        motivo: `${f.motivo.trim()}${doc ? ` (Documento adjunto: ${doc})` : ""}`.trim(),
      }),
    });
    const json = await res.json().catch(() => ({}));
    setSending(false);

    if (!res.ok) {
      setErr({ form: json.error ?? "No se pudo enviar tu pedido. Intentá nuevamente." });
      return;
    }

    setSentCodigo(json.codigo ?? null);
    setSent(true);
  };

  return (
    <section className="bg-surface py-10 md:py-14">
      <div className="container-page max-w-3xl">
        <h1 className="text-3xl font-extrabold text-navy md:text-4xl">Pedir retiro de una obra</h1>
        <p className="mt-2 text-muted">
          Si sos dueño o dueña de la propiedad y no querés que la obra figure en ObraMap, completá este formulario. El equipo lo revisa y te responde por email.
        </p>

        {sent ? (
          <div className="mt-8 rounded-card border border-line bg-white p-8 text-center shadow-card">
            <CheckCircle2 size={48} className="mx-auto text-green" />
            <h2 className="mt-4 text-2xl font-bold text-navy">Recibimos tu pedido</h2>
            {sentCodigo && (
              <p className="mt-2 text-sm font-semibold text-blue">Código: {sentCodigo}</p>
            )}
            <p className="mx-auto mt-2 max-w-md text-muted">
              Vamos a revisar la documentación de {obra?.direccion}. Si corresponde, la obra deja de mostrarse en el portal. Te avisamos por email a {f.email}.
            </p>
            <Link
              href="/obras"
              className="mx-auto mt-6 flex h-12 w-fit items-center rounded-full bg-green px-8 font-semibold text-white hover:bg-green-600"
            >
              Volver a obras
            </Link>
          </div>
        ) : (
          <form onSubmit={enviar} noValidate className="mt-8 rounded-card border border-line bg-white p-6 shadow-card md:p-8">
            <p className="flex gap-2 rounded-xl bg-blue-50 p-3 text-sm text-blue">
              <Info size={18} className="mt-0.5 shrink-0" /> Usamos tus datos solo para resolver este pedido y enviarte la confirmación por email.
            </p>

            {err.form && (
              <p role="alert" className="mt-4 rounded-xl bg-danger/10 px-4 py-3 text-sm font-medium text-danger">
                {err.form}
              </p>
            )}

            <h2 className="mt-6 font-bold text-navy">Obra</h2>
            <Field label="¿Qué obra querés retirar?" error={err.obra} className="mt-3">
              <Select value={f.obra} onChange={set("obra")} invalid={!!err.obra} disabled={loadingObras}>
                <option value="">{loadingObras ? "Cargando obras…" : "Elegí la obra"}</option>
                {obras.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.direccion} · {o.localidad}
                  </option>
                ))}
              </Select>
            </Field>
            {obra && (
              <div className="mt-3 flex items-center gap-4 rounded-xl border border-line p-3">
                <ObraArt src={obra.miniaturaUrl} variant={obra.foto} className="h-16 w-24 shrink-0 rounded-lg" />
                <div className="min-w-0 text-sm">
                  <p className="font-semibold text-navy">{obra.direccion}</p>
                  <p className="flex items-center gap-1 text-muted">
                    <MapPin size={14} /> {obra.localidad}, {obra.departamento} · {obra.tipo}
                  </p>
                </div>
              </div>
            )}

            <h2 className="mt-8 font-bold text-navy">Tus datos de contacto</h2>
            <div className="mt-3 grid gap-5 md:grid-cols-2">
              <Field label="Nombre y apellido" error={err.nombre}>
                <Input value={f.nombre} onChange={set("nombre")} invalid={!!err.nombre} autoComplete="name" />
              </Field>
              <Field label="Relación con la propiedad" error={err.relacion}>
                <Select value={f.relacion} onChange={set("relacion")} invalid={!!err.relacion}>
                  <option value="">Elegí una opción</option>
                  <option>Dueño o dueña</option>
                  <option>Apoderado o apoderada</option>
                  <option>Administración del consorcio</option>
                </Select>
              </Field>
              <Field label="Email" error={err.email}>
                <Input type="email" value={f.email} onChange={set("email")} invalid={!!err.email} autoComplete="email" />
              </Field>
              <Field label="Teléfono" error={err.telefono}>
                <Input type="tel" value={f.telefono} onChange={set("telefono")} invalid={!!err.telefono} placeholder="261 555 1234" autoComplete="tel" />
              </Field>
            </div>

            <h2 className="mt-8 font-bold text-navy">Documentación y motivo</h2>
            <div className="mt-3 space-y-5">
              <FileDrop
                label="Comprobante de titularidad"
                file={doc}
                onChange={setDoc}
                error={err.doc}
                hint="Escritura, boleto, impuesto inmobiliario o poder (PDF, JPG o PNG)."
              />
              <Field label="Motivo o comentarios (opcional)">
                <Textarea value={f.motivo} onChange={set("motivo")} placeholder="Contanos por qué pedís retirar esta obra…" />
              </Field>
              <Check checked={ok} onChange={setOk} error={err.ok}>
                Declaro que los datos enviados son verdaderos y autorizo al equipo de ObraMap a contactarme para verificar esta solicitud.
              </Check>
            </div>

            <button
              disabled={sending}
              className="mt-8 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-green font-semibold text-white transition hover:bg-green-600 disabled:opacity-60"
            >
              <ShieldCheck size={18} />
              {sending ? "Enviando pedido…" : "Enviar pedido de retiro"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
