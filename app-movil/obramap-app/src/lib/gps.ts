/**
 * Ubicación de la obra: GPS obligatorio (o punto fijado a mano en el mapa).
 * Departamento y localidad se completan solos con la dirección inversa y se pueden editar.
 * Con las obras descargadas se calcula si hay una a menos de 50 m (aviso "Ya existe una obra cercana").
 */
import * as Location from "expo-location";
import { Platform } from "react-native";

import { DEPARTAMENTOS, OBRAS, RADIO_CERCANA_M, type Departamento, type ObraMapa } from "./data";

export type Ubicacion = {
  lat: number;
  lng: number;
  precision: number;
  direccion: string;
  departamento: Departamento | "";
  localidad: string;
};

export function metros(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371000, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Obras aprobadas o en revisión a menos de 50 m, de la más cercana a la más lejana. */
export function obrasCercanas(u: { lat: number; lng: number }): { obra: ObraMapa; distancia: number }[] {
  return OBRAS.map((obra) => ({ obra, distancia: Platform.OS === "web" ? obra.distancia : metros(u, obra) }))
    .filter((c) => c.distancia <= RADIO_CERCANA_M)
    .sort((a, b) => a.distancia - b.distancia);
}

export async function tomarUbicacion(): Promise<Ubicacion> {
  if (Platform.OS === "web") {
    // Vista previa: un punto en Chacras de Coria, a 35 m de la obra OB-1048.
    await new Promise((r) => setTimeout(r, 1400));
    return { lat: -33.0009, lng: -68.8768, precision: 8, direccion: "Viamonte 4555", departamento: "Luján de Cuyo", localidad: "Chacras de Coria" };
  }
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") throw new Error("permiso");
  const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
  const base = { lat: p.coords.latitude, lng: p.coords.longitude, precision: Math.round(p.coords.accuracy ?? 0) };
  try {
    const [g] = await Location.reverseGeocodeAsync({ latitude: base.lat, longitude: base.lng });
    const depto = DEPARTAMENTOS.find((d) => [g?.subregion, g?.city, g?.district].some((x) => x && x.includes(d))) ?? "";
    return { ...base, direccion: [g?.street, g?.streetNumber].filter(Boolean).join(" "), departamento: depto, localidad: g?.district || g?.city || "" };
  } catch {
    // Sin conexión no hay dirección inversa: se completa a mano.
    return { ...base, direccion: "", departamento: "", localidad: "" };
  }
}
