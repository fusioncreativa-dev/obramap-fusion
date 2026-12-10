import { Plus } from "lucide-react-native";
import { View } from "react-native";

/** Punto de la obra que se está registrando (azul marino con borde verde). */
export function PinNuevo() {
  return (
    <View style={{ alignItems: "center" }}>
      <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: "#002955", borderWidth: 3, borderColor: "#07b231", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 12px rgba(0,41,85,0.4)" }}>
        <Plus size={24} color="#ffffff" strokeWidth={3} />
      </View>
      <View style={{ width: 3, height: 12, backgroundColor: "#002955", borderRadius: 2 }} />
      <View style={{ width: 10, height: 4, borderRadius: 5, backgroundColor: "rgba(0,41,85,0.3)" }} />
    </View>
  );
}
