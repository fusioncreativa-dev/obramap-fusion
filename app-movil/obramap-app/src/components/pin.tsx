import { HardHat } from "lucide-react-native";
import { View } from "react-native";

import type { ObraMapa } from "@/lib/data";

export const PIN_COLOR = { aprobada: "#07b231", revision: "#f5b301" } as const;

/** Marcador de obra: verde = aprobada, ámbar = en revisión; con aro azul las cargadas por el relevador. */
export function Pin({ obra, activo = false }: { obra: Pick<ObraMapa, "estado" | "mia">; activo?: boolean }) {
  const s = activo ? 40 : 32;
  const color = PIN_COLOR[obra.estado];
  return (
    <View style={{ alignItems: "center", width: s + 8 }}>
      <View
        style={{
          width: s, height: s, borderRadius: s / 2, backgroundColor: color, alignItems: "center", justifyContent: "center",
          borderWidth: obra.mia ? 3 : 2.5, borderColor: obra.mia ? "#01559a" : "#ffffff",
          boxShadow: "0 2px 6px rgba(0,41,85,0.35)",
        }}
      >
        <HardHat size={activo ? 20 : 16} color={obra.estado === "revision" ? "#002955" : "#ffffff"} strokeWidth={2.4} />
      </View>
      <View style={{ width: 0, height: 0, marginTop: -2, borderLeftWidth: 6, borderRightWidth: 6, borderTopWidth: 8, borderLeftColor: "transparent", borderRightColor: "transparent", borderTopColor: obra.mia ? "#01559a" : color }} />
    </View>
  );
}
