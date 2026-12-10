import { Redirect, router, useLocalSearchParams } from "expo-router";
import { Check, CloudOff, Flag, Hourglass, MapPin, SearchX } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FotosGrid } from "@/components/fotos-grid";
import { EtapaBadge, iconoTipo } from "@/components/obra-ui";
import { AppBar, Button, C, Card, Chips, cn, Empty, Field, H, Notice, T } from "@/components/ui";
import { etapasPosteriores, getObra, MAX_FOTOS, pesos, REVISION, VALOR_AVANCE, type Etapa } from "@/lib/data";
import { sumarFotos, type Foto } from "@/lib/fotos";
import { useApp } from "@/lib/store";

/**
 * Agregar avance sobre una obra aprobada: solo se ofrecen etapas posteriores a la actual,
 * con 1 a 5 fotos. Es un registro propio que sigue la misma revisión que las obras.
 */
export default function AgregarAvance() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { cuenta, online, envios, agregarEnvio } = useApp();
  const obra = getObra(id);
  const [etapa, setEtapa] = useState<Etapa | "">("");
  const [nota, setNota] = useState("");
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [err, setErr] = useState<{ etapa?: string; fotos?: string }>({});
  const [errorFotos, setErrorFotos] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [listo, setListo] = useState(false);

  if (cuenta !== "habilitado") return <Redirect href="/pendiente" />;

  if (!obra || obra.estado !== "aprobada") {
    return (
      <View className="flex-1 bg-surface">
        <AppBar title="Agregar avance" />
        <View className="p-5">
          <Empty icon={SearchX} title="No se puede agregar un avance" action={<Button size="md" onPress={() => router.back()}>Volver</Button>}>
            Los avances se cargan sobre obras aprobadas. Si la obra está en revisión, esperá a que se resuelva.
          </Empty>
        </View>
      </View>
    );
  }

  const opciones = etapasPosteriores(obra.etapa);
  const enRevision = envios.find((e) => e.clase === "avance" && e.obraId === obra.id && (e.estado === "pendiente" || e.estado === "sincronizar"));
  const Icon = iconoTipo(obra.tipo);

  const agregarFoto = async (o: "camara" | "galeria") => {
    setErrorFotos("");
    const r = await sumarFotos(o, fotos.length);
    if (typeof r === "string") return setErrorFotos(r);
    setFotos((p) => [...p, ...r].slice(0, MAX_FOTOS));
    setErr((p) => ({ ...p, fotos: undefined }));
  };

  const enviar = () => {
    const e: typeof err = {};
    if (!etapa) e.etapa = "Elegí la etapa que ves hoy.";
    if (!fotos.length) e.fotos = "Sumá al menos una foto del avance.";
    setErr(e);
    if (Object.keys(e).length) return;
    setEnviando(true);
    setTimeout(() => {
      agregarEnvio({
        id: `A-${320 + Math.floor(Math.random() * 60)}`, clase: "avance", codigo: obra.codigo, obraId: obra.id,
        direccion: obra.direccion, localidad: obra.localidad, tipo: obra.tipo, etapa: etapa as Etapa, etapaAnterior: obra.etapa,
        fecha: "04/12/2026", estado: online ? "pendiente" : "sincronizar", fotos: fotos.length,
      });
      setEnviando(false);
      setListo(true);
    }, 1000);
  };

  if (listo) {
    return (
      <View className="flex-1 items-center justify-center bg-white px-7" style={{ paddingBottom: insets.bottom }}>
        <View className={cn("size-24 items-center justify-center rounded-full", online ? "bg-green-50" : "bg-blue-50")}>
          <View className={cn("size-16 items-center justify-center rounded-full", online ? "bg-green" : "bg-blue")}>
            {online ? <Check size={34} color={C.white} strokeWidth={3} /> : <CloudOff size={30} color={C.white} />}
          </View>
        </View>
        <H className="mt-6 text-center text-[24px]">{online ? "¡Avance enviado!" : "Avance guardado"}</H>
        <T className="mt-2 text-center leading-[22px] text-muted">
          {`${obra.codigo}: ${obra.etapa} → ${etapa}. `}
          {online ? `Se revisa el ${REVISION.proximaLarga} y, al aprobarse, se suma a la bitácora de la obra.` : "Se envía solo cuando vuelva la señal."}
        </T>
        <View className="mt-5 w-full flex-row items-center justify-between rounded-2xl bg-surface px-4 py-3.5">
          <T className="text-sm text-muted">Si se aprueba sumás</T>
          <Text className="font-display text-xl text-green-600">{pesos(VALOR_AVANCE)}</Text>
        </View>
        <View className="mt-8 w-full gap-3">
          <Button onPress={() => router.replace("/mapa")}>Volver al mapa</Button>
          <Button variant="outline" onPress={() => router.replace("/relevamientos")}>Ver mis relevamientos</Button>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-surface">
      <AppBar title="Agregar avance" subtitle={online ? obra.codigo : `${obra.codigo} · sin conexión`} />
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={{ padding: 16, gap: 18, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
          <Card className="flex-row items-center gap-3 p-3.5">
            <View className="size-12 items-center justify-center rounded-xl bg-blue-50"><Icon size={22} color={C.blue} /></View>
            <View className="flex-1 gap-1">
              <T className="font-semibold text-navy">{obra.tipo}</T>
              <View className="flex-row items-center gap-1"><MapPin size={13} color={C.muted} /><T className="flex-1 text-[13px] text-muted">{obra.direccion} · {obra.localidad}</T></View>
              <View className="flex-row items-center gap-1.5"><T className="text-xs text-muted">Etapa actual</T><EtapaBadge etapa={obra.etapa} /></View>
            </View>
          </Card>

          {enRevision ? (
            <Notice tone="amber" icon={Hourglass} title="Ya hay un avance en revisión">
              {`${enRevision.etapaAnterior} → ${enRevision.etapa}, enviado el ${enRevision.fecha}. Podés cargar otro cuando se resuelva.`}
            </Notice>
          ) : opciones.length === 0 ? (
            <Empty icon={Flag} title="Esta obra ya figura como finalizada">No hay etapas posteriores para cargar.</Empty>
          ) : (
            <>
              <Field label="¿En qué etapa está hoy?" error={err.etapa} hint={`Solo se muestran las etapas posteriores a ${obra.etapa}.`}>
                <Chips value={etapa} options={opciones} onChange={setEtapa} />
              </Field>

              <View className="gap-3">
                <View className="flex-row items-end justify-between">
                  <Text className="font-semibold text-sm text-navy">Fotos del avance</Text>
                  <Text className="font-bold text-sm text-navy">{fotos.length} de {MAX_FOTOS}</Text>
                </View>
                <FotosGrid
                  fotos={fotos}
                  error={err.fotos || errorFotos}
                  onAgregar={agregarFoto}
                  onQuitar={(fid) => setFotos((p) => p.filter((f) => f.id !== fid))}
                  onPrincipal={(fid) => setFotos((p) => [...p.filter((f) => f.id === fid), ...p.filter((f) => f.id !== fid)])}
                />
              </View>

              <Field label="Observaciones" optional>
                <TextInput
                  multiline
                  value={nota}
                  onChangeText={setNota}
                  placeholder="Ej.: ladrillo visto en el bloque A; el B sigue en estructura."
                  placeholderTextColor="#8d9aab"
                  className="min-h-[88px] rounded-field border border-line bg-white px-4 py-3 font-sans text-base text-ink"
                  style={{ textAlignVertical: "top", outlineStyle: "none" } as object}
                  maxLength={500}
                />
              </Field>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {!enRevision && opciones.length ? (
        <View className="gap-2 border-t border-line bg-white px-4 pt-3" style={{ paddingBottom: insets.bottom + 12 }}>
          <T className="text-center text-xs text-muted">Si se aprueba sumás {pesos(VALOR_AVANCE)}</T>
          <Button onPress={enviar} loading={enviando}>{online ? "Enviar avance" : "Guardar sin conexión"}</Button>
        </View>
      ) : null}
    </View>
  );
}
