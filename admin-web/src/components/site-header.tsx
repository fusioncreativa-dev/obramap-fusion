import Link from "next/link";
import { Menu } from "lucide-react";
import { Logo } from "./logo";
import { ButtonLink } from "./ui";

export const NAV = [
  { href: "/obras", label: "Obras" },
  { href: "/observatorio", label: "Observatorio" },
  { href: "/alertas", label: "Alertas" },
  { href: "/directorio", label: "Directorio" },
  { href: "/destacados", label: "Destacados" },
  { href: "/planes", label: "Planes" },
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
        <div className="ml-auto hidden items-center gap-2 lg:flex">
          <Link href="/sumate" className="rounded-full px-3 py-2 text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white">Sumate</Link>
          <span className="h-5 w-px bg-white/20" />
          <Link href="/ingresar" className="rounded-full px-4 py-2 text-sm font-semibold hover:bg-white/10">Ingresar</Link>
          <ButtonLink href="/registro" size="sm">Crear cuenta</ButtonLink>
        </div>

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
            <div className="mt-5 grid grid-cols-2 gap-3">
              <ButtonLink href="/ingresar" variant="light">Ingresar</ButtonLink>
              <ButtonLink href="/registro">Crear cuenta</ButtonLink>
            </div>
          </div>
        </details>
      </div>
    </header>
  );
}

