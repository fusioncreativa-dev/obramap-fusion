import Link from "next/link";
import { ArrowLeft, Compass, MapPin } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <SiteHeader />
      <main className="container-page flex flex-1 items-center justify-center py-16">
        <div className="w-full max-w-lg rounded-[1.75rem] border border-line bg-white p-8 text-center shadow-card md:p-12">
          <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-blue-50 text-blue">
            <Compass size={34} />
          </div>
          <p className="mt-5 text-xs font-bold uppercase tracking-widest text-green">Error 404</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-navy md:text-4xl">
            No encontramos esta página
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted md:text-base">
            Puede que el enlace esté desactualizado, que la obra ya no esté disponible o que la dirección tenga un error.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-green px-6 font-semibold text-white transition hover:bg-green-600"
            >
              <ArrowLeft size={18} /> Ir al inicio
            </Link>
            <Link
              href="/obras"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-navy px-6 font-semibold text-navy transition hover:bg-blue-50"
            >
              <MapPin size={18} /> Explorar obras
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
