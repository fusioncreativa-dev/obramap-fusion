"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { type Obra, GRUPOS, grupoDeEtapa } from "@/lib/data";

const DEFAULT_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
const DEFAULT_CENTER: [number, number] = [-68.8458, -32.8895]; // Mendoza

/**
 * Mapa real interactivo (MapLibre GL) con un marcador por obra aprobada
 * coloreado según su etapa constructiva y popup anclado directamente al punto.
 */
export function ObrasMap({
  obras,
  selectedId,
  onSelect,
  onClose,
  renderPopup,
  className = "",
}: {
  obras: Obra[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  /** Se llama al tocar el fondo del mapa o con Escape. */
  onClose?: () => void;
  /** Tarjeta que se abre saliendo directamente del pin seleccionado. */
  renderPopup?: (obra: Obra) => ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const onCloseRef = useRef(onClose);
  const onSelectRef = useRef(onSelect);
  onCloseRef.current = onClose;
  onSelectRef.current = onSelect;

  const sel = obras.find((o) => o.id === selectedId);
  const [popupPos, setPopupPos] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

  const updatePopupPos = useCallback(() => {
    const map = mapRef.current;
    const container = containerRef.current;
    if (!map || !container || !sel || typeof sel.lat !== "number" || typeof sel.lng !== "number") {
      setPopupPos(null);
      return;
    }
    const p = map.project([sel.lng, sel.lat]);
    setPopupPos({
      x: p.x,
      y: p.y,
      w: container.clientWidth,
      h: container.clientHeight,
    });
  }, [sel]);

  // Inicializar mapa real MapLibre GL una sola vez
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    maplibregl.setWorkerUrl("/maplibre-gl-worker.js");
    const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    const styleUrl = mapboxToken
      ? `https://api.mapbox.com/styles/v1/mapbox/streets-v12?access_token=${mapboxToken}`
      : DEFAULT_STYLE;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: styleUrl,
      center: DEFAULT_CENTER,
      zoom: 12,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-right");
    map.on("click", (e) => {
      const target = e.originalEvent.target as HTMLElement | null;
      if (!target?.closest("[data-obra-marker]")) {
        onCloseRef.current?.();
      }
    });

    mapRef.current = map;

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCloseRef.current?.();
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Sincronizar marcadores reales con las obras filtradas
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    const conCoords = obras.filter(
      (o): o is Obra & { lat: number; lng: number } =>
        typeof o.lat === "number" && Number.isFinite(o.lat) && typeof o.lng === "number" && Number.isFinite(o.lng),
    );

    conCoords.forEach((o) => {
      const g = GRUPOS[grupoDeEtapa(o.etapa)];
      const isSelected = o.id === selectedId;

      // Contenedor externo: MapLibre controla su `transform` para ubicarlo en el mapa
      const wrapper = document.createElement("div");
      wrapper.style.zIndex = isSelected ? "20" : "10";

      // Botón interno: animamos hover sin pisar el `transform` del marcador de MapLibre
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("data-obra-marker", o.id);
      btn.setAttribute("aria-label", `${o.direccion} · ${o.etapa}`);
      btn.style.cssText = `
        display: block;
        width: ${isSelected ? "30px" : "22px"};
        height: ${isSelected ? "30px" : "22px"};
        border-radius: 9999px;
        background: ${g.color};
        border: 3px solid #ffffff;
        box-shadow: 0 3px 10px rgba(0, 41, 85, 0.35);
        cursor: pointer;
        transition: transform 0.15s ease;
        transform-origin: center center;
      `;
      btn.addEventListener("mouseenter", () => {
        btn.style.transform = "scale(1.18)";
        wrapper.style.zIndex = "25";
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "scale(1)";
        wrapper.style.zIndex = isSelected ? "20" : "10";
      });
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (o.id === selectedId) {
          onCloseRef.current?.();
        } else {
          onSelectRef.current?.(o.id);
        }
      });

      wrapper.appendChild(btn);

      const marker = new maplibregl.Marker({ element: wrapper })
        .setLngLat([o.lng, o.lat])
        .addTo(map);
      markersRef.current.push(marker);
    });

    if (selectedId) return;

    if (conCoords.length === 1) {
      map.flyTo({ center: [conCoords[0].lng, conCoords[0].lat], zoom: 14, duration: 500 });
    } else if (conCoords.length > 1) {
      const bounds = new maplibregl.LngLatBounds();
      conCoords.forEach((o) => bounds.extend([o.lng, o.lat]));
      map.fitBounds(bounds, { padding: 60, maxZoom: 15, duration: 500 });
    }
  }, [obras, selectedId]);

  // Mantener la ficha anclada al punto mientras se mueve o hace zoom en el mapa
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !sel) {
      setPopupPos(null);
      return;
    }

    updatePopupPos();
    const onMove = () => updatePopupPos();
    map.on("move", onMove);
    map.on("resize", onMove);
    window.addEventListener("resize", onMove);

    return () => {
      map.off("move", onMove);
      map.off("resize", onMove);
      window.removeEventListener("resize", onMove);
    };
  }, [sel, updatePopupPos]);

  // Calcular posición del popup saliendo directamente del pin
  const popWidth = popupPos ? Math.min(340, popupPos.w - 24) : 340;
  const openBelow = popupPos ? popupPos.y < 190 : false;
  const clampedLeft = popupPos
    ? Math.max(12, Math.min(popupPos.x - popWidth / 2, popupPos.w - popWidth - 12))
    : 12;
  const arrowLeft = popupPos
    ? Math.max(18, Math.min(popupPos.x - clampedLeft, popWidth - 18))
    : popWidth / 2;

  return (
    <div className={`${className.includes("absolute") ? "" : "relative"} size-full overflow-hidden bg-[#eef2f6] ${className}`}>
      <div ref={containerRef} className="size-full" />

      {sel && renderPopup && popupPos && (
        <div
          className="pointer-events-auto absolute z-30"
          style={{
            width: popWidth,
            left: clampedLeft,
            top: openBelow ? popupPos.y + 22 : popupPos.y - 22,
            transform: openBelow ? "translateY(0)" : "translateY(-100%)",
          }}
        >
          {/* Flecha apuntando al punto */}
          <div
            aria-hidden
            className="pointer-events-none absolute size-3 rotate-45 bg-white shadow-sm"
            style={{
              left: arrowLeft - 6,
              ...(openBelow
                ? { top: -6, borderTop: "1px solid #e2e8f0", borderLeft: "1px solid #e2e8f0" }
                : { bottom: -6, borderBottom: "1px solid #e2e8f0", borderRight: "1px solid #e2e8f0" }),
            }}
          />
          {renderPopup(sel)}
        </div>
      )}
    </div>
  );
}
