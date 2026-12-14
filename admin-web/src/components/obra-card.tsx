import Link from "next/link";
import { MapPin } from "lucide-react";
import { FavButton } from "./fav-button";
import { type Obra, GRUPOS, grupoDeEtapa, fotoObra } from "@/lib/data";
import { ObraArt } from "./obra-art";

export function EtapaBadge({ etapa }: { etapa: Obra["etapa"] }) {
  const g = GRUPOS[grupoDeEtapa(etapa)];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${g.bg} ${g.text}`}>
      <span className="size-2 rounded-full" style={{ background: g.color }} />
      {etapa}
    </span>
  );
}

/** Tarjeta de obra con los datos públicos (Básico): foto principal, dirección, tipo, etapa y localidad. */
export function ObraCard({ obra }: { obra: Obra }) {
  return (
    <article className="group overflow-hidden rounded-card border border-line bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-float">
      <div className="relative aspect-[16/10] overflow-hidden">
        <ObraArt src={obra.miniaturaUrl ?? fotoObra(obra.id)} variant={obra.foto} enObra={obra.etapa !== "Finalizada"} className="size-full" />
        <FavButton className="absolute right-3 top-3" />
      </div>
      <div className="p-4">
        <div className="mb-2 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue">{obra.tipo}</span>
          <EtapaBadge etapa={obra.etapa} />
        </div>
        <h3 className="font-display text-lg font-semibold text-navy">{obra.direccion}</h3>
        <p className="mt-1 flex items-center gap-1 text-sm text-muted">
          <MapPin size={14} /> {obra.localidad}, {obra.departamento}
        </p>
        <Link href={`/obras/${obra.id}`} className="mt-3 inline-block text-sm font-semibold text-green hover:underline">
          Ver ficha →
        </Link>
      </div>
    </article>
  );
}
