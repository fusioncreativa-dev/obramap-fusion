/**
 * Mapa ilustrado para la vista previa web (en el teléfono se usa react-native-maps, ver obras-map.tsx).
 * Las obras se ubican con sus coordenadas x / y de muestra.
 */
import { forwardRef, useImperativeHandle, useState } from "react";
import { Pressable, Text, View } from "react-native";
import Svg, { Circle, Line, Path, Rect } from "react-native-svg";

import type { ObraMapa } from "@/lib/data";

import { Pin } from "./pin";

export type ObrasMapRef = { centrar: () => void };
export type ObrasMapProps = {
  obras: ObraMapa[];
  seleccion?: string | null;
  onSelect: (id: string | null) => void;
  inicial?: { lat: number; lng: number };
  onCentro?: (c: { lat: number; lng: number }) => void;
};

const ZONAS = [
  { t: "Las Heras", x: 18, y: 6 }, { t: "Capital", x: 46, y: 28 }, { t: "Guaymallén", x: 74, y: 18 },
  { t: "Godoy Cruz", x: 50, y: 50 }, { t: "Maipú", x: 82, y: 70 }, { t: "Luján de Cuyo", x: 38, y: 86 },
];
const YO = { x: 28, y: 73 };

export const ObrasMap = forwardRef<ObrasMapRef, ObrasMapProps>(function ObrasMap({ obras, seleccion, onSelect }, ref) {
  const [pulso, setPulso] = useState(0);
  useImperativeHandle(ref, () => ({ centrar: () => setPulso((n) => n + 1) }));
  const calles = Array.from({ length: 16 }, (_, i) => i * 7);
  return (
    <Pressable className="flex-1 overflow-hidden bg-[#eef2f1]" onPress={() => onSelect(null)} accessibilityLabel="Mapa de obras">
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute" }}>
        <Rect x="0" y="0" width="100" height="100" fill="#eef2f1" />
        <Path d="M0 60 Q 20 52 32 64 T 60 70 T 100 62 L100 76 Q 70 84 50 80 T 0 74 Z" fill="#e4ecdf" />
        <Rect x="8" y="30" width="16" height="12" rx="2" fill="#d6ead2" />
        <Rect x="58" y="56" width="10" height="8" rx="2" fill="#d6ead2" />
        {calles.map((v) => (<Line key={"h" + v} x1="0" y1={v} x2="100" y2={v + 4} stroke="#ffffff" strokeWidth="0.6" />))}
        {calles.map((v) => (<Line key={"v" + v} x1={v} y1="0" x2={v - 6} y2="100" stroke="#ffffff" strokeWidth="0.6" />))}
        <Path d="M40 0 L 52 100" stroke="#fdf3d0" strokeWidth="2.2" fill="none" />
        <Path d="M40 0 L 52 100" stroke="#f3dc8c" strokeWidth="0.4" fill="none" />
        <Path d="M0 40 C 30 36 60 44 100 38" stroke="#ffffff" strokeWidth="1.8" fill="none" />
        <Path d="M10 100 C 30 70 70 60 100 20" stroke="#ffffff" strokeWidth="1.6" fill="none" />
        <Path d="M0 90 C 25 82 30 92 60 96" stroke="#bfdcf2" strokeWidth="1" fill="none" />
        <Circle cx={YO.x} cy={YO.y} r="5" fill="#01559a" opacity="0.12" />
      </Svg>
      {ZONAS.map((z) => (
        <Text key={z.t} className="absolute font-semibold text-[11px] text-[#7b8a9c]" style={{ left: `${z.x}%`, top: `${z.y}%`, transform: [{ translateX: -30 }] }}>
          {z.t}
        </Text>
      ))}
      {/* Tu ubicación */}
      {obras.length === 1 ? null : <View key={pulso} className="absolute items-center justify-center" style={{ left: `${YO.x}%`, top: `${YO.y}%`, transform: [{ translateX: -11 }, { translateY: -11 }] }}>
        <View className="size-[22px] items-center justify-center rounded-full bg-white" style={{ boxShadow: "0 1px 4px rgba(0,41,85,.35)" }}>
          <View className="size-[14px] rounded-full bg-blue" />
        </View>
      </View>}
      {obras.map((o) => {
        const activo = o.id === seleccion;
        // Con una sola obra (mapa chico del detalle) se centra el marcador.
        const pos = obras.length === 1 ? { x: 50, y: 62 } : o;
        return (
          <Pressable
            key={o.id}
            accessibilityRole="button"
            accessibilityLabel={`${o.tipo}, ${o.direccion}`}
            onPress={() => onSelect(o.id)}
            className="absolute"
            style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: [{ translateX: activo ? -24 : -20 }, { translateY: activo ? -48 : -40 }], zIndex: activo ? 10 : 1 }}
          >
            <Pin obra={o} activo={activo} />
          </Pressable>
        );
      })}
    </Pressable>
  );
});
