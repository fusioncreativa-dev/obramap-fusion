import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText, Info } from "lucide-react";

/**
 * Textos legales (documento guía, reglas de legales): términos y condiciones, política de privacidad
 * y consentimiento al registrarse. Los redacta Fusion Apps y el cliente los edita desde un campo
 * del administrador web. Acá va un texto de muestra con la estructura.
 */
const DOCS = {
  terminos: {
    t: "Términos y condiciones",
    secciones: [
      ["Qué es ObraMap", "ObraMap es una plataforma de Inversiones Mendoza para consultar obras y desarrollos relevados en la vía pública, con fines informativos y comerciales."],
      ["Cuentas y acceso", "Para usar algunas funciones necesitás una cuenta. Sos responsable de los datos que cargás y de mantener tu contraseña segura. Podemos suspender o bloquear cuentas que no cumplan estos términos."],
      ["Planes y pagos", "Los planes Plus y Premium se cobran por mes con Mercado Pago, sin permanencia. Los cambios de plan rigen desde el siguiente cobro, sin prorrateo. Al darte de baja conservás el plan hasta el final del período pagado."],
      ["Información de las obras", "Los datos se obtienen de relevamientos en la vía pública y se publican después de una revisión. No equivalen a permisos municipales ni garantizan la exactitud de cada dato."],
      ["Retiro de obras", "El dueño de una propiedad puede pedir el retiro de una obra desde el formulario del portal. El equipo revisa la documentación y decide."],
      ["Consultas", "Por consultas sobre estos términos escribinos desde Mi cuenta o por los canales de contacto de Inversiones Mendoza."],
    ],
  },
  privacidad: {
    t: "Política de privacidad",
    secciones: [
      ["Datos que recopilamos", "Datos de registro (nombre, email, teléfono), datos profesionales o de la empresa, documentación para la verificación y datos de uso del portal."],
      ["Para qué los usamos", "Para darte acceso, verificar tu cuenta, enviarte los emails del sistema (resumen mensual, alertas, recibos y avisos) y mejorar el servicio."],
      ["Datos públicos", "Si tenés un perfil en el Directorio, se muestran tu nombre, profesión, zona y botón de contacto. El resto de tus datos no se publica."],
      ["Con quién los compartimos", "Con proveedores necesarios para operar (pagos y envío de emails). No vendemos tus datos."],
      ["Tus derechos", "Podés acceder, corregir o pedir la eliminación de tus datos desde Mi cuenta o escribiéndonos, según la Ley 25.326 de Protección de Datos Personales."],
    ],
  },
  consentimiento: {
    t: "Consentimiento al registrarse",
    secciones: [
      ["Qué aceptás", "Al crear tu cuenta aceptás los Términos y condiciones y la Política de privacidad de ObraMap."],
      ["Uso de tus datos", "Autorizás el tratamiento de tus datos para gestionar tu cuenta, verificar tu identidad o matrícula y enviarte los emails del sistema."],
      ["Perfil público", "Si te registrás como profesional, empresa u organismo, autorizás que los datos de tu perfil se muestren en el Directorio según tu plan."],
      ["Revocación", "Podés retirar tu consentimiento y dar de baja tu cuenta cuando quieras desde Mi cuenta."],
    ],
  },
} as const;

type Doc = keyof typeof DOCS;

export function generateStaticParams() {
  return Object.keys(DOCS).map((doc) => ({ doc }));
}

export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }): Promise<Metadata> {
  const { doc } = await params;
  return { title: `${DOCS[doc as Doc]?.t ?? "Legales"} · ObraMap` };
}

export default async function LegalPage({ params }: { params: Promise<{ doc: string }> }) {
  const { doc } = await params;
  const d = DOCS[doc as Doc];
  if (!d) notFound();
  return (
    <section className="bg-surface py-10 md:py-14">
      <div className="container-page grid gap-8 lg:grid-cols-[16rem_1fr]">
        <nav aria-label="Textos legales" className="lg:sticky lg:top-24 lg:self-start">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-green">Legales</p>
          <ul className="flex gap-2 overflow-x-auto lg:flex-col">
            {(Object.keys(DOCS) as Doc[]).map((k) => (
              <li key={k}>
                <Link href={`/legales/${k}`} aria-current={k === doc ? "page" : undefined}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold ${k === doc ? "bg-navy text-white" : "bg-white text-navy hover:bg-blue-50"}`}>
                  <FileText size={16} /> {DOCS[k].t}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <article className="rounded-card border border-line bg-white p-6 shadow-card md:p-10">
          <h1 className="text-3xl font-extrabold text-navy">{d.t}</h1>
          <p className="mt-2 text-sm text-muted">Última actualización: 4 de diciembre de 2026</p>
          <p className="mt-5 flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-[#8a6400]"><Info size={18} className="mt-0.5 shrink-0" /> Texto de muestra. El texto final lo redacta Fusion Apps y se edita desde el administrador web.</p>
          <div className="mt-8 space-y-7">
            {d.secciones.map(([h, p], i) => (
              <section key={h}>
                <h2 className="text-lg font-bold text-navy">{i + 1}. {h}</h2>
                <p className="mt-2 leading-relaxed text-ink">{p}</p>
              </section>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
