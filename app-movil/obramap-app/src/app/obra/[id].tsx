import { router, useLocalSearchParams } from "expo-router";
import { CalendarClock, Hourglass, Info, Layers, MapPin, Navigation, SearchX, Tag, UserRound } from "lucide-react-native";
import type { LucideIcon } from "lucide-react-native";
import { Linking, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EstadoMapaBadge, EtapaBadge, iconoTipo } from "@/components/obra-ui";
import { ObrasMap } from "@/components/obras-map";
import { AppBar, Badge, Button, C, Card, Empty, Notice, T } from "@/components/ui";
import { distanciaTexto, getObra } from "@/lib/data";
import { useApp } from "@/lib/store";

function Fila({ icon: Icon, label, valor }: { icon: LucideIcon; label: string; valor: string }) {
  return (
    <View className="flex-row items-center gap-3 py-3">
      <View className="size-9 items-center justify-center rounded-full bg-surface"><Icon size={17} color={C.blue} /></View>
      <View className="flex-1">
        <T className="text-xs text-muted">{label}</T>
        <T className="font-semibold text-navy">{valor}</T>
      </View>
    </View>
  );
}

/**
 * Detalle de obra en la app: tipo, etapa, dirección y última actualización.
 * Sin fotos completas, profesional ni empresa (eso vive en el portal web).
 * Las obras en revisión no muestran quién las cargó.
 */
export default function DetalleObra() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { cuenta, envios } = useApp();
  const obra = getObra(id);

  if (!obra) {
    return (
      <View className="flex-1 bg-surface">
        <AppBar title="Obra" />
        <View className="p-5">
          <Empty icon={SearchX} title="No encontramos esta obra" action={<Button size="md" onPress={() => router.replace("/mapa")}>Volver al mapa</Button>}>
            Puede que se haya ocultado o que todavía no esté sincronizada.
          </Empty>
        </View>
      </View>
    );
  }

  const Icon = iconoTipo(obra.tipo);
  const pendienteAvance = envios.find((e) => e.clase === "avance" && e.obraId === obra.id && (e.estado === "pendiente" || e.estado === "sincronizar"));
  const habilitado = cuenta === "habilitado";
  const comoLlegar = () => {
    const q = `${obra.lat},${obra.lng}`;
    Linking.openURL(Platform.OS === "ios" ? `maps:0,0?q=${q}` : `https://www.google.com/maps/search/?api=1&query=${q}`);
  };

  return (
    <View className="flex-1 bg-surface">
      <AppBar title={obra.estado === "aprobada" ? `Obra ${obra.codigo}` : "Obra en revisión"} />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}>
        {/* Ubicación (mapa chico, sin interacción) */}
        <View className="h-44" pointerEvents="none">
          <ObrasMap obras={[obra]} seleccion={obra.id} onSelect={() => {}} />
        </View>

        <View className="-mt-6 gap-4 px-4">
          <Card className="p-4">
            <View className="flex-row items-start gap-3">
              <View className="size-12 items-center justify-center rounded-2xl bg-blue-50"><Icon size={24} color={C.blue} /></View>
              <View className="flex-1 gap-1">
                <Text className="font-display text-xl leading-6 text-navy">{obra.tipo}</Text>
                <View className="flex-row items-center gap-1">
                  <MapPin size={14} color={C.muted} />
                  <T className="flex-1 text-sm text-muted">{obra.direccion} · {obra.localidad}, {obra.departamento}</T>
                </View>
              </View>
            </View>
            <View className="mt-3 flex-row flex-wrap gap-1.5">
              <EstadoMapaBadge estado={obra.estado} />
              <EtapaBadge etapa={obra.etapa} />
              {obra.mia ? <Badge tone="blue">Cargada por vos</Badge> : null}
            </View>
          </Card>

          {obra.estado === "revision" ? (
            <Notice tone="amber" icon={Hourglass} title="Esta obra está en revisión">
              {obra.mia
                ? "La cargaste vos. Se resuelve en la próxima revisión del equipo."
                : "Ya la cargó otro relevador. Si es la que estás viendo, no la registres de nuevo."}
            </Notice>
          ) : null}
          {pendienteAvance ? (
            <Notice tone="blue" icon={Layers} title="Tenés un avance en revisión">
              {`${pendienteAvance.etapaAnterior} → ${pendienteAvance.etapa}, enviado el ${pendienteAvance.fecha}.`}
            </Notice>
          ) : null}

          <Card className="px-4 py-1">
            <Fila icon={Layers} label="Etapa actual" valor={obra.etapa} />
            <View className="h-px bg-line" />
            <Fila icon={Tag} label="Tipo de obra" valor={obra.tipo} />
            <View className="h-px bg-line" />
            <Fila icon={CalendarClock} label="Última actualización" valor={obra.actualizada} />
            <View className="h-px bg-line" />
            <Fila icon={Navigation} label="Distancia desde tu ubicación" valor={distanciaTexto(obra.distancia)} />
            {obra.estado === "revision" && !obra.mia ? (
              <>
                <View className="h-px bg-line" />
                <Fila icon={UserRound} label="Cargada por" valor="Se muestra al aprobarse" />
              </>
            ) : null}
          </Card>

          <View className="flex-row gap-2.5 px-1">
            <Info size={16} color={C.muted} />
            <T className="flex-1 text-xs leading-[18px] text-muted">
              En la app no se muestran las fotos, el profesional ni la empresa. La ficha completa está en el portal web de ObraMap.
            </T>
          </View>
        </View>
      </ScrollView>

      {/* Acciones fijas abajo */}
      <View className="absolute inset-x-0 bottom-0 flex-row gap-2.5 border-t border-line bg-white px-4 pt-3" style={{ paddingBottom: insets.bottom + 12 }}>
        <Button variant="outline" icon={Navigation} className="flex-1" onPress={comoLlegar}>Cómo llegar</Button>
        {obra.estado === "aprobada" ? (
          <Button
            className="flex-1"
            disabled={!!pendienteAvance}
            onPress={() => router.push(habilitado ? { pathname: "/avance/[id]", params: { id: obra.id } } : "/pendiente")}
          >
            Agregar avance
          </Button>
        ) : null}
      </View>
    </View>
  );
}
