"use client";

import { useEffect, useState } from "react";
import { EyeOff, ImagePlus, Sparkles, Star } from "lucide-react";
import { MAX_FOTOS } from "@admin/lib/data";
import { FotoBlurModal } from "@/components/foto-blur-modal";
import { createClient } from "@/lib/supabase/client";

type FotoRow = {
  id: string;
  obraId: string;
  storagePath: string;
  miniaturaPath: string | null;
  url: string;
  orden: number;
  esPrincipal: boolean;
};

async function generarMiniatura(file: File, maxPx = 400): Promise<Blob> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxPx / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => resolve(blob ?? file), "image/jpeg", 0.82);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export function ObraFotosEditor({
  obraId,
  avanceId = null,
  maxFotos = MAX_FOTOS,
  onChanged,
  onSuccess,
  onError,
}: {
  obraId: string;
  avanceId?: string | null;
  maxFotos?: number;
  onChanged?: (mainThumbUrl: string | null) => void;
  onSuccess?: (msg: string) => void;
  onError?: (msg: string) => void;
}) {
  const [fotos, setFotos] = useState<FotoRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [blurFoto, setBlurFoto] = useState<FotoRow | null>(null);

  const loadFotos = async () => {
    const supabase = createClient();
    let q = supabase
      .from("fotos")
      .select("id, obra_id, storage_path, miniatura_path, orden, es_principal")
      .eq("obra_id", obraId)
      .eq("visible", true)
      .is("reemplazada_por", null)
      .order("orden", { ascending: true });

    q = avanceId ? q.eq("avance_id", avanceId) : q.is("avance_id", null);

    const { data, error } = await q;
    if (error) {
      onError?.(`Error al cargar fotos: ${error.message}`);
      setLoading(false);
      return;
    }

    const mapped: FotoRow[] = (data ?? []).map((f) => ({
      id: f.id,
      obraId: f.obra_id,
      storagePath: f.storage_path,
      miniaturaPath: f.miniatura_path,
      url: f.miniatura_path
        ? supabase.storage.from("fotos-miniaturas").getPublicUrl(f.miniatura_path).data.publicUrl
        : "/img/obras/1040.jpg",
      orden: f.orden,
      esPrincipal: f.es_principal,
    }));
    setFotos(mapped);
    setLoading(false);
    const principal = mapped.find((x) => x.esPrincipal) ?? mapped[0];
    onChanged?.(principal?.url ?? null);
  };

  useEffect(() => {
    loadFotos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [obraId, avanceId]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!selected.length) return;

    const cupo = maxFotos - fotos.length;
    if (cupo <= 0) {
      onError?.(`Ya hay ${maxFotos} fotos cargadas (tope máximo).`);
      return;
    }

    setUploading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setUploading(false);
      onError?.("Sesión expirada.");
      return;
    }

    const toUpload = selected.slice(0, cupo);
    for (let i = 0; i < toUpload.length; i++) {
      const file = toUpload[i];
      const fotoId = crypto.randomUUID();
      const path = `${obraId}/${fotoId}.jpg`;

      const { error: upErr } = await supabase.storage
        .from("fotos-obras")
        .upload(path, file, { contentType: file.type || "image/jpeg", upsert: false });

      if (upErr) {
        onError?.(`Error al subir ${file.name}: ${upErr.message}`);
        continue;
      }

      const miniBlob = await generarMiniatura(file);
      const { error: miniErr } = await supabase.storage
        .from("fotos-miniaturas")
        .upload(path, miniBlob, { contentType: "image/jpeg", upsert: false });

      const { error: insErr } = await supabase.from("fotos").insert({
        id: fotoId,
        obra_id: obraId,
        avance_id: avanceId,
        storage_path: path,
        miniatura_path: miniErr ? null : path,
        orden: fotos.length + i,
        es_principal: fotos.length === 0 && i === 0,
        bytes: file.size,
        subida_por: user.id,
      });

      if (insErr) {
        onError?.(`Error al registrar foto: ${insErr.message}`);
      }
    }

    setUploading(false);
    await loadFotos();
    onSuccess?.("Foto(s) agregada(s) correctamente");
  };

  const hacerPrincipal = async (f: FotoRow) => {
    const supabase = createClient();
    await supabase.from("fotos").update({ es_principal: false }).eq("obra_id", obraId).eq("es_principal", true);
    const { error } = await supabase.from("fotos").update({ es_principal: true }).eq("id", f.id);
    if (error) {
      onError?.(`Error: ${error.message}`);
      return;
    }
    await loadFotos();
    onSuccess?.("Foto principal actualizada");
  };

  const ocultar = async (f: FotoRow) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("fotos")
      .update({ visible: false, es_principal: false })
      .eq("id", f.id);
    if (error) {
      onError?.(`Error: ${error.message}`);
      return;
    }
    await loadFotos();
    onSuccess?.("Foto quitada del portal (conservada en historial)");
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          Fotos vigentes ({fotos.length} de {maxFotos})
        </p>
        {fotos.length < maxFotos && (
          <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-white px-3 text-xs font-semibold text-navy hover:bg-surface">
            <ImagePlus size={14} className="text-green" />
            {uploading ? "Subiendo…" : "Agregar foto"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={uploading}
              onChange={handleUpload}
              className="sr-only"
            />
          </label>
        )}
      </div>

      {loading ? (
        <p className="text-xs text-muted">Cargando fotos…</p>
      ) : fotos.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line bg-surface p-4 text-center text-xs text-muted">
          Sin fotos cargadas todavía.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {fotos.map((f) => (
            <div
              key={f.id}
              className={`overflow-hidden rounded-xl border bg-white ${
                f.esPrincipal ? "border-green ring-2 ring-green/30" : "border-line"
              }`}
            >
              <div className="relative aspect-[4/3] bg-surface">
                <img src={f.url} alt="" className="size-full object-cover" />
                {f.esPrincipal && (
                  <span className="absolute left-1.5 top-1.5 flex items-center gap-1 rounded-full bg-green px-2 py-0.5 text-[10px] font-bold text-white">
                    <Star size={10} fill="currentColor" /> Principal
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-1 p-1">
                <button
                  type="button"
                  title="Difuminar patentes o rostros"
                  onClick={() => setBlurFoto(f)}
                  className="inline-flex h-7 items-center gap-1 rounded-full px-2 text-[11px] font-semibold text-blue hover:bg-blue-50"
                >
                  <Sparkles size={13} /> Difuminar
                </button>
                <div className="flex items-center">
                  {!f.esPrincipal && !avanceId && (
                    <button
                      type="button"
                      title="Hacer principal"
                      onClick={() => hacerPrincipal(f)}
                      className="flex size-7 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-green"
                    >
                      <Star size={13} />
                    </button>
                  )}
                  <button
                    type="button"
                    title="Quitar del portal"
                    onClick={() => ocultar(f)}
                    className="flex size-7 items-center justify-center rounded-full text-muted hover:bg-[#fdeaea] hover:text-danger"
                  >
                    <EyeOff size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <FotoBlurModal
        open={!!blurFoto}
        foto={
          blurFoto
            ? {
                id: blurFoto.id,
                obraId: blurFoto.obraId,
                storagePath: blurFoto.storagePath,
                miniaturaPath: blurFoto.miniaturaPath,
              }
            : null
        }
        onClose={() => setBlurFoto(null)}
        onError={(msg) => onError?.(msg)}
        onSaved={async () => {
          setBlurFoto(null);
          await loadFotos();
          onSuccess?.("Nueva versión difuminada guardada (original conservada)");
        }}
      />
    </div>
  );
}
