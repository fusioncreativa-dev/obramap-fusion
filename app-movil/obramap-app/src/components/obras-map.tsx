/**
 * Mapa de obras (Android e iOS): react-native-maps (Google Maps en Android, Apple Maps en iOS).
 * En la vista previa web se usa obras-map.web.tsx (mapa ilustrado).
 * Para publicar en Android hace falta la API key de Google Maps en app.json.
 */
import * as Location from "expo-location";
import { forwardRef, useImperativeHandle, useRef } from "react";
import MapView, { Marker } from "react-native-maps";

import type { ObraMapa } from "@/lib/data";

import { Pin } from "./pin";

export type ObrasMapRef = { centrar: () => void };
export type ObrasMapProps = {
  obras: ObraMapa[];
  seleccion?: string | null;
  onSelect: (id: string | null) => void;
  /** Centro inicial (por ejemplo, la ubicación GPS al registrar). */
  inicial?: { lat: number; lng: number };
  /** Se llama con el centro del mapa al terminar de moverlo (para fijar el punto a mano). */
  onCentro?: (c: { lat: number; lng: number }) => void;
};

const MENDOZA = { latitude: -32.95, longitude: -68.84, latitudeDelta: 0.22, longitudeDelta: 0.22 };

export const ObrasMap = forwardRef<ObrasMapRef, ObrasMapProps>(function ObrasMap({ obras, seleccion, onSelect, inicial, onCentro }, ref) {
  const map = useRef<MapView>(null);
  useImperativeHandle(ref, () => ({
    centrar: async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;
      const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      map.current?.animateToRegion({ latitude: p.coords.latitude, longitude: p.coords.longitude, latitudeDelta: 0.02, longitudeDelta: 0.02 }, 500);
    },
  }));
  return (
    <MapView
      ref={map}
      style={{ flex: 1 }}
      initialRegion={inicial ? { latitude: inicial.lat, longitude: inicial.lng, latitudeDelta: 0.004, longitudeDelta: 0.004 } : MENDOZA}
      onRegionChangeComplete={(r) => onCentro?.({ lat: r.latitude, lng: r.longitude })} showsUserLocation showsMyLocationButton={false} toolbarEnabled={false} onPress={() => onSelect(null)}>
      {obras.map((o) => (
        <Marker
          key={o.id}
          coordinate={{ latitude: o.lat, longitude: o.lng }}
          anchor={{ x: 0.5, y: 1 }}
          onPress={(e) => { e.stopPropagation(); onSelect(o.id); }}
          tracksViewChanges={o.id === seleccion}
        >
          <Pin obra={o} activo={o.id === seleccion} />
        </Marker>
      ))}
    </MapView>
  );
});
