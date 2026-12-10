import { Image, Text, View } from "react-native";

/** Logo ObraMap: isotipo + logotipo. `light` para fondos oscuros. */
export function Logo({ light = false, size = 36 }: { light?: boolean; size?: number }) {
  return (
    <View className="flex-row items-center gap-2" accessibilityLabel="ObraMap" accessible>
      <Image
        source={light ? require("../../assets/brand/icon-white.png") : require("../../assets/brand/icon.png")}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
      <Text className="font-display-x" style={{ fontSize: size * 0.72, lineHeight: size * 0.95, letterSpacing: -0.5 }}>
        <Text className={light ? "text-white" : "text-navy"}>Obra</Text>
        <Text className="text-green">Map</Text>
      </Text>
    </View>
  );
}
