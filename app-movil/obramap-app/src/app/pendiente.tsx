import { router, useLocalSearchParams } from "expo-router";
import { Check, Clock, Hourglass, MapPinned, UserRound, X } from "lucide-react-native";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, C, Card, H, T, cn } from "@/components/ui";
import { useApp } from "@/lib/store";

type Paso = { titulo: string; texto: string; estado: "hecho" | "actual" | "proximo" };

/**
 * "Tu cuenta está pendiente de habilitación".
 * Se muestra al terminar el registro (?desde=registro) y cada vez que una cuenta
 * no habilitada toca "Registrar". Mientras tanto la persona puede ver el mapa.
 */
export default function Pendiente() {
  const insets = useSafeAreaInsets();
  const { desde } = useLocalSearchParams<{ desde?: string }>();
  const { usuario } = useApp();
  const recienRegistrado = desde === "registro";
  const nombre = usuario.nombre.split(" ")[0];

  const pasos: Paso[] = [
    { titulo: "Cuenta creada", texto: `Registrada el ${usuario.desde} con el alias ${usuario.alias}.`, estado: "hecho" },
    { titulo: "Revisión del equipo de ObraMap", texto: "Verificamos tus datos y habilitamos tu cuenta desde el administrador.", estado: "actual" },
    { titulo: "Empezás a cargar obras", texto: "Te avisamos por email y se activa el botón Registrar.", estado: "proximo" },
  ];

  const irAlMapa = () => (router.canGoBack() && !recienRegistrado ? router.back() : router.replace("/mapa"));

  return (
    <View className="flex-1 bg-surface">
      {/* Cabecera */}
      <View className="items-center bg-navy px-6 pb-10" style={{ paddingTop: insets.top + 12 }}>
        <View className="h-11 w-full flex-row justify-end">
          {recienRegistrado ? null : (
            <Pressable onPress={irAlMapa} accessibilityLabel="Cerrar" className="size-11 items-center justify-center rounded-full active:bg-white/10">
              <X size={24} color={C.white} />
            </Pressable>
          )}
        </View>
        <View className="size-[84px] items-center justify-center rounded-full bg-white/10">
          <View className="size-[60px] items-center justify-center rounded-full bg-amber">
            <Hourglass size={28} color={C.navy} strokeWidth={2.4} />
          </View>
        </View>
        <Text className="mt-5 text-center font-display text-[22px] leading-7 text-white">
          {recienRegistrado ? `¡Listo, ${nombre}!` : "Todavía no podés cargar obras"}
        </Text>
        <Text className="mt-2 text-center font-sans text-[15px] leading-[22px] text-white/80">
          Tu cuenta está pendiente de habilitación.{"\n"}Te avisamos por email apenas esté lista.
        </Text>
      </View>

      <ScrollView className="-mt-5 flex-1" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 24, gap: 16 }}>
        <Card className="p-5">
          <H className="mb-4 text-base">Cómo sigue</H>
          {pasos.map((p, i) => (
            <View key={p.titulo} className="flex-row gap-3.5">
              <View className="items-center">
                <View
                  className={cn(
                    "size-7 items-center justify-center rounded-full",
                    p.estado === "hecho" ? "bg-green" : p.estado === "actual" ? "bg-amber" : "border-2 border-line bg-white",
                  )}
                >
                  {p.estado === "hecho" ? <Check size={16} color={C.white} strokeWidth={3} /> : p.estado === "actual" ? <Clock size={15} color={C.navy} strokeWidth={2.6} /> : <Text className="font-bold text-xs text-muted">{i + 1}</Text>}
                </View>
                {i < pasos.length - 1 ? <View className={cn("my-1 w-0.5 flex-1", p.estado === "hecho" ? "bg-green" : "bg-line")} /> : null}
              </View>
              <View className={cn("flex-1 gap-0.5", i < pasos.length - 1 && "pb-5")}>
                <T className={cn("font-semibold", p.estado === "proximo" ? "text-muted" : "text-navy")}>{p.titulo}</T>
                <T className="text-sm leading-5 text-muted">{p.texto}</T>
                {p.estado === "actual" ? <T className="mt-1 font-semibold text-xs text-amber-800">En curso</T> : null}
              </View>
            </View>
          ))}
        </Card>

        <Card className="flex-row items-center gap-3.5 p-4">
          <View className="size-11 items-center justify-center rounded-full bg-blue-50">
            <MapPinned size={22} color={C.blue} />
          </View>
          <View className="flex-1">
            <T className="font-semibold text-navy">Mientras tanto, conocé el mapa</T>
            <T className="text-sm leading-5 text-muted">Mirá las obras ya relevadas en tu zona para no repetirlas.</T>
          </View>
        </Card>

        <View className="gap-3 pt-1">
          <Button onPress={irAlMapa}>Ver mapa de obras</Button>
          <Button variant="ghost" icon={UserRound} onPress={() => router.push("/cuenta")}>Revisar mis datos</Button>
        </View>
      </ScrollView>
    </View>
  );
}
