"use client";

import { useEffect, useRef, useState } from "react";
import { Eraser, Sparkles, Undo2 } from "lucide-react";
import { Button } from "@admin/components/ui";
import { Modal } from "@admin/components/admin-ui";
import { createClient } from "@/lib/supabase/client";

type Rect = { x: number; y: number; w: number; h: number };
type Modo = "blur" | "pixel";

async function blobToCanvasImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo cargar la imagen"));
    };
    img.src = url;
  });
}

function drawBlurredRegions(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  rects: Rect[],
  modo: Modo,
  previewRect?: Rect | null,
) {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  for (const r of rects) {
    const rx = Math.max(0, Math.round(r.w < 0 ? r.x + r.w : r.x));
    const ry = Math.max(0, Math.round(r.h < 0 ? r.y + r.h : r.y));
    const rw = Math.min(width - rx, Math.round(Math.abs(r.w)));
    const rh = Math.min(height - ry, Math.round(Math.abs(r.h)));
    if (rw < 4 || rh < 4) continue;

    if (modo === "blur") {
      ctx.save();
      ctx.beginPath();
      ctx.rect(rx, ry, rw, rh);
      ctx.clip();
      ctx.filter = "blur(14px)";
      ctx.drawImage(img, 0, 0, width, height);
      ctx.restore();
    } else {
      const block = Math.max(8, Math.round(Math.min(rw, rh) / 5));
      const tmp = document.createElement("canvas");
      tmp.width = Math.max(1, Math.round(rw / block));
      tmp.height = Math.max(1, Math.round(rh / block));
      const tctx = tmp.getContext("2d");
      if (tctx) {
        tctx.drawImage(img, (rx / width) * img.width, (ry / height) * img.height, (rw / width) * img.width, (rh / height) * img.height, 0, 0, tmp.width, tmp.height);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tmp, 0, 0, tmp.width, tmp.height, rx, ry, rw, rh);
        ctx.restore();
      }
    }
  }

  if (previewRect) {
    ctx.save();
    ctx.strokeStyle = "#07b231";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(previewRect.x, previewRect.y, previewRect.w, previewRect.h);
    ctx.restore();
  }
}

export function FotoBlurModal({
  open,
  foto,
  onClose,
  onSaved,
  onError,
}: {
  open: boolean;
  foto: { id: string; obraId: string; storagePath: string; miniaturaPath: string | null } | null;
  onClose: () => void;
  onSaved: (nuevo: { id: string; storagePath: string; miniaturaPath: string | null; url: string }) => void;
  onError: (msg: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [rects, setRects] = useState<Rect[]>([]);
  const [drawing, setDrawing] = useState<Rect | null>(null);
  const [modo, setModo] = useState<Modo>("blur");
  const [loadingImg, setLoadingImg] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !foto) return;
    let active = true;
    setImgEl(null);
    setRects([]);
    setDrawing(null);
    setLoadingImg(true);

    const load = async () => {
      const supabase = createClient();
      let blob: Blob | null = null;
      const fullRes = await supabase.storage.from("fotos-obras").download(foto.storagePath);
      if (fullRes.data) {
        blob = fullRes.data;
      } else if (foto.miniaturaPath) {
        const miniRes = await supabase.storage.from("fotos-miniaturas").download(foto.miniaturaPath);
        blob = miniRes.data;
      }

      if (!active) return;
      if (!blob) {
        setLoadingImg(false);
        onError("No se pudo descargar la imagen original desde Storage.");
        return;
      }

      try {
        const img = await blobToCanvasImage(blob);
        if (!active) return;
        setImgEl(img);
      } catch {
        onError("Error al decodificar la imagen.");
      } finally {
        if (active) setLoadingImg(false);
      }
    };

    load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, foto?.id]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imgEl) return;
    const maxW = 1200;
    const scale = Math.min(1, maxW / imgEl.width);
    const targetW = Math.round(imgEl.width * scale);
    const targetH = Math.round(imgEl.height * scale);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext("2d");
    if (ctx) drawBlurredRegions(ctx, imgEl, rects, modo, drawing);
  }, [imgEl, rects, modo, drawing]);

  const getCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const box = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - box.left) / box.width) * canvas.width,
      y: ((e.clientY - box.top) / box.height) * canvas.height,
    };
  };

  const handleDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!imgEl) return;
    const { x, y } = getCoords(e);
    setDrawing({ x, y, w: 0, h: 0 });
  };

  const handleMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const { x, y } = getCoords(e);
    setDrawing({ ...drawing, w: x - drawing.x, h: y - drawing.y });
  };

  const handleUp = () => {
    if (!drawing) return;
    if (Math.abs(drawing.w) > 6 && Math.abs(drawing.h) > 6) {
      setRects((xs) => [...xs, drawing]);
    }
    setDrawing(null);
  };

  const guardar = async () => {
    if (!foto || !canvasRef.current || rects.length === 0) return;
    setSaving(true);
    try {
      const fullBlob = await new Promise<Blob>((resolve, reject) =>
        canvasRef.current!.toBlob((b) => (b ? resolve(b) : reject(new Error("Error JPEG"))), "image/jpeg", 0.88),
      );

      // Generar miniatura 400 px
      const miniCanvas = document.createElement("canvas");
      const scale = Math.min(1, 400 / Math.max(canvasRef.current.width, canvasRef.current.height));
      miniCanvas.width = Math.max(1, Math.round(canvasRef.current.width * scale));
      miniCanvas.height = Math.max(1, Math.round(canvasRef.current.height * scale));
      miniCanvas.getContext("2d")?.drawImage(canvasRef.current, 0, 0, miniCanvas.width, miniCanvas.height);
      const miniBlob = await new Promise<Blob>((resolve) =>
        miniCanvas.toBlob((b) => resolve(b ?? fullBlob), "image/jpeg", 0.82),
      );

      const supabase = createClient();
      const tempId = crypto.randomUUID();
      const newPath = `${foto.obraId}/${tempId}.jpg`;

      const { error: upErr } = await supabase.storage
        .from("fotos-obras")
        .upload(newPath, fullBlob, { contentType: "image/jpeg", upsert: false });
      if (upErr) throw upErr;

      const { error: miniErr } = await supabase.storage
        .from("fotos-miniaturas")
        .upload(newPath, miniBlob, { contentType: "image/jpeg", upsert: false });

      const { data: nuevaId, error: rpcErr } = await supabase.rpc("reemplazar_foto", {
        p_foto_id: foto.id,
        p_storage_path: newPath,
        p_miniatura_path: miniErr ? undefined : newPath,
      });

      if (rpcErr || !nuevaId) {
        throw new Error(rpcErr?.message ?? "No se pudo registrar la nueva versión en la base");
      }

      // Guardar nota en la versión original para auditoría
      await supabase
        .from("fotos")
        .update({ nota: "Difuminada (patente/rostro)" })
        .eq("id", foto.id);

      const publicUrl = supabase.storage.from("fotos-miniaturas").getPublicUrl(newPath).data.publicUrl;
      onSaved({
        id: nuevaId,
        storagePath: newPath,
        miniaturaPath: miniErr ? null : newPath,
        url: publicUrl,
      });
    } catch (err) {
      onError(err instanceof Error ? err.message : "No se pudo guardar la foto difuminada");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title="Difuminar patentes o rostros"
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={saving}>Cancelar</Button>
          <Button disabled={rects.length === 0 || saving || loadingImg} onClick={guardar}>
            <Sparkles size={16} /> {saving ? "Guardando nueva versión…" : "Guardar versión difuminada"}
          </Button>
        </>
      }
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted">
          Arrastrá el mouse sobre patentes o rostros. La foto original se conserva en el historial de versiones.
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          {(["blur", "pixel"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setModo(m)}
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                modo === m ? "bg-navy text-white" : "border border-line bg-white text-navy"
              }`}
            >
              {m === "blur" ? "Desenfoque" : "Pixelado"}
            </button>
          ))}
          <Button size="sm" variant="ghost" disabled={rects.length === 0} onClick={() => setRects((xs) => xs.slice(0, -1))}>
            <Undo2 size={14} /> Deshacer
          </Button>
          <Button size="sm" variant="ghost" disabled={rects.length === 0} onClick={() => setRects([])}>
            <Eraser size={14} /> Limpiar
          </Button>
        </div>
      </div>

      <div className="flex min-h-64 items-center justify-center overflow-hidden rounded-2xl border border-line bg-surface">
        {loadingImg && <p className="py-12 text-sm text-muted">Cargando imagen en alta resolución…</p>}
        <canvas
          ref={canvasRef}
          onMouseDown={handleDown}
          onMouseMove={handleMove}
          onMouseUp={handleUp}
          onMouseLeave={handleUp}
          className={`max-h-[60vh] w-auto cursor-crosshair object-contain ${loadingImg || !imgEl ? "hidden" : ""}`}
        />
      </div>
    </Modal>
  );
}
