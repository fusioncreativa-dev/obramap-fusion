"use client";

import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { LocateFixed, MapPin, Search } from "lucide-react";

export type UbicacionSeleccionada = {
  lat: number;
  lng: number;
  direccion?: string;
  localidad?: string;
  departamento?: string;
  provincia?: string;
};

type Sugerencia = {
  id: string;
  label: string;
  lat: number;
  lng: number;
  direccion: string;
  localidad: string;
  departamento: string;
  provincia: string;
};

const DEFAULT_STYLE = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";

function formatNominatimAddress(addr?: Record<string, string>, displayName?: string) {
  if (!addr) {
    return {
      direccion: displayName?.split(",")[0]?.trim() ?? "",
      localidad: "",
      departamento: "",
      provincia: "",
    };
  }
  const road = addr.road || addr.pedestrian || addr.residential || addr.footway || "";
  const house = addr.house_number ? ` ${addr.house_number}` : "";
  const direccion = `${road}${house}`.trim() || displayName?.split(",")[0]?.trim() || "";
  const localidad = addr.suburb || addr.neighbourhood || addr.village || addr.town || addr.city || "";
  const departamento = addr.county || addr.state_district || addr.city || "";
  const provincia = addr.state || (addr.city === "Ciudad Autónoma de Buenos Aires" ? "Ciudad Autónoma de Buenos Aires" : "") || "";
  return { direccion, localidad, departamento, provincia };
}

export function MapaUbicacionPicker({
  lat,
  lng,
  onSelect,
}: {
  lat: number;
  lng: number;
  onSelect: (u: UbicacionSeleccionada) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [sugerencias, setSugerencias] = useState<Sugerencia[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  const reverseGeocode = async (newLat: number, newLng: number) => {
    try {
      if (mapboxToken) {
        const res = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${newLng},${newLat}.json?language=es&limit=1&access_token=${mapboxToken}`,
        );
        const json = await res.json();
        const feat = json.features?.[0];
        if (feat) {
          const ctx = (feat.context ?? []) as { id: string; text: string }[];
          const localidad = ctx.find((c) => c.id.startsWith("locality") || c.id.startsWith("place"))?.text ?? "";
          const departamento = ctx.find((c) => c.id.startsWith("district") || c.id.startsWith("place"))?.text ?? "";
          const provincia = ctx.find((c) => c.id.startsWith("region"))?.text ?? "";
          onSelectRef.current({
            lat: newLat,
            lng: newLng,
            direccion: feat.place_name?.split(",")[0]?.trim() ?? feat.text,
            localidad,
            departamento,
            provincia,
          });
          return;
        }
      }

      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&accept-language=es&lat=${newLat}&lon=${newLng}`,
      );
      const json = await res.json();
      const parsed = formatNominatimAddress(json.address, json.display_name);
      onSelectRef.current({
        lat: newLat,
        lng: newLng,
        ...parsed,
      });
    } catch {
      onSelectRef.current({ lat: newLat, lng: newLng });
    }
  };

  // Inicializar mapa MapLibre GL
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    maplibregl.setWorkerUrl("/maplibre-gl-worker.js");

    const styleUrl = mapboxToken
      ? `https://api.mapbox.com/styles/v1/mapbox/streets-v12?access_token=${mapboxToken}`
      : DEFAULT_STYLE;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: styleUrl,
      center: [lng, lat],
      zoom: 14,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-right");

    const marker = new maplibregl.Marker({ color: "#07b231", draggable: true })
      .setLngLat([lng, lat])
      .addTo(map);

    marker.on("dragend", () => {
      const pos = marker.getLngLat();
      reverseGeocode(pos.lat, pos.lng);
    });

    map.on("click", (e: maplibregl.MapMouseEvent) => {
      marker.setLngLat([e.lngLat.lng, e.lngLat.lat]);
      reverseGeocode(e.lngLat.lat, e.lngLat.lng);
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sincronizar pin si cambian lat/lng desde afuera
  useEffect(() => {
    if (!mapRef.current || !markerRef.current) return;
    if (Number.isNaN(lat) || Number.isNaN(lng)) return;
    markerRef.current.setLngLat([lng, lat]);
  }, [lat, lng]);

  const buscarDireccion = async (texto?: string, signal?: AbortSignal) => {
    const term = (texto ?? query).trim();
    if (!term) return;
    setErrorMsg("");
    setSearching(true);

    try {
      if (mapboxToken) {
        const res = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(term)}.json?country=ar&language=es&limit=6&access_token=${mapboxToken}`,
          { signal },
        );
        const json = await res.json();
        const mapped: Sugerencia[] = (json.features ?? []).map(
          (f: { id: string; place_name: string; text: string; center: [number, number]; context?: { id: string; text: string }[] }) => {
            const ctx = f.context ?? [];
            return {
              id: f.id,
              label: f.place_name,
              lng: f.center[0],
              lat: f.center[1],
              direccion: f.place_name.split(",")[0]?.trim() || f.text,
              localidad: ctx.find((c) => c.id.startsWith("locality") || c.id.startsWith("place"))?.text ?? "",
              departamento: ctx.find((c) => c.id.startsWith("district") || c.id.startsWith("place"))?.text ?? "",
              provincia: ctx.find((c) => c.id.startsWith("region"))?.text ?? "",
            };
          },
        );
        setSugerencias(mapped);
        if (mapped.length === 0) {
          setErrorMsg("No encontramos resultados para esa dirección.");
        } else {
          const top = mapped[0];
          if (mapRef.current && markerRef.current) {
            markerRef.current.setLngLat([top.lng, top.lat]);
            mapRef.current.flyTo({ center: [top.lng, top.lat], zoom: 16 });
          }
          onSelectRef.current({
            lat: top.lat,
            lng: top.lng,
            direccion: top.direccion,
            localidad: top.localidad,
            departamento: top.departamento,
            provincia: top.provincia,
          });
        }
      } else {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&countrycodes=ar&accept-language=es&limit=6&q=${encodeURIComponent(term)}`,
          { signal },
        );
        const json = (await res.json()) as {
          place_id: number;
          display_name: string;
          lat: string;
          lon: string;
          address?: Record<string, string>;
        }[];
        const mapped: Sugerencia[] = json.map((item) => {
          const parsed = formatNominatimAddress(item.address, item.display_name);
          return {
            id: String(item.place_id),
            label: item.display_name,
            lat: Number(item.lat),
            lng: Number(item.lon),
            ...parsed,
          };
        });
        setSugerencias(mapped);
        if (mapped.length === 0) {
          setErrorMsg("No encontramos resultados para esa dirección. Probá agregando la localidad o provincia.");
        } else {
          const top = mapped[0];
          if (mapRef.current && markerRef.current) {
            markerRef.current.setLngLat([top.lng, top.lat]);
            mapRef.current.flyTo({ center: [top.lng, top.lat], zoom: 16 });
          }
          onSelectRef.current({
            lat: top.lat,
            lng: top.lng,
            direccion: top.direccion,
            localidad: top.localidad,
            departamento: top.departamento,
            provincia: top.provincia,
          });
        }
      }
    } catch (err) {
      if ((err as { name?: string })?.name !== "AbortError") {
        setErrorMsg("Error al buscar la dirección. Intentá nuevamente.");
      }
    } finally {
      setSearching(false);
    }
  };

  // Búsqueda automática mientras el usuario escribe (debounce 450 ms)
  const skipNextAutoRef = useRef(false);
  useEffect(() => {
    if (skipNextAutoRef.current) {
      skipNextAutoRef.current = false;
      return;
    }
    const term = query.trim();
    if (term.length < 3) {
      setSugerencias([]);
      setErrorMsg("");
      return;
    }
    const controller = new AbortController();
    const t = setTimeout(() => {
      buscarDireccion(term, controller.signal);
    }, 450);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const elegirSugerencia = (s: Sugerencia) => {
    skipNextAutoRef.current = true;
    setSugerencias([]);
    setQuery(s.direccion || s.label);
    if (mapRef.current && markerRef.current) {
      markerRef.current.setLngLat([s.lng, s.lat]);
      mapRef.current.flyTo({ center: [s.lng, s.lat], zoom: 16 });
    }
    onSelect({
      lat: s.lat,
      lng: s.lng,
      direccion: s.direccion,
      localidad: s.localidad,
      departamento: s.departamento,
      provincia: s.provincia,
    });
  };

  const usarMiUbicacion = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      if (mapRef.current && markerRef.current) {
        markerRef.current.setLngLat([longitude, latitude]);
        mapRef.current.flyTo({ center: [longitude, latitude], zoom: 16 });
      }
      reverseGeocode(latitude, longitude);
    });
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  buscarDireccion();
                }
              }}
              placeholder="Buscá la dirección exacta (ej: Av. San Martín 1450, Mendoza)"
              className="h-11 w-full rounded-xl border border-line bg-white pl-10 pr-3.5 text-sm text-navy outline-none focus:border-blue"
            />
          </div>
          <button
            type="button"
            onClick={() => buscarDireccion()}
            disabled={searching}
            className="h-11 shrink-0 rounded-xl bg-navy px-4 text-sm font-semibold text-white hover:bg-navy/90 disabled:opacity-60"
          >
            {searching ? "Buscando…" : "Buscar"}
          </button>
          <button
            type="button"
            onClick={usarMiUbicacion}
            title="Usar mi ubicación actual"
            className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-navy hover:bg-surface"
          >
            <LocateFixed size={18} />
          </button>
        </div>

        {sugerencias.length > 0 && (
          <ul className="absolute z-30 mt-1.5 max-h-60 w-full overflow-y-auto rounded-xl border border-line bg-white p-1 shadow-float">
            {sugerencias.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => elegirSugerencia(s)}
                  className="flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-sm hover:bg-blue-50"
                >
                  <MapPin size={16} className="mt-0.5 shrink-0 text-green" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-navy">{s.direccion || s.label}</span>
                    <span className="block truncate text-xs text-muted">{s.label}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {errorMsg && <p className="text-xs font-medium text-danger">{errorMsg}</p>}

      <div className="relative h-72 w-full overflow-hidden rounded-2xl border border-line bg-surface">
        <div ref={containerRef} className="size-full" />
      </div>
      <p className="text-xs text-muted">
        Buscá una dirección o hacé clic / arrastrá el pin verde en el mapa para fijar la ubicación exacta de la obra.
      </p>
    </div>
  );
}
