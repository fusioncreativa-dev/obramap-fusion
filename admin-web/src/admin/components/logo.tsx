import Image from "next/image";
import Link from "next/link";

/** Logo ObraMap: isotipo + logotipo. `variant="light"` para fondos oscuros. */
export function Logo({ variant = "dark", size = "md" }: { variant?: "dark" | "light"; size?: "sm" | "md" | "lg" }) {
  const h = size === "sm" ? 28 : size === "lg" ? 48 : 36;
  return (
    <Link href="/acc-adm" className="flex items-center gap-2" aria-label="ObraMap, ir al inicio">
      <Image
        src={variant === "light" ? "/brand/icon-white.png" : "/brand/icon.png"}
        alt=""
        width={h}
        height={h}
        priority
      />
      <span
        className="font-display font-extrabold tracking-tight leading-none"
        style={{ fontSize: h * 0.72 }}
      >
        <span className={variant === "light" ? "text-white" : "text-navy"}>Obra</span>
        <span className="text-green">Map</span>
      </span>
    </Link>
  );
}
