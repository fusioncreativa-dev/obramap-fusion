"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { type Obra, GRUPOS, grupoDeEtapa } from "@/lib/data";

/**
 * Mapa ilustrado del Gran Mendoza para el diseño.
 * En producción se reemplaza por el mapa real (Google Maps, Mapbox u OpenStreetMap)
 * con los mismos marcadores: un pin por obra aprobada, color según la etapa.
 */
export function ObrasMap({
  obras,
  selectedId,
  onSelect,
  onClose,
  renderPopup,
  className = "",
}: {
  obras: Obra[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  /** Se llama al tocar el fondo del mapa o con Escape. */
  onClose?: () => void;
  /** Tarjeta que se abre al lado del pin seleccionado. */
  renderPopup?: (obra: Obra) => ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setNarrow(el.clientWidth < 640));
    ro.observe(el);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => { ro.disconnect(); window.removeEventListener("keydown", onKey); };
  }, [onClose]);
  const sel = obras.find((o) => o.id === selectedId);
  const labels = [
    { t: "Las Heras", x: 16, y: 22 },
    { t: "Capital", x: 60, y: 25 },
    { t: "Guaymallén", x: 74, y: 15 },
    { t: "Godoy Cruz", x: 32, y: 52 },
    { t: "Maipú", x: 90, y: 47 },
    { t: "Luján de Cuyo", x: 20, y: 90 },
  ];
  return (
    <div ref={ref} onClick={(e) => { if (e.target === e.currentTarget || (e.target as Element).closest("svg[data-fondo]")) onClose?.(); }}
      className={`overflow-hidden bg-[#eef2f6] ${className.includes("absolute") ? "" : "relative"} ${className}`}>
      <svg data-fondo viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <pattern id="streets" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
            <path d="M34 0H0V34" fill="none" stroke="#dde4ec" strokeWidth="2" />
          </pattern>
        </defs>
        <rect width="1000" height="1000" fill="url(#streets)" />
        {/* Parque San Martín y espacios verdes */}
        <path d="M60 180 C120 150 220 170 250 240 C270 300 200 360 120 350 C60 340 30 260 60 180Z" fill="#d5ecd8" />
        <circle cx="610" cy="760" r="60" fill="#d5ecd8" />
        <rect x="430" y="250" width="70" height="60" rx="6" fill="#d5ecd8" />
        {/* Canal / zanjón */}
        <path d="M0 470 C200 440 340 520 520 480 C700 440 820 520 1000 480" fill="none" stroke="#b9d6ee" strokeWidth="10" />
        {/* Límites de departamentos */}
        <g fill="none" stroke="#9fb3c8" strokeWidth="2.5" strokeDasharray="10 8">
          <path d="M0 200 C200 210 400 180 600 200 L1000 190" />
          <path d="M600 0 L620 1000" />
          <path d="M0 610 C200 600 400 640 620 620" />
          <path d="M620 600 L1000 610" />
        </g>
        {/* Avenidas principales */}
        <g fill="none" stroke="#ffffff" strokeLinecap="round">
          <path d="M470 0 C480 300 480 600 520 1000" strokeWidth="18" />
          <path d="M0 330 C300 320 700 330 1000 300" strokeWidth="16" />
          <path d="M520 560 C460 700 400 850 360 1000" strokeWidth="14" />
          <path d="M600 330 L1000 420" strokeWidth="12" />
        </g>
        <g fill="none" stroke="#f5d76e" strokeLinecap="round" opacity=".9">
          <path d="M470 0 C480 300 480 600 520 1000" strokeWidth="5" />
          <path d="M0 330 C300 320 700 330 1000 300" strokeWidth="5" />
        </g>
      </svg>

      {labels.map((l) => (
        <span key={l.t} className="pointer-events-none absolute -translate-x-1/2 rounded-md bg-white/85 px-2 py-0.5 text-xs font-semibold text-navy shadow-sm" style={{ left: `${l.x}%`, top: `${l.y}%` }}>
          {l.t}
        </span>
      ))}

      {obras.map((o) => {
        const g = GRUPOS[grupoDeEtapa(o.etapa)];
        const sel = o.id === selectedId;
        return (
          <button
            key={o.id}
            type="button"
            data-obra={o.id}
            onClick={(e) => { e.stopPropagation(); if (sel) onClose?.(); else onSelect?.(o.id); }}
            className="map-pin absolute -translate-x-1/2 -translate-y-full transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-blue"
            style={{ left: `${o.x}%`, top: `${o.y}%`, zIndex: sel ? 20 : 10 }}
            aria-label={`${o.tipo} en ${o.direccion}, ${o.etapa}`}
            aria-pressed={sel}
          >
            <svg width={sel ? 44 : 34} height={sel ? 54 : 42} viewBox="0 0 34 42" className="drop-shadow-md">
              <path d="M17 41 C13 32 1 25 1 15 A16 16 0 0 1 33 15 C33 25 21 32 17 41Z" fill={g.color} stroke="#fff" strokeWidth="2" />
              {/* casco de obra */}
              <path d="M9 18 a8 7 0 0 1 16 0Z" fill="#fff" />
              <rect x="7" y="18" width="20" height="2.6" rx="1.3" fill="#fff" />
              <rect x="16" y="9.5" width="2" height="5" fill={g.color} />
            </svg>
          </button>
        );
      })}

      {sel && renderPopup && (
        narrow ? (
          <div className="absolute inset-x-3 bottom-14 z-30 mx-auto max-w-md">{renderPopup(sel)}</div>
        ) : (
          <div
            className="absolute z-30 w-[23rem]"
            style={{
              left: `${sel.x}%`,
              top: `${sel.y}%`,
              transform: `translate(${sel.x > 55 ? "calc(-100% - 30px)" : "30px"}, ${sel.y < 25 ? "-40px" : sel.y > 70 ? "calc(-100% + 0px)" : "calc(-50% - 22px)"})`,
            }}
          >
            {renderPopup(sel)}
          </div>
        )
      )}

      {/* Leyenda */}
      <div className="absolute bottom-3 left-3 flex flex-wrap gap-3 rounded-xl bg-white/95 px-3 py-2 text-xs font-medium text-navy shadow-card">
        {Object.values(GRUPOS).map((g) => (
          <span key={g.label} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ background: g.color }} /> {g.label}
          </span>
        ))}
      </div>
    </div>
  );
}
