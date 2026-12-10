/**
 * Fotos de la obra: cámara o galería, hasta 5, optimizadas antes de subir
 * (lado mayor 1600 px, JPEG al 70 %) para que pesen menos.
 */
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { Platform, type ImageSourcePropType } from "react-native";

import { FOTOS, MAX_FOTOS } from "./data";

export type Foto = { id: string; source: ImageSourcePropType };

async function optimizar(uri: string): Promise<string> {
  const img = await ImageManipulator.manipulate(uri).resize({ width: 1600 }).renderAsync();
  const out = await img.saveAsync({ compress: 0.7, format: SaveFormat.JPEG });
  return out.uri;
}

const MUESTRAS = ["1047", "1043", "1041", "1045", "1044", "1048-2"];

/** Devuelve las fotos nuevas, o un texto de error para mostrar. */
export async function sumarFotos(origen: "camara" | "galeria", yaHay: number): Promise<Foto[] | string> {
  const lugar = MAX_FOTOS - yaHay;
  if (lugar <= 0) return `Ya cargaste las ${MAX_FOTOS} fotos permitidas.`;

  // Vista previa web: fotos de muestra en lugar de la cámara.
  if (Platform.OS === "web") {
    const k = MUESTRAS[yaHay % MUESTRAS.length];
    return [{ id: `${k}-${Date.now()}`, source: FOTOS[k] }];
  }

  const permiso = origen === "camara" ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permiso.granted) return origen === "camara" ? "Necesitamos permiso para usar la cámara. Activalo en los ajustes del teléfono." : "Necesitamos permiso para ver tus fotos. Activalo en los ajustes del teléfono.";

  const opciones: ImagePicker.ImagePickerOptions = { mediaTypes: ["images"], quality: 1, exif: false };
  const r = origen === "camara"
    ? await ImagePicker.launchCameraAsync(opciones)
    : await ImagePicker.launchImageLibraryAsync({ ...opciones, allowsMultipleSelection: true, selectionLimit: lugar });
  if (r.canceled) return [];
  const uris = await Promise.all(r.assets.slice(0, lugar).map((a) => optimizar(a.uri)));
  return uris.map((uri) => ({ id: uri, source: { uri } }));
}
