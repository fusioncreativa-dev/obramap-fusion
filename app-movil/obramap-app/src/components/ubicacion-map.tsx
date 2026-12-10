/** Mapa para fijar la ubicación de una obra nueva: el punto es el centro del mapa (se mueve arrastrando). */
import { View } from "react-native";

import type { ObraMapa } from "@/lib/data";

import { ObrasMap } from "./obras-map";
import { PinNuevo } from "./pin-nuevo";

export function UbicacionMap({ centro, cercanas, onMover }: { centro: { lat: number; lng: number }; cercanas: ObraMapa[]; onMover: (c: { lat: number; lng: number }) => void }) {
  return (
    <View className="flex-1">
      <ObrasMap obras={cercanas} onSelect={() => {}} inicial={centro} onCentro={onMover} />
      <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
        <View style={{ marginTop: -44 }}><PinNuevo /></View>
      </View>
    </View>
  );
}
