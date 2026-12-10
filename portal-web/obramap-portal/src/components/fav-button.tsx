"use client";

import { useState } from "react";
import { Heart } from "lucide-react";

/** Corazón de favoritos. En producción guarda en la cuenta (o pide iniciar sesión). */
export function FavButton({ className = "" }: { className?: string }) {
  const [fav, setFav] = useState(false);
  return (
    <button type="button" onClick={(e) => { e.preventDefault(); setFav(!fav); }} aria-pressed={fav}
      aria-label={fav ? "Quitar de favoritos" : "Guardar en favoritos"}
      className={`flex size-9 items-center justify-center rounded-full bg-white/95 shadow-card ${fav ? "text-green" : "text-navy hover:text-green"} ${className}`}>
      <Heart size={18} fill={fav ? "currentColor" : "none"} />
    </button>
  );
}
