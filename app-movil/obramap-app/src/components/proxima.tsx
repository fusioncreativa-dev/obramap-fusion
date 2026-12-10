import { Hammer } from "lucide-react-native";
import { View } from "react-native";

import { AppBar, Empty } from "./ui";

/** Marcador temporal para las pantallas de las próximas tandas de diseño. */
export function Proxima({ titulo, back = false }: { titulo: string; back?: boolean }) {
  return (
    <View className="flex-1 bg-surface">
      <AppBar title={titulo} back={back} />
      <View className="p-5">
        <Empty icon={Hammer} title="Próxima tanda de diseño">
          Esta pantalla se diseña en las próximas entregas.
        </Empty>
      </View>
    </View>
  );
}
