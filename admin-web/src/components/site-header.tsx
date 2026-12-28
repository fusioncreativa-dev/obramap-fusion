import Link from "next/link";
import { Menu } from "lucide-react";
import { Logo } from "./logo";
import { HeaderAuth } from "./header-auth";

export const NAV = [
  { href: "/obras", label: "Obras" },
  { href: "/observatorio", label: "Observatorio" },
  { href: "/alertas", label: "Alertas" },
  { href: "/directorio", label: "Directorio" },
  { href: "/destacados", label: "Destacados" },
  { href: "/planes", label: "Planes" },
  { href: "/home-v2", label: "Home v2" },
];

/** Menú superior (documento guía, módulo 1): todas las secciones, ingreso, registro y planes. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-navy text-white">
      <div className="container-page flex h-16 items-center gap-6">
        <Logo variant="light" />
        <nav aria-label="Principal" className="hidden flex-1 items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-full px-3 py-2 text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white">
              {n.label}
            </Link>
          ))}
        </nav>
        <HeaderAuth />

        {/* Celular: menú desplegable sin JavaScript */}
        <details className="group ml-auto lg:hidden">
          <summary className="flex size-10 cursor-pointer list-none items-center justify-center rounded-full hover:bg-white/10" aria-label="Abrir menú">
            <Menu />
          </summary>
          <div className="absolute inset-x-0 top-16 border-t border-white/10 bg-navy px-4 pb-6 pt-2 shadow-float">
            <nav aria-label="Principal celular" className="flex flex-col">
              {NAV.map((n) => (
                <Link key={n.href} href={n.href} className="border-b border-white/10 py-3.5 font-medium">{n.label}</Link>
              ))}
              <Link href="/sumate" className="border-b border-white/10 py-3.5 font-medium text-green">Sumate</Link>
            </nav>
            <HeaderAuth mobile />
          </div>
        </details>
      </div>
    </header>
  );
}

