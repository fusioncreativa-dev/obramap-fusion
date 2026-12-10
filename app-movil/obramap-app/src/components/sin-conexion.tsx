import { router } from "expo-router";
import { ChevronRight, CloudOff, Plus } from "lucide-react-native";
import { FlatList, Pressable, Text, View } from "react-native";

import { distanciaTexto, OBRAS } from "@/lib/data";
import { useApp } from "@/lib/store";

import { EstadoMapaBadge, iconoTipo } from "./obra-ui";
import { Button, C, Notice, T } from "./ui";

/**
 * Modo sin conexión: no hay mapa de base. Se muestran las obras cercanas descargadas
 * (dirección, tipo y distancia) y con esos datos se avisa si hay una obra cercana al registrar.
 */
export function SinConexion() {
  const { cuenta } = useApp();
  const cercanas = [...OBRAS].sort((a, b) => a.distancia - b.distancia);
  return (
    <FlatList
      data={cercanas}
      keyExtractor={(o) => o.id}
      contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 32 }}
      ListHeaderComponent={
        <View className="mb-1 gap-3">
          <Notice tone="navy" icon={CloudOff} title="Estás sin conexión">
            Mostramos las obras de tu zona descargadas el 04/12 a las 08:15. Podés registrar obras igual: se envían solas cuando vuelva la señal.
          </Notice>
          <Button icon={Plus} onPress={() => router.push(cuenta === "habilitado" ? "/registrar" : "/pendiente")}>Registrar obra sin conexión</Button>
          <Text className="mt-2 font-display-semi text-base text-navy">Obras de la zona, por distancia ({cercanas.length})</Text>
        </View>
      }
      renderItem={({ item: o }) => {
        const Icon = iconoTipo(o.tipo);
        return (
          <Pressable
            onPress={() => router.push({ pathname: "/obra/[id]", params: { id: o.id } })}
            className="flex-row items-center gap-3 rounded-card border border-line bg-white p-3.5 active:bg-surface"
          >
            <View className="size-11 items-center justify-center rounded-xl bg-surface"><Icon size={21} color={C.navy} /></View>
            <View className="flex-1 gap-0.5">
              <T numberOfLines={1} className="font-semibold text-navy">{o.direccion}</T>
              <T numberOfLines={1} className="text-[13px] text-muted">{o.tipo} · {o.localidad}</T>
              <View className="mt-1 flex-row"><EstadoMapaBadge estado={o.estado} /></View>
            </View>
            <View className="items-end gap-1">
              <Text className="font-bold text-sm text-navy">{distanciaTexto(o.distancia)}</Text>
              <ChevronRight size={18} color={C.muted} />
            </View>
          </Pressable>
        );
      }}
      ListFooterComponent={<T className="mt-2 text-center text-xs text-muted">Lo que carguen otros relevadores mientras tanto se ve recién al sincronizar.</T>}
    />
  );
}
