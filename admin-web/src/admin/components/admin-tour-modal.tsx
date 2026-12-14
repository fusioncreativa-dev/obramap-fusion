"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  CreditCard,
  Eraser,
  FileText,
  Flag,
  HardHat,
  LayoutDashboard,
  ListChecks,
  Megaphone,
  Pause,
  Play,
  Shield,
  Sliders,
  Sparkles,
  Star,
  Trash2,
  UserCheck,
  Users,
  Video,
  Volume2,
  VolumeX,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import tourDataRaw from "@admin/lib/tour-data.json";
import { useRol } from "./role";

export interface TourStep {
  title: string;
  description: string;
  target?: string;
  route?: string;
  clickBefore?: string;
  tip?: string;
}

export interface TourSection {
  id: string;
  group: "Inicio" | "Contenido" | "Usuarios" | "Comercial" | "Configuración";
  label: string;
  href: string;
  icon: LucideIcon;
  summary: string;
  superOnly?: boolean;
  steps: TourStep[];
}

const ICON_BY_ID: Record<string, LucideIcon> = {
  inicio: LayoutDashboard,
  obras: Building2,
  moderacion: CheckCircle2,
  reclamos: Flag,
  retiros: Trash2,
  fotos: Eraser,
  relevadores: HardHat,
  verificaciones: UserCheck,
  usuarios: Users,
  administradores: Shield,
  suscriptores: CreditCard,
  "meta-ads": Megaphone,
  destacados: Star,
  valores: Sliders,
  listas: ListChecks,
  legales: FileText,
  mercadopago: Wallet,
};

export const TOUR_SECTIONS: TourSection[] = (
  tourDataRaw as Array<Omit<TourSection, "icon">>
).map((sec) => ({
  ...sec,
  icon: ICON_BY_ID[sec.id] ?? Compass,
}));

const GROUPS: TourSection["group"][] = ["Inicio", "Contenido", "Usuarios", "Comercial", "Configuración"];

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

function findVisibleTarget(selector?: string): HTMLElement | null {
  if (!selector || typeof document === "undefined") return null;
  const parts = selector.split(",").map((s) => s.trim()).filter(Boolean);
  for (const part of parts) {
    const nodes = document.querySelectorAll<HTMLElement>(part);
    for (const el of nodes) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return el;
    }
  }
  return null;
}

export function AdminTourModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const { rol } = useRol();

  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [hasAudioFile, setHasAudioFile] = useState(false);

  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [viewport, setViewport] = useState({ w: 1280, h: 720 });
  const [popoverHeight, setPopoverHeight] = useState(340);

  const popoverRef = useRef<HTMLDivElement | null>(null);
  const openedModalByTourRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
  }, []);

  const closeOpenedModal = useCallback(() => {
    if (!openedModalByTourRef.current) return;
    const backdrop = findVisibleTarget('[data-tour="app-modal-backdrop"]');
    if (backdrop) backdrop.click();
    openedModalByTourRef.current = false;
  }, []);

  const sections = useMemo(
    () => TOUR_SECTIONS.filter((s) => !s.superOnly || rol === "super"),
    [rol],
  );

  const currentSectionFromPath = useMemo(
    () => sections.find((s) => (s.href === "/acc-adm" ? pathname === "/acc-adm" : pathname.startsWith(s.href))) ?? null,
    [pathname, sections],
  );

  const activeSection = useMemo(
    () => sections.find((s) => s.id === activeSectionId) ?? null,
    [activeSectionId, sections],
  );

  const activeStep = activeSection ? activeSection.steps[stepIndex] ?? activeSection.steps[0] : null;

  useEffect(() => {
    if (!open) {
      stopAudio();
      closeOpenedModal();
      setActiveSectionId(null);
      setStepIndex(0);
      setAutoPlay(false);
      setProgress(0);
      setTargetRect(null);
    }
  }, [open, closeOpenedModal, stopAudio]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const measureTarget = useCallback(() => {
    if (typeof window === "undefined") return;
    setViewport({ w: window.innerWidth, h: window.innerHeight });
    if (!activeStep?.target) {
      setTargetRect(null);
      return;
    }
    const el = findVisibleTarget(activeStep.target);
    if (!el) {
      setTargetRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const pad = 6;
    const top = Math.max(4, r.top - pad);
    const left = Math.max(4, r.left - pad);
    const width = Math.min(window.innerWidth - left - 4, r.width + pad * 2);
    const height = Math.min(window.innerHeight - top - 4, r.height + pad * 2);
    setTargetRect({ top, left, width, height });
  }, [activeStep]);

  // Navegar automáticamente si el paso requiere otra ruta, abrir modal si corresponde y hacer scroll
  useEffect(() => {
    if (!open || !activeSection || !activeStep) return;
    const expectedRoute = activeStep.route ?? activeSection.href;
    if (pathname !== expectedRoute) {
      closeOpenedModal();
      router.push(expectedRoute);
    }

    if (!activeStep.clickBefore) {
      closeOpenedModal();
    }

    const triggerClickBefore = () => {
      if (!activeStep.clickBefore || pathname !== expectedRoute) return;
      if (findVisibleTarget('[data-tour="app-modal"]')) return;
      const trigger = findVisibleTarget(activeStep.clickBefore);
      if (trigger) {
        trigger.click();
        openedModalByTourRef.current = true;
      }
    };

    const scrollAndMeasure = () => {
      triggerClickBefore();
      const el = findVisibleTarget(activeStep.target);
      if (el) {
        const r = el.getBoundingClientRect();
        if (r.top < 72 || r.bottom > window.innerHeight - 24) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
      measureTarget();
    };

    scrollAndMeasure();
    const t1 = window.setTimeout(scrollAndMeasure, 160);
    const t2 = window.setTimeout(scrollAndMeasure, 450);
    const t3 = window.setTimeout(measureTarget, 850);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [open, activeSection, activeStep, pathname, router, measureTarget, closeOpenedModal]);

  useLayoutEffect(() => {
    if (!open || !activeSection) return;
    if (popoverRef.current) {
      setPopoverHeight(popoverRef.current.offsetHeight);
    }
    const onResizeOrScroll = () => {
      if (popoverRef.current) {
        setPopoverHeight(popoverRef.current.offsetHeight);
      }
      measureTarget();
    };
    window.addEventListener("resize", onResizeOrScroll);
    window.addEventListener("scroll", onResizeOrScroll, true);
    return () => {
      window.removeEventListener("resize", onResizeOrScroll);
      window.removeEventListener("scroll", onResizeOrScroll, true);
    };
  }, [open, activeSection, activeStep, stepIndex, autoPlay, measureTarget]);

  // Reproducción de audio MP3 + avance automático en modo Video guiado (Auto-Play)
  useEffect(() => {
    stopAudio();
    setProgress(0);
    setHasAudioFile(false);

    if (!open || !activeSection || !activeStep || !autoPlay) return;

    const total = activeSection.steps.length;
    const advance = () => {
      if (stepIndex < total - 1) {
        setStepIndex((i) => i + 1);
      } else {
        setAutoPlay(false);
        setProgress(100);
      }
    };

    let cancelled = false;
    let fallbackTimer: number | null = null;
    let advanceTimer: number | null = null;

    const startFallbackTimer = () => {
      const durationMs = 5500;
      const started = Date.now();
      fallbackTimer = window.setInterval(() => {
        if (cancelled) return;
        const pct = Math.min(100, ((Date.now() - started) / durationMs) * 100);
        setProgress(pct);
        if (pct >= 100) {
          if (fallbackTimer) window.clearInterval(fallbackTimer);
          advanceTimer = window.setTimeout(advance, 350);
        }
      }, 100);
    };

    const audioUrl = `/tour-audio/${activeSection.id}-${stepIndex + 1}.mp3`;
    const audio = new Audio(audioUrl);
    audio.muted = muted;
    audioRef.current = audio;

    audio.addEventListener("canplay", () => {
      if (!cancelled) setHasAudioFile(true);
    });
    audio.addEventListener("timeupdate", () => {
      if (!cancelled && audio.duration > 0) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    });
    audio.addEventListener("ended", () => {
      if (cancelled) return;
      setProgress(100);
      advanceTimer = window.setTimeout(advance, 550);
    });
    audio.addEventListener("error", () => {
      if (cancelled) return;
      setHasAudioFile(false);
      startFallbackTimer();
    });

    audio.play().catch(() => {
      if (!cancelled) startFallbackTimer();
    });

    return () => {
      cancelled = true;
      stopAudio();
      if (fallbackTimer) window.clearInterval(fallbackTimer);
      if (advanceTimer) window.clearTimeout(advanceTimer);
    };
  }, [open, activeSection, activeStep, stepIndex, autoPlay, stopAudio]);

  // Sincronizar mute en caliente sin reiniciar el paso
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = muted;
    }
  }, [muted]);

  const startTour = (sec: TourSection, withAutoPlay: boolean) => {
    stopAudio();
    setActiveSectionId(sec.id);
    setStepIndex(0);
    setProgress(0);
    setAutoPlay(withAutoPlay);
    if (pathname !== sec.href) {
      router.push(sec.href);
    }
  };

  if (!open) return null;

  // Vista 1: Índice de secciones del CRM
  if (!activeSection || !activeStep) {
    return (
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-navy/55 p-4 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label="Tour guiado del administrador"
      >
        <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-float">
          <div className="flex items-start justify-between gap-4 border-b border-line bg-navy px-6 py-5 text-white">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-green text-white">
                <Compass size={22} />
              </span>
              <div>
                <h2 className="text-lg font-bold">Tour guiado del CRM</h2>
                <p className="text-xs text-white/75">
                  Elegí una sección para recorrerla paso a paso o reproducirla como video interactivo con voz guiada.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar tour"
              className="flex size-9 items-center justify-center rounded-full text-white/75 hover:bg-white/10 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto p-6">
            {currentSectionFromPath && (
              <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-green/30 bg-green/5 p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-green text-white">
                    <currentSectionFromPath.icon size={18} />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-green">Estás viendo ahora</p>
                    <p className="text-sm font-bold text-navy">{currentSectionFromPath.label}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => startTour(currentSectionFromPath, true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-navy px-4 py-2 text-xs font-semibold text-white hover:bg-navy/90"
                  >
                    <Video size={14} /> Video guiado
                  </button>
                  <button
                    type="button"
                    onClick={() => startTour(currentSectionFromPath, false)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-green px-4 py-2 text-xs font-semibold text-white hover:bg-green-600"
                  >
                    <Play size={14} /> Paso a paso
                  </button>
                </div>
              </div>
            )}

            {GROUPS.map((group) => {
              const items = sections.filter((s) => s.group === group);
              if (!items.length) return null;
              return (
                <div key={group}>
                  <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted">{group}</h3>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((sec) => {
                      const Icon = sec.icon;
                      return (
                        <div
                          key={sec.id}
                          className="group flex flex-col justify-between rounded-xl border border-line bg-white p-4 transition-all hover:border-green hover:bg-surface/60 hover:shadow-sm"
                        >
                          <div>
                            <div className="mb-2 flex w-full items-center justify-between gap-2">
                              <span className="flex size-9 items-center justify-center rounded-lg bg-blue-50 text-navy transition-colors group-hover:bg-green group-hover:text-white">
                                <Icon size={18} />
                              </span>
                              <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-muted">
                                {sec.steps.length} pasos
                              </span>
                            </div>
                            <p className="text-sm font-bold text-navy">{sec.label}</p>
                            <p className="mt-1 line-clamp-2 text-xs text-muted">{sec.summary}</p>
                          </div>

                          <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                            <button
                              type="button"
                              onClick={() => startTour(sec, true)}
                              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-navy px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-navy/90"
                            >
                              <Video size={13} /> Video
                            </button>
                            <button
                              type="button"
                              onClick={() => startTour(sec, false)}
                              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-navy hover:bg-surface"
                            >
                              <Play size={13} /> Paso a paso
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Vista 2: Spotlight sobre el elemento real + Popover con controles de Video Auto-Play
  const totalSteps = activeSection.steps.length;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === totalSteps - 1;
  const Icon = activeSection.icon;

  const popW = Math.min(360, viewport.w - 24);
  const popH = Math.min(popoverHeight, viewport.h - 32);
  const gap = 14;

  let popTop = Math.max(16, (viewport.h - popH) / 2);
  let popLeft = Math.max(12, (viewport.w - popW) / 2);

  if (targetRect) {
    const spaceRight = viewport.w - (targetRect.left + targetRect.width);
    const spaceLeft = targetRect.left;
    const spaceBottom = viewport.h - (targetRect.top + targetRect.height);
    const spaceTop = targetRect.top;

    if (spaceRight >= popW + gap + 12) {
      popLeft = targetRect.left + targetRect.width + gap;
      popTop = targetRect.top;
    } else if (spaceBottom >= popH + gap + 12) {
      popTop = targetRect.top + targetRect.height + gap;
      popLeft = targetRect.left + targetRect.width - popW;
    } else if (spaceTop >= popH + gap + 12) {
      popTop = targetRect.top - popH - gap;
      popLeft = targetRect.left;
    } else if (spaceLeft >= popW + gap + 12) {
      popLeft = targetRect.left - popW - gap;
      popTop = targetRect.top;
    } else {
      popTop = Math.max(80, (viewport.h - popH) / 2);
      popLeft = viewport.w - popW - 24;
    }
  }

  popTop = Math.max(16, Math.min(popTop, viewport.h - popH - 16));
  popLeft = Math.max(12, Math.min(popLeft, viewport.w - popW - 12));

  return (
    <div className="fixed inset-0 z-[100]" role="dialog" aria-modal="true" aria-label={`Tour ${activeSection.label}`}>
      <svg className="pointer-events-auto fixed inset-0 h-full w-full">
        <defs>
          <mask id="obramap-tour-mask">
            <rect x="0" y="0" width="100%" height="100%" fill="white" />
            {targetRect && (
              <rect
                x={targetRect.left}
                y={targetRect.top}
                width={targetRect.width}
                height={targetRect.height}
                rx="12"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width="100%"
          height="100%"
          fill="rgba(15, 23, 42, 0.58)"
          mask="url(#obramap-tour-mask)"
        />
      </svg>

      {targetRect && (
        <div
          className="pointer-events-none fixed rounded-xl border-2 border-green shadow-[0_0_0_4px_rgba(34,197,94,0.28)] transition-all duration-300"
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
          }}
        />
      )}

      <div
        ref={popoverRef}
        className="fixed z-[101] max-h-[calc(100vh-32px)] overflow-y-auto rounded-2xl border border-line bg-white shadow-float transition-all duration-300"
        style={{
          top: popTop,
          left: popLeft,
          width: popW,
        }}
      >
        {/* Barra de progreso del video interactivo */}
        {autoPlay && (
          <div className="h-1 w-full bg-surface">
            <div className="h-full bg-green transition-all duration-150" style={{ width: `${progress}%` }} />
          </div>
        )}

        <div className="flex items-center justify-between gap-2 px-5 pt-4">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-green">
            <Icon size={14} />
            <span>{activeSection.label}</span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              title={autoPlay ? "Pausar video guiado" : "Reproducir video guiado"}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                autoPlay ? "bg-green/15 text-green" : "bg-surface text-navy hover:bg-blue-50"
              }`}
            >
              {autoPlay ? <Pause size={12} /> : <Play size={12} />}
              <span>{autoPlay ? "Pausar" : "Video"}</span>
            </button>
            {autoPlay && (
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? "Activar voz" : "Silenciar voz"}
                title={muted ? "Activar voz" : "Silenciar voz"}
                className="flex size-7 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-navy"
              >
                {muted ? <VolumeX size={15} /> : <Volume2 size={15} className={hasAudioFile ? "text-green" : ""} />}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar tour"
              className="flex size-7 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-navy"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="px-5 pb-4 pt-2">
          <h3 className="text-base font-bold text-navy">{activeStep.title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{activeStep.description}</p>

          {activeStep.tip && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs text-amber-950">
              <Sparkles size={14} className="mt-0.5 shrink-0 text-amber-600" />
              <span>{activeStep.tip}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-line bg-surface/60 px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-muted">
            <span className="font-semibold text-navy">
              {stepIndex + 1} de {totalSteps}
            </span>
            <button
              type="button"
              onClick={() => {
                stopAudio();
                setAutoPlay(false);
                closeOpenedModal();
                setActiveSectionId(null);
                setStepIndex(0);
              }}
              className="font-medium text-muted hover:text-navy hover:underline"
            >
              Índice
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-navy hover:bg-surface"
              >
                <ArrowLeft size={13} /> Anterior
              </button>
            )}
            {isFirst && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted hover:text-navy"
              >
                Salir
              </button>
            )}
            {!isLast ? (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.min(totalSteps - 1, i + 1))}
                className="inline-flex items-center gap-1 rounded-lg bg-green px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-600"
              >
                Siguiente <ArrowRight size={13} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  stopAudio();
                  setAutoPlay(false);
                  closeOpenedModal();
                  setActiveSectionId(null);
                  setStepIndex(0);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-navy px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy/90"
              >
                Finalizar <CheckCircle2 size={13} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
