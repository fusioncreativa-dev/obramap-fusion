import { GRUPOS, grupoDeEtapa, type Etapa } from "@admin/lib/data";

type Pin = { id: string; x: number; y: number; etapa: Etapa; label?: string };

/**
 * Mapa ilustrado acercado a una ubicación, para el diseño.
 * En producción: mapa real (Google Maps, Mapbox u OpenStreetMap) con las obras aprobadas cercanas.
 */
export function MiniMap({ center, pins, highlight, onPick, zoom = 3, className = "" }: {
  center: { x: number; y: number };
  pins: Pin[];
  highlight?: string;
  onPick?: (id: string) => void;
  zoom?: number;
  className?: string;
}) {
  const pos = (p: { x: number; y: number }) => ({ left: 50 + (p.x - center.x) * zoom, top: 50 + (p.y - center.y) * zoom });
  const visible = pins.map((p) => ({ ...p, ...pos(p) })).filter((p) => p.left > 4 && p.left < 96 && p.top > 8 && p.top < 98);
  return (
    <div className={`relative overflow-hidden rounded-xl bg-[#eef2f6] ${className}`}>
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <pattern id="mm-streets" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
            <path d="M40 0H0V40" fill="none" stroke="#dde4ec" strokeWidth="3" />
          </pattern>
        </defs>
        <rect width="400" height="300" fill="url(#mm-streets)" />
        <path d="M-10 90 C120 80 260 100 410 70" fill="none" stroke="#fff" strokeWidth="16" />
        <path d="M150 -10 C160 120 170 200 190 310" fill="none" stroke="#fff" strokeWidth="14" />
        <path d="M150 -10 C160 120 170 200 190 310" fill="none" stroke="#f5d76e" strokeWidth="4" opacity=".8" />
        <rect x="270" y="160" width="80" height="60" rx="8" fill="#d5ecd8" />
        <path d="M-10 230 C100 215 220 250 410 225" fill="none" stroke="#b9d6ee" strokeWidth="7" />
      </svg>
      {/* Radio de 80 m en el que se buscan obras cercanas */}
      <span className="pointer-events-none absolute left-1/2 top-1/2 size-40 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-amber bg-amber/10" />
      {visible.map((p) => {
        const g = GRUPOS[grupoDeEtapa(p.etapa)];
        const sel = p.id === highlight;
        return (
          <button key={p.id} type="button" onClick={() => onPick?.(p.id)} disabled={!onPick}
            className="absolute -translate-x-1/2 -translate-y-full transition-transform enabled:hover:scale-110"
            style={{ left: `${p.left}%`, top: `${p.top}%`, zIndex: sel ? 20 : 10 }}
            aria-label={p.label ? `Obra ${p.id}: ${p.label}` : `Obra ${p.id}`}>
            <svg width={sel ? 36 : 28} height={sel ? 44 : 34} viewBox="0 0 34 42" className="drop-shadow-md">
              <path d="M17 41 C13 32 1 25 1 15 A16 16 0 0 1 33 15 C33 25 21 32 17 41Z" fill={g.color} stroke={sel ? "#f5b301" : "#fff"} strokeWidth={sel ? 3 : 2} />
              <path d="M9 18 a8 7 0 0 1 16 0Z" fill="#fff" />
              <rect x="7" y="18" width="20" height="2.6" rx="1.3" fill="#fff" />
            </svg>
            <span className="absolute left-1/2 top-full mt-0.5 -translate-x-1/2 whitespace-nowrap rounded bg-white/95 px-1.5 text-[10px] font-bold text-navy shadow-sm">#{p.id}</span>
          </button>
        );
      })}
      {/* Ubicación del envío */}
      <span className="absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2" aria-label="Ubicación cargada por el relevador">
        <span className="absolute inset-0 animate-ping rounded-full bg-amber/60 motion-reduce:hidden" />
        <span className="relative block size-4 rounded-full border-[3px] border-white bg-amber shadow-md" />
      </span>
      <div className="absolute left-2 top-2 flex flex-wrap gap-2 rounded-lg bg-white/95 px-2 py-1 text-[11px] font-medium text-navy shadow-sm">
        <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-amber" /> Envío</span>
        <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-green" /> Obras aprobadas</span>
        <span className="text-muted">Radio 80 m</span>
      </div>
    </div>
  );
}
