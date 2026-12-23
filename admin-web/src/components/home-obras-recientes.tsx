"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Etapa, Obra, TipoObra } from "@/lib/data";
import { ObraCard } from "@/components/obra-card";

export function HomeObrasRecientes() {
  const [obras, setObras] = useState<Obra[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("v_obras_publicas")
        .select("*")
        .order("actualizado_en", { ascending: false })
        .limit(3);

      if (data) {
        setObras(
          data.map((row) => {
            const tipoNombre = (row.tipo ?? "Casa") as TipoObra;
            return {
              id: row.id ?? "",
              direccion: row.direccion ?? "",
              departamento: (row.departamento ?? "Capital") as Obra["departamento"],
              localidad: row.localidad ?? row.departamento ?? "",
              tipo: tipoNombre,
              etapa: (row.etapa ?? "Estructura") as Etapa,
              actualizada: row.actualizado_en
                ? new Date(row.actualizado_en).toLocaleDateString("es-AR")
                : "",
              x: 50,
              y: 50,
              foto: tipoNombre.toLowerCase().includes("edificio")
                ? "torre"
                : tipoNombre.toLowerCase().includes("casa")
                  ? "casa"
                  : "complejo",
              fotos: row.cantidad_fotos ?? 0,
              miniaturaUrl: row.miniatura_path
                ? supabase.storage.from("fotos-miniaturas").getPublicUrl(row.miniatura_path).data.publicUrl
                : undefined,
            };
          }),
        );
      }
      setLoading(false);
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="grid gap-5 md:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-72 animate-pulse rounded-card border border-line bg-white" />
        ))}
      </div>
    );
  }

  if (obras.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-line bg-white p-10 text-center text-sm text-muted">
        Todavía no hay obras aprobadas publicadas.
      </div>
    );
  }

  return (
    <div className="grid gap-5 md:grid-cols-3">
      {obras.map((o) => (
        <ObraCard key={o.id} obra={o} />
      ))}
    </div>
  );
}
