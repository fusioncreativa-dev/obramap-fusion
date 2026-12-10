import { router } from "expo-router";
import { Tabs, type BottomTabBarProps } from "expo-router/js-tabs";
import { ClipboardList, Map, Plus, UserRound, type LucideIcon } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { C, cn } from "@/components/ui";
import { useApp } from "@/lib/store";

const ITEMS: Record<string, { label: string; icon: LucideIcon }> = {
  mapa: { label: "Mapa", icon: Map },
  nueva: { label: "Registrar", icon: Plus },
  relevamientos: { label: "Relevamientos", icon: ClipboardList },
  cuenta: { label: "Mi cuenta", icon: UserRound },
};

/** Menú inferior: Mapa · Registrar (acción principal) · Mis relevamientos · Mi cuenta. */
function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { cuenta } = useApp();
  return (
    <View className="flex-row border-t border-line bg-white px-2 pt-2" style={{ paddingBottom: Math.max(insets.bottom, 10) }}>
      {state.routes.map((route, i) => {
        const item = ITEMS[route.name];
        if (!item) return null;
        const focused = state.index === i;
        const accion = route.name === "nueva";
        const Icon = item.icon;
        const onPress = () => {
          if (accion) {
            // Registrar abre el flujo de carga (pantalla completa), no una pestaña.
            router.push(cuenta === "habilitado" ? "/registrar" : "/pendiente");
            return;
          }
          if (!focused) navigateToTab(route.key);
        };
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={item.label}
            onPress={onPress}
            className="flex-1 items-center gap-1"
          >
            {accion ? (
              <View className="-mt-1 size-[34px] items-center justify-center rounded-full bg-green">
                <Plus size={22} color={C.white} strokeWidth={2.6} />
              </View>
            ) : (
              <View className={cn("h-[34px] w-14 items-center justify-center rounded-full", focused && "bg-green-50")}>
                <Icon size={22} color={focused ? C.green : C.muted} strokeWidth={focused ? 2.4 : 2} />
              </View>
            )}
            <Text numberOfLines={1} className={cn("text-[11px]", focused || accion ? "font-semibold" : "font-medium", focused || accion ? "text-green-600" : "text-muted")}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="mapa" />
      <Tabs.Screen name="nueva" />
      <Tabs.Screen name="relevamientos" />
      <Tabs.Screen name="cuenta" />
    </Tabs>
  );
}
