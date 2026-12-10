"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShieldCheck, CheckCircle2, Info, MapPin } from "lucide-react";
import { OBRAS, getObra } from "@/lib/data";
import { useQueryParam } from "@/lib/use-query";
import { ObraArt } from "@/components/obra-art";
import { fotoObra } from "@/lib/data";
import { Check, Field, FileDrop, Input, Select, Textarea, isEmail } from "@/components/form/fields";

/**
 * Retiro de obra (documento guía, módulo 3 y reglas de obras): el dueño de la propiedad
 * lo pide con cuenta registrada (contacto, obra y un documento). El administrador decide y oculta la obra.
 */
const vacio = { nombre: "", email: "", telefono: "", relacion: "", obra: "", motivo: "" };

export function RetiroForm() {
  const q = useQueryParam("obra");
  const [f, setF] = useState(vacio);
  const [doc, setDoc] = useState<string>();
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  useEffect(() => { if (q && getObra(q)) setF((x) => ({ ...x, obra: q })); }, [q]); // eslint-disable-line react-hooks/set-state-in-effect
  const set = (k: keyof typeof vacio) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const obra = getObra(f.obra);

  const enviar = (e: React.FormEvent) => {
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
    if (!Object.keys(n).length) setSent(true);
  };

  return (
    <section className="bg-surface py-10 md:py-14">
      <div className="container-page max-w-3xl">
        <h1 className="text-3xl font-extrabold text-navy md:text-4xl">Pedir retiro de una obra</h1>
        <p className="mt-2 text-muted">Si sos dueño o dueña de la propiedad y no querés que la obra figure en ObraMap, completá este formulario. El equipo lo revisa y te responde por email.</p>

        {sent ? (
          <div className="mt-8 rounded-card border border-line bg-white p-8 text-center shadow-card">
            <CheckCircle2 size={48} className="mx-auto text-green" />
            <h2 className="mt-4 text-2xl font-bold text-navy">Recibimos tu pedido</h2>
            <p className="mx-auto mt-2 max-w-md text-muted">Vamos a revisar la documentación de {obra?.direccion}. Si corresponde, la obra deja de mostrarse en el portal. Te avisamos por email a {f.email}.</p>
            <Link href="/obras" className="mx-auto mt-6 flex h-12 w-fit items-center rounded-full bg-green px-8 font-semibold text-white hover:bg-green-600">Volver a obras</Link>
          </div>
        ) : (
          <form onSubmit={enviar} noValidate className="mt-8 rounded-card border border-line bg-white p-6 shadow-card md:p-8">
            <p className="flex gap-2 rounded-xl bg-blue-50 p-3 text-sm text-blue"><Info size={18} className="mt-0.5 shrink-0" /> Necesitás una cuenta registrada para pedir el retiro. Usamos tus datos solo para resolver este pedido.</p>

            <h2 className="mt-6 font-bold text-navy">Obra</h2>
            <Field label="¿Qué obra querés retirar?" error={err.obra} className="mt-3">
              <Select value={f.obra} onChange={set("obra")} invalid={!!err.obra}>
                <option value="">Elegí la obra</option>
                {OBRAS.map((o) => <option key={o.id} value={o.id}>{o.direccion} · {o.localidad}</option>)}
              </Select>
            </Field>
            {obra && (
              <div className="mt-3 flex items-center gap-4 rounded-xl border border-line p-3">
                <ObraArt src={fotoObra(obra.id)} variant={obra.foto} className="h-16 w-24 shrink-0 rounded-lg" />
                <div className="min-w-0 text-sm">
                  <p className="font-semibold text-navy">{obra.direccion}</p>
                  <p className="flex items-center gap-1 text-muted"><MapPin size={14} /> {obra.localidad}, {obra.departamento} · {obra.tipo}</p>
                </div>
              </div>
            )}

            <h2 className="mt-8 font-bold text-navy">Tus datos de contacto</h2>
            <div className="mt-3 grid gap-5 md:grid-cols-2">
              <Field label="Nombre y apellido" error={err.nombre}><Input value={f.nombre} onChange={set("nombre")} invalid={!!err.nombre} autoComplete="name" /></Field>
              <Field label="Relación con la propiedad" error={err.relacion}>
                <Select value={f.relacion} onChange={set("relacion")} invalid={!!err.relacion}>
                  <option value="">Elegí una opción</option>
                  <option>Dueño o dueña</option>
                  <option>Apoderado o apoderada</option>
                  <option>Administración del consorcio</option>
                </Select>
              </Field>
              <Field label="Email" error={err.email}><Input type="email" value={f.email} onChange={set("email")} invalid={!!err.email} autoComplete="email" /></Field>
              <Field label="Teléfono" error={err.telefono}><Input type="tel" value={f.telefono} onChange={set("telefono")} invalid={!!err.telefono} placeholder="261 555 1234" autoComplete="tel" /></Field>
            </div>

            <h2 className="mt-8 font-bold text-navy">Documentación y motivo</h2>
            <div className="mt-3 space-y-5">
              <FileDrop label="Documento que acredite la titularidad" hint="Escritura, boleto, impuesto inmobiliario o poder. Imagen o PDF." file={doc} onChange={setDoc} error={err.doc} />
              <Field label="Motivo (opcional)"><Textarea rows={3} value={f.motivo} onChange={set("motivo")} placeholder="Contanos brevemente por qué querés retirar la obra." /></Field>
              <Check checked={ok} onChange={setOk} error={err.ok}>Declaro que los datos son correctos y que tengo derecho a pedir el retiro de esta obra.</Check>
            </div>

            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-1.5 text-xs text-muted"><ShieldCheck size={14} className="text-green" /> Lo revisa el equipo de ObraMap.</p>
              <button type="submit" className="h-12 rounded-full bg-green px-8 font-semibold text-white hover:bg-green-600">Enviar pedido</button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
