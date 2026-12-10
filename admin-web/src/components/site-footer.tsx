import Link from "next/link";
import { Logo } from "./logo";

const COLS = [
  { t: "Explorar", l: [["Mapa de obras", "/obras"], ["Observatorio", "/observatorio"], ["Destacados", "/destacados"], ["Directorio", "/directorio"], ["Mi cuenta", "/mi-cuenta"]] },
  { t: "Para empresas", l: [["Sumate: profesionales, desarrolladores y organismos", "/sumate"], ["Campañas en Meta Ads", "/meta-ads"], ["Planes", "/planes"]] },
  { t: "Ayuda y legales", l: [["Pedir retiro de una obra", "/retiro"], ["Términos y condiciones", "/legales/terminos"], ["Política de privacidad", "/legales/privacidad"], ["Consentimiento", "/legales/consentimiento"]] },
];

export function SiteFooter() {
  return (
    <footer className="bg-navy text-white">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.3fr_repeat(3,1fr)]">
        <div>
          <Logo variant="light" size="lg" />
          <p className="mt-4 max-w-xs text-sm text-white/70">Donde las obras se convierten en oportunidades. Una plataforma de Inversiones Mendoza.</p>
        </div>
        {COLS.map((c) => (
          <div key={c.t}>
            <p className="mb-3 font-display text-sm font-semibold text-green">{c.t}</p>
            <ul className="space-y-2.5 text-sm text-white/80">
              {c.l.map(([label, href]) => (
                <li key={href}><Link href={href} className="hover:text-white">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <p className="container-page py-5 text-xs text-white/60">
          © 2026 ObraMap · Las estadísticas se calculan solo con las obras relevadas en la plataforma; no equivalen al total de obras ni permisos municipales.
        </p>
      </div>
    </footer>
  );
}
