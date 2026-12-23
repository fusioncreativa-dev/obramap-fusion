import { USAR_FOTOS, type Obra } from "@/lib/data";

/**
 * Ilustración que ocupa el lugar de la foto de la obra mientras no haya fotos reales.
 * En producción se reemplaza por <Image src={obra.fotoPrincipal} />.
 */
export function ObraArt({
  variant,
  enObra = true,
  className = "",
  tone = "day",
  src,
  alt = "Foto de la obra",
}: {
  /** Texto alternativo de la foto. "" si al lado ya está el nombre o la dirección. */
  alt?: string;
  /** Foto real. Se usa cuando USAR_FOTOS es true. */
  src?: string;
  variant: Obra["foto"];
  enObra?: boolean;
  className?: string;
  tone?: "day" | "dusk";
}) {
  if (USAR_FOTOS && src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={`object-cover ${className}`} loading="lazy" />;
  }
  const sky = tone === "day" ? ["#cfe3f5", "#eef5fb"] : ["#01559a", "#7fb2dd"];
  const id = `g-${variant}-${tone}-${enObra ? 1 : 0}`;
  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label="Imagen de muestra de la obra">
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f7f9fc" />
          <stop offset="1" stopColor="#dbe3ec" />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#${id}-sky)`} />
      {/* Cordillera */}
      <path d="M0 170 L60 120 L95 140 L150 92 L205 135 L250 105 L300 140 L345 112 L400 150 L400 260 L0 260Z" fill="#a9c4dd" opacity=".7" />
      <path d="M150 92 L165 104 L158 104 L150 98 L142 106 L136 104Z M250 105 L262 115 L250 112 L240 116Z" fill="#fff" opacity=".9" />
      {/* Suelo */}
      <rect y="214" width="400" height="46" fill="#c9b79a" />
      <rect y="214" width="400" height="6" fill="#b29f80" />
      {/* Árboles */}
      {[28, 372].map((x) => (
        <g key={x}>
          <rect x={x - 3} y="188" width="6" height="28" fill="#6b5a44" />
          <circle cx={x} cy="180" r="20" fill="#2f8f3e" />
          <circle cx={x + 8} cy="172" r="12" fill="#3aa64b" />
        </g>
      ))}
      <Building variant={variant} enObra={enObra} wall={`url(#${id}-wall)`} />
      {enObra && <Crane x={variant === "casa" || variant === "barrio" ? 300 : 320} />}
    </svg>
  );
}

function Building({ variant, enObra, wall }: { variant: Obra["foto"]; enObra: boolean; wall: string }) {
  const glass = "#7fb2dd";
  const grid = (x: number, y: number, cols: number, rows: number, w: number, h: number, gx: number, gy: number) =>
    Array.from({ length: cols * rows }, (_, i) => (
      <rect key={i} x={x + (i % cols) * gx} y={y + Math.floor(i / cols) * gy} width={w} height={h} rx="1.5" fill={glass} />
    ));

  if (variant === "torre")
    return (
      <g>
        <rect x="140" y="40" width="110" height="176" fill={wall} />
        <rect x="140" y="40" width="110" height="8" fill="#002955" />
        {grid(152, 58, 4, 8, 18, 12, 24, 19)}
        {enObra && (
          <g stroke="#f5b301" strokeWidth="2">
            {[40, 78, 116].map((y) => <line key={y} x1="136" y1={y} x2="254" y2={y} />)}
            <line x1="136" y1="40" x2="136" y2="216" />
            <line x1="254" y1="40" x2="254" y2="216" />
          </g>
        )}
        <rect x="186" y="186" width="20" height="30" fill="#002955" />
      </g>
    );
  if (variant === "complejo")
    return (
      <g>
        {[0, 1, 2].map((b) => (
          <g key={b} transform={`translate(${70 + b * 92} ${b === 1 ? 92 : 112})`}>
            <rect width="84" height={b === 1 ? 124 : 104} fill={wall} />
            {grid(8, 12, 3, b === 1 ? 4 : 3, 18, 14, 25, 26)}
            {[0, 1, 2, 3].slice(0, b === 1 ? 4 : 3).map((r) => (
              <rect key={r} x="0" y={30 + r * 26} width="84" height="3" fill="#002955" opacity=".7" />
            ))}
          </g>
        ))}
        {enObra && <rect x="254" y="112" width="84" height="104" fill="none" stroke="#f5b301" strokeWidth="2" strokeDasharray="6 4" />}
      </g>
    );
  if (variant === "local")
    return (
      <g>
        <rect x="90" y="120" width="220" height="96" fill={wall} />
        <rect x="90" y="120" width="220" height="16" fill="#01559a" />
        <rect x="104" y="150" width="88" height="66" fill={glass} />
        <rect x="206" y="150" width="90" height="40" fill={glass} />
        {enObra && <rect x="206" y="196" width="90" height="20" fill="#f5b301" opacity=".6" />}
      </g>
    );
  if (variant === "barrio")
    return (
      <g>
        {[70, 150, 230].map((x, i) => (
          <g key={x}>
            <rect x={x} y="160" width="64" height="56" fill={i === 2 && enObra ? "none" : wall} stroke={i === 2 && enObra ? "#f5b301" : "none"} strokeWidth="2" strokeDasharray="5 4" />
            <path d={`M${x - 6} 162 L${x + 32} 134 L${x + 70} 162Z`} fill={i === 2 && enObra ? "none" : "#002955"} stroke={i === 2 && enObra ? "#f5b301" : "none"} strokeWidth="2" />
            {!(i === 2 && enObra) && <rect x={x + 10} y="176" width="16" height="14" fill={glass} />}
          </g>
        ))}
        <rect x="40" y="208" width="290" height="8" fill="#8f7b5e" />
      </g>
    );
  // casa
  return (
    <g>
      <rect x="120" y="128" width="160" height="88" fill={wall} />
      <path d="M108 132 L200 82 L292 132Z" fill="#002955" />
      <rect x="138" y="150" width="34" height="28" fill={glass} />
      <rect x="228" y="150" width="34" height="28" fill={glass} />
      <rect x="186" y="170" width="28" height="46" fill="#01559a" />
      {enObra && <line x1="112" y1="216" x2="112" y2="120" stroke="#f5b301" strokeWidth="3" />}
    </g>
  );
}

function Crane({ x }: { x: number }) {
  return (
    <g stroke="#f5b301" strokeWidth="3" fill="none">
      <line x1={x} y1="216" x2={x} y2="26" />
      <line x1={x - 120} y1="30" x2={x + 40} y2="30" />
      <line x1={x} y1="16" x2={x - 100} y2="30" strokeWidth="1.5" />
      <line x1={x} y1="16" x2={x + 36} y2="30" strokeWidth="1.5" />
      <line x1={x - 80} y1="30" x2={x - 80} y2="70" strokeWidth="1.5" />
      <rect x={x - 88} y="70" width="16" height="10" fill="#002955" stroke="none" />
      <rect x={x + 22} y="30" width="18" height="12" fill="#002955" stroke="none" />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={x - 5} y1={216 - i * 21} x2={x + 5} y2={216 - i * 21 - 21} strokeWidth="1.5" />
      ))}
    </g>
  );
}
