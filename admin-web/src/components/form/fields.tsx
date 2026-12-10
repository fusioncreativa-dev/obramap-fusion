"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff, Upload, FileCheck2, X } from "lucide-react";

const inputCls =
  "h-12 w-full rounded-xl border bg-white px-4 text-base text-ink outline-none transition placeholder:text-muted/70 focus:border-blue focus:ring-4 focus:ring-blue/10";

export function Field({ label, error, hint, children, className = "" }: { label: string; error?: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-semibold text-navy">{label}</span>
      {children}
      {error ? <span role="alert" className="mt-1 block text-sm text-danger">{error}</span> : hint ? <span className="mt-1 block text-xs text-muted">{hint}</span> : null}
    </label>
  );
}

export function Input({ invalid, className = "", ...p }: ComponentProps<"input"> & { invalid?: boolean }) {
  return <input aria-invalid={invalid || undefined} className={`${inputCls} ${invalid ? "border-danger" : "border-line"} ${className}`} {...p} />;
}

export function Select({ invalid, className = "", children, ...p }: ComponentProps<"select"> & { invalid?: boolean }) {
  return (
    <select aria-invalid={invalid || undefined}
      className={`${inputCls} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2214%22 height=%2214%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%235b6b80%22 stroke-width=%222.5%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[right_1rem_center] bg-no-repeat pr-10 ${invalid ? "border-danger" : "border-line"} ${className}`} {...p}>
      {children}
    </select>
  );
}

export function PasswordInput({ invalid, ...p }: ComponentProps<"input"> & { invalid?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <span className="relative block">
      <Input type={show ? "text" : "password"} invalid={invalid} className="pr-12" {...p} />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
        className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:text-navy">
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </span>
  );
}

export function GoogleButton({ children = "Continuar con Google", onClick }: { children?: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex h-12 w-full items-center justify-center gap-3 rounded-full border-2 border-line bg-white font-semibold text-ink transition hover:bg-surface">
      <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden>
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
      </svg>
      {children}
    </button>
  );
}

export function Divider({ children }: { children: ReactNode }) {
  return (
    <div className="my-5 flex items-center gap-3 text-sm text-muted">
      <span className="h-px flex-1 bg-line" />{children}<span className="h-px flex-1 bg-line" />
    </div>
  );
}

/** Carga de un archivo con nombre visible. En producción sube a la nube. */
export function FileDrop({ label, hint, file, onChange, error }: { label: string; hint: string; file?: string; onChange: (name?: string) => void; error?: string }) {
  return (
    <div>
      <span className="mb-1.5 block text-sm font-semibold text-navy">{label}</span>
      {file ? (
        <div className="flex items-center gap-3 rounded-xl border border-green bg-green-50 p-4">
          <FileCheck2 className="shrink-0 text-green" />
          <span className="min-w-0 flex-1 truncate font-medium text-navy">{file}</span>
          <button type="button" onClick={() => onChange(undefined)} aria-label="Quitar archivo" className="text-muted hover:text-navy"><X size={18} /></button>
        </div>
      ) : (
        <label className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed p-6 text-center transition hover:border-green hover:bg-green-50/40 ${error ? "border-danger" : "border-line"}`}>
          <Upload className="text-green" />
          <span className="font-semibold text-navy">Subir archivo</span>
          <span className="text-xs text-muted">{hint}</span>
          <input type="file" accept="image/*,.pdf" className="sr-only" onChange={(e) => onChange(e.target.files?.[0]?.name)} />
        </label>
      )}
      {error && <span role="alert" className="mt-1 block text-sm text-danger">{error}</span>}
    </div>
  );
}

export function Check({ checked, onChange, children, error }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; error?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm text-ink">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className={`mt-0.5 size-5 shrink-0 accent-[#07b231] ${error ? "outline outline-2 outline-danger" : ""}`} />
      <span>{children}{error && <span role="alert" className="block text-danger">{error}</span>}</span>
    </label>
  );
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
export const isCuit = (v: string) => /^\d{2}-?\d{8}-?\d$/.test(v.trim());

export function Textarea({ invalid, className = "", ...p }: ComponentProps<"textarea"> & { invalid?: boolean }) {
  return (
    <textarea aria-invalid={invalid || undefined}
      className={`w-full rounded-xl border bg-white px-4 py-3 text-base text-ink outline-none transition placeholder:text-muted/70 focus:border-blue focus:ring-4 focus:ring-blue/10 ${invalid ? "border-danger" : "border-line"} ${className}`} {...p} />
  );
}
