import { router } from "expo-router";
import { ChevronRight, Hourglass, LocateFixed, MapPin, Navigation, Plus, X } from "lucide-react-native";
import { useMemo, useRef, useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Logo } from "@/components/logo";
import { EstadoMapaBadge, EtapaBadge, iconoTipo } from "@/components/obra-ui";
import { ObrasMap, type ObrasMapRef } from "@/components/obras-map";
import { PIN_COLOR } from "@/components/pin";
import { SinConexion } from "@/components/sin-conexion";
import { Button, C, cn, shadow, T } from "@/components/ui";
import { distanciaTexto, FOTOS, OBRAS, type ObraMapa } from "@/lib/data";
import { useApp } from "@/lib/store";

type Filtro = "todas" | "aprobada" | "revision" | "mias";
const FILTROS: { id: Filtro; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "aprobada", label: "Aprobadas" },
  { id: "revision", label: "En revisión" },
  { id: "mias", label: "Mías" },
];

/**
 * Mapa de obras de solo lectura: aprobadas y en revisión, para no cargar duplicados.
 * Sin conexión se reemplaza por la lista de obras cercanas descargadas.
 */
export default function Mapa() {
  const insets = useSafeAreaInsets();
  const { cuenta, online } = useApp();
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [sel, setSel] = useState<string | null>(null);
  const map = useRef<ObrasMapRef>(null);

  const obras = useMemo(
    () => OBRAS.filter((o) => (filtro === "todas" ? true : filtro === "mias" ? o.mia : o.estado === filtro)),
    [filtro],
  );
  const obra = sel ? OBRAS.find((o) => o.id === sel) : undefined;
  const pendiente = cuenta !== "habilitado";

  const registrarAqui = () => router.push(pendiente ? "/pendiente" : "/registrar");

  return (
    <View className="flex-1 bg-surface">
      {/* Cabecera */}
      <View className="bg-navy pb-3" style={{ paddingTop: insets.top + 8 }}>
        <View className="h-11 flex-row items-center justify-between px-4">
          <Logo light size={28} />
          <View className="flex-row items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
            <View className={cn("size-2 rounded-full", online ? "bg-green" : "bg-amber")} />
            <Text className="font-medium text-xs text-white">{online ? "Zona descargada" : "Sin conexión"}</Text>
          </View>
        </View>
        {online ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingTop: 8 }}>
            {FILTROS.map((f) => {
              const on = f.id === filtro;
              return (
                <Pressable
                  key={f.id}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: on }}
                  onPress={() => { setFiltro(f.id); setSel(null); }}
                  className={cn("h-9 flex-row items-center gap-1.5 rounded-full px-4", on ? "bg-green" : "bg-white")}
                >
                  {f.id === "aprobada" || f.id === "revision" ? (
                    <View className="size-2 rounded-full" style={{ backgroundColor: on ? C.white : PIN_COLOR[f.id] }} />
                  ) : null}
                  <Text className={cn("font-semibold text-sm", on ? "text-white" : "text-navy")}>{f.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}
      </View>

      {pendiente ? (
        <Pressable onPress={() => router.push("/pendiente")} className="flex-row items-center gap-2.5 border-b border-amber bg-amber-50 px-4 py-2.5">
          <Hourglass size={17} color="#8a6400" />
          <T className="flex-1 text-[13px] leading-[18px] text-amber-800">Tu cuenta está pendiente de habilitación. Podés mirar el mapa; cargar obras se activa cuando te habiliten.</T>
          <ChevronRight size={18} color="#8a6400" />
        </Pressable>
      ) : null}

      {!online ? (
        <SinConexion />
      ) : (
        <View className="flex-1">
          <ObrasMap ref={map} obras={obras} seleccion={sel} onSelect={setSel} />

          {/* Controles flotantes */}
          <View className="absolute right-4 top-4 gap-2">
            <Pressable accessibilityLabel="Ir a mi ubicación" onPress={() => map.current?.centrar()} className="size-11 items-center justify-center rounded-full bg-white active:bg-surface" style={shadow.float}>
              <LocateFixed size={21} color={C.navy} />
            </Pressable>
          </View>
          <View className="absolute left-4 top-4 gap-1.5 rounded-2xl bg-white/95 px-3 py-2.5" style={shadow.card}>
            <Leyenda color={PIN_COLOR.aprobada} texto="Aprobada" />
            <Leyenda color={PIN_COLOR.revision} texto="En revisión" />
            <Leyenda color="#ffffff" borde texto="Cargada por vos" />
          </View>

          <View className="absolute inset-x-4 bottom-4 gap-3">
            {obra ? <TarjetaObra obra={obra} pendiente={pendiente} onClose={() => setSel(null)} /> : null}
            {!obra ? (
              <View className="items-center">
                <Button icon={Plus} onPress={registrarAqui} className="px-7" style={shadow.float}>Registrar obra aquí</Button>
              </View>
            ) : null}
          </View>
        </View>
      )}
    </View>
  );
}

function Leyenda({ color, texto, borde }: { color: string; texto: string; borde?: boolean }) {
  return (
    <View className="flex-row items-center gap-2">
      <View className="size-3 rounded-full" style={{ backgroundColor: color, borderWidth: borde ? 2.5 : 0, borderColor: C.blue }} />
      <Text className="font-medium text-xs text-ink">{texto}</Text>
    </View>
  );
}

/** Tarjeta al tocar un marcador: tipo, etapa, dirección y última actualización (sin fotos completas ni empresa). */
function TarjetaObra({ obra, pendiente, onClose }: { obra: ObraMapa; pendiente: boolean; onClose: () => void }) {
  const Icon = iconoTipo(obra.tipo);
  const avance = () => router.push(pendiente ? "/pendiente" : { pathname: "/avance/[id]", params: { id: obra.id } });
  return (
    <View className="rounded-card bg-white p-4" style={shadow.float}>
      <View className="flex-row gap-3">
        {obra.foto && obra.estado === "aprobada" ? (
          <Image source={FOTOS[obra.foto]} style={{ width: 64, height: 64, borderRadius: 12 }} accessibilityLabel="Miniatura de la obra" />
        ) : (
          <View className="size-16 items-center justify-center rounded-xl bg-surface"><Icon size={26} color={C.muted} /></View>
        )}
        <View className="flex-1 gap-0.5">
          <View className="flex-row items-center gap-2">
            <Text numberOfLines={1} className="flex-1 font-display-semi text-base text-navy">{obra.tipo}</Text>
            <Pressable onPress={onClose} hitSlop={10} accessibilityLabel="Cerrar"><X size={20} color={C.muted} /></Pressable>
          </View>
          <View className="flex-row items-center gap-1">
            <MapPin size={14} color={C.muted} />
            <T numberOfLines={1} className="flex-1 text-[13px] text-muted">{obra.direccion}, {obra.localidad}</T>
          </View>
          <View className="mt-1.5 flex-row flex-wrap gap-1.5">
            <EstadoMapaBadge estado={obra.estado} />
            <EtapaBadge etapa={obra.etapa} />
          </View>
        </View>
      </View>
      <View className="mt-3 flex-row items-center gap-1.5 border-t border-line pt-3">
        <Navigation size={13} color={C.muted} />
        <T className="text-xs text-muted">A {distanciaTexto(obra.distancia)} · Actualizada el {obra.actualizada}{obra.mia ? " · Cargada por vos" : ""}</T>
      </View>
      <View className="mt-3 flex-row gap-2">
        <Button size="md" variant="outline" className="flex-1" onPress={() => router.push({ pathname: "/obra/[id]", params: { id: obra.id } })}>Ver obra</Button>
        {obra.estado === "aprobada" ? (
          <Button size="md" className="flex-1" onPress={avance}>Agregar avance</Button>
        ) : null}
      </View>
    </View>
  );
}
