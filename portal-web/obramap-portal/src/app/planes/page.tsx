import type { Metadata } from "next";
import { Check, Minus, ShieldCheck, CreditCard, Receipt, RefreshCw, UserRound, HardHat, Building2, Landmark, ChevronDown } from "lucide-react";
import { PlanCards } from "@/components/plan-cards";
import { ButtonLink, SectionHeading } from "@/components/ui";

export const metadata: Metadata = { title: "Planes y suscripción · ObraMap" };

/** Comparativa de planes del documento guía (módulo 13). true = incluido, false = no, texto = detalle. */
const FILAS: { f: string; b: boolean | string; p: boolean | string; pr: boolean | string }[] = [
  { f: "Mapa de obras y datos básicos de la ficha", b: true, p: true, pr: true },
  { f: "Favoritos y resumen por email de obras nuevas", b: "Resumen mensual", p: true, pr: true },
  { f: "Ficha completa: fotos, bitácora, profesional y empresa", b: false, p: true, pr: true },
  { f: "Observatorio de la construcción", b: "Indicadores generales", p: "Completo, con gráficos", pr: "Completo, con gráficos" },
  { f: "Alertas por zona", b: false, p: true, pr: true },
  { f: "Perfil verificado en el directorio de profesionales, con WhatsApp", b: false, p: true, pr: true },
  { f: "Solicitud de campañas en Meta Ads (cotización aparte)", b: false, p: true, pr: true },
  { f: "Herramientas de desarrollador: reclamar obras y cargar información comercial", b: false, p: false, pr: true },
  { f: "Desarrollo destacado", b: false, p: false, pr: "1 activo" },
];

const PERFILES = [
  { icon: UserRound, t: "Inversores y público general", d: "Seguí obras con la ficha completa y recibí alertas de tu zona.", plan: "Plus" },
  { icon: HardHat, t: "Profesionales", d: "Arquitectos, ingenieros, MMO, agrimensores y escribanos: perfil verificado con contacto por WhatsApp.", plan: "Plus" },
  { icon: Building2, t: "Empresas desarrolladoras", d: "Reclamá tus obras, cargá unidades y precios, y destacá tu desarrollo.", plan: "Premium" },
  { icon: Landmark, t: "Organismos", d: "Figuran siempre en el directorio, con cualquier plan, incluso Básico.", plan: "Básico" },
];

const FAQ = [
  ["¿Hay permanencia mínima?", "No. El cobro es mensual y podés dar de baja cuando quieras desde Mi cuenta. Conservás tu plan hasta el final del período pagado y después pasás a Básico."],
  ["¿Puedo cambiar de plan?", "Sí, desde Mi cuenta → Plan y recibos. El cambio rige desde el siguiente cobro, sin prorrateo."],
  ["¿Cómo se paga?", "Con Mercado Pago, en un cobro mensual automático. Cada mes tenés tu recibo digital en Mi cuenta."],
  ["¿Qué pasa si se rechaza un pago?", "Te avisamos por email y Mercado Pago reintenta el cobro. Si no se logra, tu cuenta pasa a Básico y no perdés tus favoritos."],
  ["¿Puedo contratar un plan desde la app?", "No. La app es solo para relevadores. Los planes se contratan, cambian y cancelan desde este portal."],
  ["¿La campaña de Meta Ads está incluida?", "Con Plus y Premium podés enviar la solicitud. Los honorarios de gestión y el presupuesto de pauta se cotizan aparte."],
];

const Cell = ({ v }: { v: boolean | string }) =>
  v === true ? <Check size={20} className="mx-auto text-green" aria-label="Incluido" />
  : v === false ? <Minus size={18} className="mx-auto text-line" aria-label="No incluido" />
  : <span className="text-sm font-medium text-navy">{v}</span>;

export default function PlanesPage() {
  return (
    <>
      <section className="bg-brand-gradient text-white">
        <div className="container-page py-14 text-center md:py-20">
          <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-tight text-balance md:text-5xl">Elegí el plan que se ajusta a tu trabajo</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-white/80">Cualquier cuenta puede contratar cualquier plan. Sin permanencia, con cobro mensual por Mercado Pago.</p>
          <ul className="mt-7 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-white/85">
            {[[ShieldCheck, "Sin permanencia"], [CreditCard, "Mercado Pago"], [Receipt, "Recibo digital mensual"], [RefreshCw, "Cambiás de plan cuando quieras"]].map(([I, t]) => {
              const Icon = I as typeof ShieldCheck;
              return <li key={t as string} className="flex items-center gap-2"><Icon size={16} className="text-green" /> {t as string}</li>;
            })}
          </ul>
        </div>
      </section>

      <section className="container-page -mt-8 pb-16 md:-mt-10">
        <PlanCards />
        <p className="mt-4 text-center text-xs text-muted">Precios finales en pesos argentinos, por mes.</p>
      </section>

      {/* Comparativa */}
      <section className="bg-surface py-16">
        <div className="container-page">
          <SectionHeading eyebrow="Comparativa" title="Qué incluye cada plan" />
          <div className="overflow-x-auto rounded-card border border-line bg-white shadow-card">
            <table className="w-full min-w-[40rem] text-left">
              <thead>
                <tr className="border-b border-line">
                  <th className="p-4 text-sm font-semibold text-muted">Función</th>
                  {[["Básico", "$0"], ["Plus", "$79.000"], ["Premium", "$119.000"]].map(([n, pr]) => (
                    <th key={n} className={`w-40 p-4 text-center ${n === "Premium" ? "bg-navy text-white" : ""}`}>
                      <span className="block font-display font-semibold">{n}</span>
                      <span className={`text-xs whitespace-nowrap ${n === "Premium" ? "text-white/70" : "text-muted"}`}>{pr} / mes</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {FILAS.map((r) => (
                  <tr key={r.f} className="border-b border-line last:border-0">
                    <td className="p-4 text-[15px] text-ink">{r.f}</td>
                    <td className="p-4 text-center"><Cell v={r.b} /></td>
                    <td className="p-4 text-center"><Cell v={r.p} /></td>
                    <td className="bg-blue-50/50 p-4 text-center"><Cell v={r.pr} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Por perfil */}
      <section className="container-page py-16">
        <SectionHeading eyebrow="¿Cuál me conviene?" title="Según cómo uses ObraMap" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PERFILES.map(({ icon: Icon, t, d, plan }) => (
            <div key={t} className="flex flex-col rounded-card border border-line bg-white p-5 shadow-card">
              <span className="flex size-11 items-center justify-center rounded-xl bg-green-50 text-green"><Icon size={22} /></span>
              <p className="mt-4 font-display font-semibold text-navy">{t}</p>
              <p className="mt-1 flex-1 text-sm text-muted">{d}</p>
              <p className="mt-4 text-sm">Recomendado: <strong className="text-navy">{plan}</strong></p>
            </div>
          ))}
        </div>
      </section>

      {/* Preguntas frecuentes */}
      <section className="bg-surface py-16">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_2fr]">
          <div className="self-start lg:sticky lg:top-24"><SectionHeading eyebrow="Preguntas frecuentes" title="Sobre la suscripción" subtitle="¿Te quedó alguna duda? Escribinos desde Contacto." /></div>
          <div className="space-y-3">
            {FAQ.map(([q, a], i) => (
              <details key={q} open={i === 0} className="group rounded-card border border-line bg-white p-5 shadow-card">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-navy">
                  {q}
                  <ChevronDown size={18} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="flex flex-col items-center gap-5 rounded-[1.5rem] bg-navy p-8 text-center text-white md:p-12">
          <h2 className="max-w-2xl text-2xl font-bold md:text-3xl">Empezá gratis y pasate a Plus cuando lo necesites</h2>
          <div className="flex flex-wrap justify-center gap-3">
            <ButtonLink href="/registro" size="lg">Crear cuenta gratis</ButtonLink>
            <ButtonLink href="/obras" variant="light" size="lg">Explorar obras</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
