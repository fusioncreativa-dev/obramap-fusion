"use client";

import { useState } from "react";

/** Barras simples de una sola serie con tooltip al pasar el mouse. */
export function BarChart({ data, label }: { data: { x: string; y: number }[]; label: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...data.map((d) => d.y)) * 1.15;
  const ticks = [0, Math.round(max / 2), Math.round(max)];
  return (
    <figure>
      <div className="relative flex h-48 gap-2 pl-8" role="img" aria-label={`${label}: ${data.map((d) => `${d.x} ${d.y}`).join(", ")}`}>
        {ticks.map((t) => (
          <div key={t} className="pointer-events-none absolute inset-x-0 flex items-center gap-2" style={{ bottom: `${(t / max) * 100}%` }}>
            <span className="w-6 text-right text-[11px] tabular-nums text-muted">{t}</span>
            <span className="h-px flex-1 bg-line" />
          </div>
        ))}
        {data.map((d, i) => (
          <div key={d.x} className="relative flex flex-1 items-end justify-center" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <div className={`w-full max-w-9 rounded-t-[4px] transition-colors ${i === data.length - 1 ? "bg-green/45" : hover === i ? "bg-green-600" : "bg-green"}`}
              style={{ height: `${(d.y / max) * 100}%` }} />
            {hover === i && (
              <div className="absolute z-10 -translate-y-2 whitespace-nowrap rounded-lg bg-navy px-2.5 py-1.5 text-xs text-white shadow-float" style={{ bottom: `${(d.y / max) * 100}%` }}>
                Semana del {d.x}: <b>{d.y}</b>{i === data.length - 1 ? " (en curso)" : ""}
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 pl-8">
        {data.map((d) => <span key={d.x} className="flex-1 text-center text-[11px] text-muted">{d.x}</span>)}
      </div>
    </figure>
  );
}
