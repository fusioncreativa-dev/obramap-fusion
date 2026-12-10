import Link from "next/link";
import { Lock } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

type BtnVariant = "primary" | "secondary" | "outline" | "ghost" | "light";
const btnBase =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue disabled:opacity-50";
const btnVariants: Record<BtnVariant, string> = {
  primary: "bg-green text-white hover:bg-green-600",
  secondary: "bg-navy text-white hover:bg-navy-700",
  outline: "border-2 border-navy text-navy hover:bg-blue-50",
  ghost: "text-navy hover:bg-blue-50",
  light: "bg-white text-navy hover:bg-blue-50",
};
const btnSizes = { sm: "h-9 px-4 text-sm", md: "h-11 px-5 text-[15px]", lg: "h-13 px-7 text-base" };

export function buttonClass(variant: BtnVariant = "primary", size: keyof typeof btnSizes = "md") {
  return `${btnBase} ${btnVariants[variant]} ${btnSizes[size]}`;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: BtnVariant; size?: keyof typeof btnSizes }) {
  return <button className={`${buttonClass(variant, size)} ${className}`} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: BtnVariant; size?: keyof typeof btnSizes }) {
  return <Link className={`${buttonClass(variant, size)} ${className}`} {...props} />;
}

export function Badge({ tone = "blue", children, className = "" }: { tone?: "blue" | "green" | "amber" | "navy" | "gray"; children: ReactNode; className?: string }) {
  const tones = {
    blue: "bg-blue-50 text-blue",
    green: "bg-green-50 text-green-600",
    amber: "bg-amber-50 text-[#8a6400]",
    navy: "bg-navy text-white",
    gray: "bg-surface text-muted",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`rounded-card bg-white shadow-card border border-line ${className}`} {...props} />;
}

/**
 * Contenido de planes pagos visto en Básico/visitante: se muestra borroso
 * con el mensaje obligatorio del documento guía y botón a planes.
 */
export function PlanLock({ children, compact = false }: { children: ReactNode; compact?: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-card">
      <div aria-hidden className="pointer-events-none select-none blur-[6px] opacity-70">
        {children}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/55 p-4 text-center">
        <span className="flex size-10 items-center justify-center rounded-full bg-navy text-white">
          <Lock size={18} />
        </span>
        <p className={`font-semibold text-navy ${compact ? "text-sm" : ""}`}>
          Disponible en los planes Plus y Premium
        </p>
        <ButtonLink href="/planes" size="sm">
          Ver planes
        </ButtonLink>
      </div>
    </div>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, action }: { eyebrow?: string; title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-green">{eyebrow}</p>}
        <h2 className="text-2xl font-bold text-navy md:text-3xl">{title}</h2>
        {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
