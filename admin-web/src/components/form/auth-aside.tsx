import { Check } from "lucide-react";
import { HeroScene } from "../hero-scene";

/** Panel de marca de las pantallas de ingreso y registro (solo en computadora). */
export function AuthAside({ title, items }: { title: string; items: string[] }) {
  return (
    <aside className="relative hidden flex-col justify-between overflow-hidden bg-brand-gradient p-10 text-white lg:flex">
      <div>
        <h2 className="max-w-sm text-3xl font-bold leading-tight text-balance">{title}</h2>
        <ul className="mt-6 space-y-3 text-white/85">
          {items.map((t) => <li key={t} className="flex gap-2"><Check size={20} className="mt-0.5 shrink-0 text-green" /> {t}</li>)}
        </ul>
      </div>
      <HeroScene className="-mx-10 -mb-10 mt-8 w-[calc(100%+5rem)] max-w-none" />
    </aside>
  );
}
