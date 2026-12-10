/**
 * Escena ilustrada del hero: la cordillera de los Andes al fondo, la ciudad
 * en obra y pines de ObraMap marcando cada obra. Escala al ancho disponible.
 */
export function HeroScene({ className = "" }: { className?: string }) {
  const buildings = [
    [20, 150, 70], [95, 110, 60], [160, 170, 50], [215, 80, 76], [296, 130, 54],
    [356, 60, 70], [432, 140, 58], [496, 100, 66], [568, 160, 48], [622, 120, 64],
  ];
  const pins = [
    { x: 250, y: 58, c: "#07b231" },
    { x: 390, y: 32, c: "#07b231" },
    { x: 530, y: 76, c: "#ffffff" },
    { x: 128, y: 86, c: "#ffffff" },
  ];
  return (
    <svg viewBox="0 0 700 420" preserveAspectRatio="xMidYMax meet" className={className} role="img" aria-label="Ilustración de la ciudad con obras marcadas en el mapa">
      <defs>
        <linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#01559a" stopOpacity="0" />
          <stop offset="1" stopColor="#4d8fcb" stopOpacity=".35" />
        </linearGradient>
        <linearGradient id="hs-b" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0b4a8a" />
          <stop offset="1" stopColor="#043a70" />
        </linearGradient>
        <linearGradient id="hs-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#022d5c" />
          <stop offset="1" stopColor="#002955" />
        </linearGradient>
      </defs>
      <rect width="700" height="420" fill="url(#hs-sky)" />
      {/* Andes */}
      <path d="M0 250 L90 150 L140 190 L230 90 L300 170 L380 110 L450 180 L540 100 L620 170 L700 130 L700 330 L0 330Z" fill="#1f67a8" opacity=".55" />
      <path d="M230 90 L256 118 L244 116 L230 104 L216 120 L206 116Z M540 100 L562 124 L548 120 L540 112 L528 124 L520 122Z M380 110 L398 130 L380 124 L366 132Z" fill="#fff" opacity=".85" />
      {/* Ciudad */}
      <g transform="translate(0 110)">
        {buildings.map(([x, h, w], i) => (
          <g key={i}>
            <rect x={x} y={220 - h} width={w} height={h} fill="url(#hs-b)" />
            {Array.from({ length: Math.floor(h / 22) * 3 }, (_, k) => (
              <rect key={k} x={x + 8 + (k % 3) * ((w - 16) / 3)} y={220 - h + 10 + Math.floor(k / 3) * 22} width={(w - 16) / 3 - 5} height="9" fill={k % 5 === 0 ? "#f5d76e" : "#6fa5d8"} opacity={k % 5 === 0 ? 0.9 : 0.45} />
            ))}
          </g>
        ))}
        {/* Edificio en obra con andamio */}
        <g stroke="#07b231" strokeWidth="2.5" fill="none">
          <rect x="215" y="60" width="76" height="80" strokeDasharray="7 5" />
          <line x1="215" y1="100" x2="291" y2="100" />
        </g>
      </g>
      {/* Grúas */}
      {[[300, 120], [560, 150]].map(([x, top]) => (
        <g key={x} stroke="#f5b301" strokeWidth="3" fill="none">
          <line x1={x} y1="330" x2={x} y2={top} />
          <line x1={x - 130} y1={top + 4} x2={x + 46} y2={top + 4} />
          <line x1={x} y1={top - 12} x2={x - 110} y2={top + 4} strokeWidth="1.5" />
          <line x1={x} y1={top - 12} x2={x + 40} y2={top + 4} strokeWidth="1.5" />
          <line x1={x - 86} y1={top + 4} x2={x - 86} y2={top + 54} strokeWidth="1.5" />
          <rect x={x - 96} y={top + 54} width="20" height="12" fill="#f5b301" stroke="none" />
        </g>
      ))}
      <rect y="330" width="700" height="90" fill="url(#hs-ground)" />
      {/* Calles del mapa */}
      <g stroke="#ffffff" strokeOpacity=".14" strokeWidth="2">
        <path d="M0 360 L700 350 M0 395 L700 400 M120 330 L80 420 M330 330 L320 420 M540 330 L590 420" />
      </g>
      {/* Pines ObraMap */}
      {pins.map((p, i) => (
        <g key={i} transform={`translate(${p.x} ${p.y + 110})`}>
          <ellipse cx="0" cy="44" rx="10" ry="3" fill="#000" opacity=".25" />
          <path d="M0 42 C-4 30 -18 20 -18 4 A18 18 0 0 1 18 4 C18 20 4 30 0 42Z" fill={p.c} />
          <circle cx="0" cy="4" r="7" fill={p.c === "#ffffff" ? "#07b231" : "#ffffff"} />
        </g>
      ))}
    </svg>
  );
}
