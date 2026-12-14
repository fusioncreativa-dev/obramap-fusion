"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CheckCircle2, Copy, Check, X } from "lucide-react";

/** Diálogo modal accesible (Escape y clic afuera cierran). */
export function Modal({ open, onClose, title, children, footer, wide = false }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    ref.current?.querySelector<HTMLElement>("input,select,textarea,button")?.focus();
    return () => window.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" data-tour="app-modal-backdrop" aria-label="Cerrar" className="absolute inset-0 bg-navy/50" onClick={onClose} />
      <div ref={ref} data-tour="app-modal" className={`relative flex max-h-[92vh] w-full flex-col rounded-t-card bg-white shadow-float sm:rounded-card ${wide ? "sm:max-w-3xl" : "sm:max-w-lg"}`}>
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
          <h2 className="text-lg font-bold text-navy">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="flex size-9 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-navy">
            <X size={18} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-4">{footer}</div>}
      </div>
    </div>
  );
}

/** Aviso breve abajo a la derecha. */
export function useToast() {
  const [msg, setMsg] = useState<string | null>(null);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = (m: string) => { setMsg(m); clearTimeout(t.current); t.current = setTimeout(() => setMsg(null), 3200); };
  const node = msg ? (
    <div role="status" className="fixed bottom-5 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2 rounded-full bg-navy px-5 py-3 text-sm font-medium text-white shadow-float sm:left-auto sm:right-6 sm:translate-x-0">
      <CheckCircle2 size={18} className="shrink-0 text-green" /> {msg}
    </div>
  ) : null;
  return { show, node };
}

/** Pestañas con contador. */
export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1" role="tablist">
      {tabs.map((t) => {
        const on = t.id === value;
        return (
          <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => onChange(t.id)}
            className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${on ? "bg-navy text-white" : "bg-white text-navy ring-1 ring-line hover:bg-blue-50"}`}>
            {t.label}
            {t.count !== undefined && (
              <span className={`rounded-full px-1.5 text-xs ${on ? "bg-white/20" : "bg-surface text-muted"}`}>{t.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Botón para copiar el alias de cobro u otro dato. */
export function CopyButton({ value, label = "Copiar" }: { value: string; label?: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button type="button" title={label} aria-label={`${label}: ${value}`}
      onClick={async () => { try { await navigator.clipboard.writeText(value); } catch {} setOk(true); setTimeout(() => setOk(false), 1500); }}
      className="inline-flex size-7 items-center justify-center rounded-full text-muted hover:bg-blue-50 hover:text-navy">
      {ok ? <Check size={14} className="text-green" /> : <Copy size={14} />}
    </button>
  );
}

export const inputClass = "h-11 w-full rounded-xl border border-line bg-white px-3.5 text-[15px] text-ink outline-none focus:border-blue focus:ring-2 focus:ring-blue-100";
export const labelClass = "mb-1.5 block text-sm font-semibold text-navy";
