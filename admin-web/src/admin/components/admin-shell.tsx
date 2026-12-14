"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Bell, Compass, LogOut, Menu, Search, X } from "lucide-react";
import { NAV } from "@admin/lib/nav";
import { createClient } from "@/lib/supabase/client";
import { AdminTourModal } from "./admin-tour-modal";
import { Logo } from "./logo";
import { ROL_LABEL, useRol } from "./role";

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { rol } = useRol();
  return (
    <div className="flex h-full flex-col bg-navy text-white">
      <div className="flex items-center gap-2 px-5 py-5">
        <Logo variant="light" size="sm" />
        <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white/80">Admin</span>
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-6" aria-label="Menú del administrador">
        {NAV.map((g, gi) => {
          const items = g.items.filter((i) => !i.superOnly || rol === "super");
          if (!items.length) return null;
          return (
            <div key={gi}>
              {g.titulo && <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-white/45">{g.titulo}</p>}
              <ul className="space-y-0.5">
                {items.map((i) => {
                  const active = i.href === "/acc-adm" ? pathname === "/acc-adm" : pathname.startsWith(i.href);
                  const Icon = i.icon;
                  return (
                    <li key={i.href}>
                      <Link href={i.href} onClick={onNavigate}
                        data-tour={`nav-${i.href}`}
                        className={`group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${active ? "bg-white text-navy" : "text-white/80 hover:bg-white/10 hover:text-white"}`}
                        aria-current={active ? "page" : undefined}>
                        <Icon size={18} className={active ? "text-green" : "text-white/60 group-hover:text-white"} />
                        <span className="flex-1">{i.label}</span>
                        {i.badge ? (
                          <span className={`min-w-6 rounded-full px-1.5 py-0.5 text-center text-[11px] font-bold ${active ? "bg-green text-white" : "bg-green/90 text-white"}`}>{i.badge}</span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>
      <div className="border-t border-white/10 px-5 py-4 text-xs text-white/50">ObraMap · Inversiones Mendoza</div>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const { rol, admin } = useRol();

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/acc-adm/ingresar");
    router.refresh();
  };

  const displayName = admin?.nombre || "Administrador";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "AD";

  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex flex-1">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
          <Sidebar />
        </aside>

        {open && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú">
            <button type="button" aria-label="Cerrar menú" className="absolute inset-0 bg-navy/50" onClick={() => setOpen(false)} />
            <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-float">
              <Sidebar onNavigate={() => setOpen(false)} />
              <button type="button" onClick={() => setOpen(false)} aria-label="Cerrar menú"
                className="absolute right-3 top-5 flex size-9 items-center justify-center rounded-full text-white hover:bg-white/10">
                <X size={20} />
              </button>
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col bg-surface">
          <header className="sticky top-0 z-40 flex h-16 items-center gap-3 border-b border-line bg-white/95 px-4 backdrop-blur md:px-6">
            <button type="button" onClick={() => setOpen(true)} aria-label="Abrir menú"
              className="flex size-10 items-center justify-center rounded-full text-navy hover:bg-blue-50 lg:hidden">
              <Menu size={22} />
            </button>
            <label data-tour="global-search" className="relative hidden max-w-md flex-1 sm:block">
              <span className="sr-only">Buscar</span>
              <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input type="search" placeholder="Buscar obra, dirección, relevador o usuario"
                className="h-10 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-sm outline-none focus:border-blue focus:bg-white" />
            </label>
            <div className="ml-auto flex items-center gap-1 md:gap-3">
              <button
                type="button"
                onClick={() => setTourOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50/70 px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-blue-100"
                title="Abrir tour guiado del CRM"
              >
                <Compass size={15} className="text-green" />
                <span className="hidden sm:inline">Tour guía</span>
              </button>
              <button type="button" data-tour="header-notifications" aria-label="Notificaciones" className="relative flex size-10 items-center justify-center rounded-full text-navy hover:bg-blue-50">
                <Bell size={20} />
                <span className="absolute right-2 top-2 size-2 rounded-full bg-green ring-2 ring-white" />
              </button>
              <div data-tour="header-profile" className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-full bg-blue text-sm font-bold text-white">
                  {initials}
                </span>
                <div className="hidden leading-tight md:block">
                  <p className="text-sm font-semibold text-navy">{displayName}</p>
                  <p className="text-xs text-muted">{ROL_LABEL[rol]}</p>
                </div>
              </div>
              <button type="button" onClick={handleLogout} aria-label="Salir" title="Cerrar sesión" className="flex size-10 items-center justify-center rounded-full text-muted hover:bg-blue-50 hover:text-navy">
                <LogOut size={18} />
              </button>
            </div>
          </header>
          <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
        </div>
      </div>
      <AdminTourModal open={tourOpen} onClose={() => setTourOpen(false)} />
    </div>
  );
}

/** Encabezado de cada pantalla del administrador. */
export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <div data-tour="page-header" className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-navy md:text-[28px]">{title}</h1>
        {subtitle && <div className="mt-1 text-sm text-muted">{subtitle}</div>}
      </div>
      {action && <div data-tour="page-header-action" className="shrink-0">{action}</div>}
    </div>
  );
}
