import { Camera, CircleAlert, ImagePlus, Images, Star, X } from "lucide-react-native";
import { Image, Pressable, Text, View } from "react-native";

import { MAX_FOTOS } from "@/lib/data";
import type { Foto } from "@/lib/fotos";

import { Button, C, cn, Notice, T } from "./ui";

/** Grilla de fotos (hasta 5): la primera es la principal; quitar, elegir principal, cámara o galería. */
export function FotosGrid({ fotos, error, onAgregar, onQuitar, onPrincipal }: {
  fotos: Foto[]; error?: string; onAgregar: (o: "camara" | "galeria") => void; onQuitar: (id: string) => void; onPrincipal: (id: string) => void;
}) {
  const lleno = fotos.length >= MAX_FOTOS;
  return (
    <>
      <View className="flex-row flex-wrap gap-2.5">
        {fotos.map((f, i) => (
          <View key={f.id} className={cn("overflow-hidden rounded-2xl bg-line", i === 0 ? "h-44 w-full" : "h-24 w-[31%]")}>
            <Image source={f.source} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
            {i === 0 ? (
              <View className="absolute left-2 top-2 flex-row items-center gap-1 rounded-full bg-navy/85 px-2.5 py-1">
                <Star size={12} color={C.amber} fill={C.amber} />
                <Text className="font-semibold text-[11px] text-white">Principal</Text>
              </View>
            ) : (
              <Pressable onPress={() => onPrincipal(f.id)} accessibilityLabel="Usar como principal" className="absolute bottom-1.5 left-1.5 size-7 items-center justify-center rounded-full bg-navy/70">
                <Star size={13} color={C.white} />
              </Pressable>
            )}
            <Pressable onPress={() => onQuitar(f.id)} accessibilityLabel="Quitar foto" className="absolute right-1.5 top-1.5 size-7 items-center justify-center rounded-full bg-navy/80">
              <X size={15} color={C.white} />
            </Pressable>
          </View>
        ))}
        {fotos.length === 0 ? (
          <Pressable onPress={() => onAgregar("camara")} className="h-44 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-white active:bg-surface">
            <View className="size-14 items-center justify-center rounded-full bg-green-50"><Camera size={26} color={C.green} /></View>
            <T className="font-semibold text-navy">Sacá la primera foto</T>
            <T className="text-xs text-muted">Hasta {MAX_FOTOS} fotos · se optimizan solas para que pesen menos</T>
          </Pressable>
        ) : !lleno ? (
          <Pressable onPress={() => onAgregar("camara")} className="h-24 w-[31%] items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-line bg-white active:bg-surface">
            <ImagePlus size={22} color={C.muted} />
            <Text className="font-medium text-xs text-muted">Sumar</Text>
          </Pressable>
        ) : null}
      </View>

      {error ? <Notice tone="danger" icon={CircleAlert}>{error}</Notice> : null}

      <View className="flex-row gap-2.5">
        <Button variant="secondary" icon={Camera} className="flex-1" size="md" disabled={lleno} onPress={() => onAgregar("camara")}>Cámara</Button>
        <Button variant="outline" icon={Images} className="flex-1" size="md" disabled={lleno} onPress={() => onAgregar("galeria")}>Galería</Button>
      </View>

    </>
  );
}
