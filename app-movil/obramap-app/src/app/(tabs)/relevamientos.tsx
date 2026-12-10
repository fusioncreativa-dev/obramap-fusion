import { router } from "expo-router";
import { CalendarCheck, Camera, ChevronRight, CircleAlert, ClipboardList, Copy, Layers, MapPin, RefreshCw } from "lucide-react-native";
import { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Badge, Button, C, cn, Empty, T } from "@/components/ui";
import { ESTADO_ENVIO, pesos, REVISION, valorEnvio, type Envio, type EstadoEnvio } from "@/lib/data";
import { useApp } from "@/lib/store";

type Filtro = "todos" | EstadoEnvio;
const FILTROS: { id: Filtro; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "pendiente", label: "Pendientes" },
  { id: "aprobada", label: "Aprobados" },
  { id: "rechazada", label: "Rechazados" },
  { id: "duplicada", label: "Duplicados" },
  { id: "sincronizar", label: "Por sincronizar" },
];

/**
 * Mis relevamientos: obras y avances cargados, con su estado y el motivo si se rechazaron,
 * lo acumulado del mes (solo lo aprobado; lo pendiente figura "a confirmar") y la fecha de la próxima revisión.
 */
export default function Relevamientos() {
  const insets = useSafeAreaInsets();
  const { cuenta, envios: ENVIOS } = useApp();
  const [filtro, setFiltro] = useState<Filtro>("todos");

  // Aprobado en la revisión de diciembre (cuenta para el corte de este mes) y pendiente de revisión.
  const aprobadoMes = ENVIOS.filter((e) => e.estado === "aprobada" && e.revisada?.endsWith("/12/2026"));
  const pendientes = ENVIOS.filter((e) => e.estado === "pendiente");
  const acumulado = aprobadoMes.reduce((s, e) => s + valorEnvio(e), 0);
  const aConfirmar = pendientes.reduce((s, e) => s + valorEnvio(e), 0);

  const lista = useMemo(() => (filtro === "todos" ? ENVIOS : ENVIOS.filter((e) => e.estado === filtro)), [filtro, ENVIOS]);
  const cuantos = (f: Filtro) => (f === "todos" ? ENVIOS.length : ENVIOS.filter((e) => e.estado === f).length);

  const vacio = cuenta !== "habilitado";

  return (
    <View className="flex-1 bg-surface">
      {/* Resumen del mes */}
      <View className="bg-navy px-4 pb-5" style={{ paddingTop: insets.top + 14 }}>
        <Text className="font-display-semi text-lg text-white">Mis relevamientos</Text>
        <View className="mt-4 flex-row gap-3">
          <View className="flex-1 rounded-2xl bg-white/10 p-3.5">
            <Text className="font-medium text-xs text-white/70">Acumulado de {REVISION.mes}</Text>
            <Text className="mt-0.5 font-display text-[26px] leading-8 text-white">{pesos(vacio ? 0 : acumulado)}</Text>
            <Text className="font-sans text-xs text-white/70">{vacio ? "Sin cargas todavía" : `${aprobadoMes.length} aprobados`}</Text>
          </View>
          <View className="flex-1 rounded-2xl bg-white/10 p-3.5">
            <Text className="font-medium text-xs text-white/70">A confirmar</Text>
            <Text className="mt-0.5 font-display text-[26px] leading-8 text-amber">{pesos(vacio ? 0 : aConfirmar)}</Text>
            <Text className="font-sans text-xs text-white/70">{vacio ? "—" : `${pendientes.length} en revisión`}</Text>
          </View>
        </View>
        <View className="mt-3 flex-row items-center gap-2 rounded-2xl bg-green px-3.5 py-2.5">
          <CalendarCheck size={18} color={C.white} />
          <Text className="flex-1 font-semibold text-[13px] text-white">Próxima revisión: {REVISION.proximaLarga}</Text>
          <Text className="font-sans text-xs text-white/85">Corte {REVISION.corte.slice(0, 5)}</Text>
        </View>
      </View>

      {vacio ? (
        <View className="p-4">
          <Empty
            icon={ClipboardList}
            title="Todavía no cargaste obras"
            action={<Button size="md" onPress={() => router.push("/pendiente")}>Ver estado de mi cuenta</Button>}
          >
            Cuando el equipo habilite tu cuenta, acá vas a ver cada obra y avance que cargues, su estado y lo que acumulás en el mes.
          </Empty>
        </View>
      ) : (
        <FlatList
          data={lista}
          keyExtractor={(e) => e.id}
          contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 32 }}
          ListHeaderComponent={
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 6 }}>
              {FILTROS.map((f) => {
                const on = f.id === filtro;
                return (
                  <Pressable
                    key={f.id}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: on }}
                    onPress={() => setFiltro(f.id)}
                    className={cn("h-9 flex-row items-center gap-1.5 rounded-full border px-3.5", on ? "border-navy bg-navy" : "border-line bg-white")}
                  >
                    <Text className={cn("font-semibold text-[13px]", on ? "text-white" : "text-navy")}>{f.label}</Text>
                    <Text className={cn("font-medium text-xs", on ? "text-white/70" : "text-muted")}>{cuantos(f.id)}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          }
          ListEmptyComponent={<Empty title="Nada por acá" action={<Button size="sm" variant="outline" onPress={() => setFiltro("todos")}>Ver todos</Button>}>No tenés relevamientos con este estado.</Empty>}
          renderItem={({ item }) => <Item e={item} />}
          ListFooterComponent={<T className="mt-2 text-center text-xs leading-[18px] text-muted">Se paga solo lo aprobado, por transferencia a tu alias, después del corte mensual.</T>}
        />
      )}
    </View>
  );
}

function Item({ e }: { e: Envio }) {
  const est = ESTADO_ENVIO[e.estado];
  const valor = valorEnvio(e);
  const abrir = () => e.obraId && router.push({ pathname: "/obra/[id]", params: { id: e.obraId } });
  const Icon = e.clase === "avance" ? Layers : MapPin;
  const titulo = e.clase === "avance" ? `Avance · ${e.codigo}` : e.codigo ?? "Obra nueva";
  return (
    <Pressable onPress={abrir} disabled={!e.obraId} className="gap-2.5 rounded-card border border-line bg-white p-3.5 active:bg-surface">
      <View className="flex-row items-start gap-3">
        <View className={cn("size-10 items-center justify-center rounded-xl", e.clase === "avance" ? "bg-blue-50" : "bg-green-50")}>
          <Icon size={19} color={e.clase === "avance" ? C.blue : "#069a2a"} />
        </View>
        <View className="flex-1 gap-0.5">
          <View className="flex-row items-center justify-between gap-2">
            <Text className="font-semibold text-xs text-muted">{titulo}</Text>
            <Badge tone={est.tone}>{est.label}</Badge>
          </View>
          <T numberOfLines={1} className="font-semibold text-navy">{e.direccion}</T>
          <T numberOfLines={1} className="text-[13px] text-muted">
            {e.clase === "avance" ? `${e.etapaAnterior} → ${e.etapa}` : `${e.tipo} · ${e.etapa}`}
          </T>
        </View>
      </View>

      {e.motivo ? (
        <View className={cn("flex-row gap-2 rounded-xl p-2.5", e.estado === "rechazada" ? "bg-danger-50" : "bg-surface")}>
          {e.estado === "rechazada" ? <CircleAlert size={16} color={C.danger} /> : <Copy size={16} color={C.muted} />}
          <T className={cn("flex-1 text-[13px] leading-[18px]", e.estado === "rechazada" ? "text-danger" : "text-muted")}>
            <Text className="font-semibold">Motivo: </Text>{e.motivo}
          </T>
        </View>
      ) : null}

      <View className="flex-row items-center gap-3 border-t border-line pt-2.5">
        <View className="flex-row items-center gap-1"><Camera size={13} color={C.muted} /><T className="text-xs text-muted">{e.fotos}</T></View>
        <T className="flex-1 text-xs text-muted">Cargado el {e.fecha}{e.revisada ? ` · Revisado el ${e.revisada}` : ""}</T>
        <Text className={cn("font-bold text-sm", e.estado === "aprobada" ? "text-green-600" : e.estado === "pendiente" ? "text-amber-800" : "text-muted line-through")}>
          {pesos(valor)}
        </Text>
        {e.obraId ? <ChevronRight size={16} color={C.muted} /> : null}
      </View>
      {e.estado === "sincronizar" ? (
        <View className="flex-row items-center gap-1.5"><RefreshCw size={13} color={C.blue} /><T className="text-xs text-blue">Se envía cuando vuelva la señal</T></View>
      ) : null}
    </Pressable>
  );
}
