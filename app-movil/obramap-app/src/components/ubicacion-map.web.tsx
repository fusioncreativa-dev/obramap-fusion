/** Vista previa web: plano de calles ilustrado con el punto de la obra nueva en el centro. */
import { View } from "react-native";
import Svg, { Line, Rect, Text as SvgText } from "react-native-svg";

import type { ObraMapa } from "@/lib/data";

import { Pin } from "./pin";
import { PinNuevo } from "./pin-nuevo";

export function UbicacionMap({ cercanas }: { centro: { lat: number; lng: number }; cercanas: ObraMapa[]; onMover: (c: { lat: number; lng: number }) => void }) {
  const cerca = cercanas.find((o) => o.distancia <= 100);
  return (
    <View className="flex-1 overflow-hidden bg-[#eef2f1]">
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute" }}>
        <Rect x="0" y="0" width="100" height="100" fill="#e9eeec" />
        {[8, 36, 64, 92].map((x) => [10, 42, 74].map((y) => <Rect key={`${x}-${y}`} x={x - 6} y={y} width="22" height="24" rx="1.5" fill="#f6f8f7" />))}
        <Rect x="58" y="74" width="22" height="24" rx="1.5" fill="#d6ead2" />
        {[6, 38, 70].map((y) => <Line key={"h" + y} x1="0" y1={y} x2="100" y2={y} stroke="#ffffff" strokeWidth="4" />)}
        {[0, 28, 56, 84].map((x) => <Line key={"v" + x} x1={x} y1="0" x2={x} y2="100" stroke="#ffffff" strokeWidth="4" />)}
        <SvgText x="40" y="37.2" fontSize="2.6" fill="#8d9aab" fontWeight="600">Viamonte</SvgText>
        <SvgText x="29.5" y="20" fontSize="2.6" fill="#8d9aab" fontWeight="600" rotation="90" originX="29.5" originY="20">Pueyrredón</SvgText>
      </Svg>
      {cerca ? (
        <View className="absolute" style={{ left: "62%", top: "36%" }}>
          <Pin obra={cerca} />
        </View>
      ) : null}
      <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
        <View className="absolute size-24 rounded-full bg-blue/10" />
        <View style={{ marginTop: -44 }}><PinNuevo /></View>
      </View>
    </View>
  );
}
