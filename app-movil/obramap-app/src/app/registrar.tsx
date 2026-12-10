import { Redirect, router, useLocalSearchParams } from "expo-router";
import {
  Check, CircleAlert, CloudOff, Crosshair, Layers, LocateFixed, MapPin, Move, TriangleAlert, X,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { FotosGrid } from "@/components/fotos-grid";
import { EstadoMapaBadge, EtapaBadge, iconoTipo } from "@/components/obra-ui";
import { AppBar, Button, C, Card, Chips, cn, Field, H, Input, Notice, Select, T } from "@/components/ui";
import { UbicacionMap } from "@/components/ubicacion-map";
import {
  CARTELES, DEPARTAMENTOS, distanciaTexto, ETAPAS, MAX_FOTOS, OBRAS, pesos, REVISION, TIPOS_OBRA, VALOR_OBRA,
  type Cartel, type Departamento, type Etapa, type ObraMapa, type TipoObra,
} from "@/lib/data";
import { sumarFotos, type Foto } from "@/lib/fotos";
import { obrasCercanas, tomarUbicacion, type Ubicacion } from "@/lib/gps";
import { useApp } from "@/lib/store";

type Paso = 1 | 2 | 3;
const PASOS = ["Ubicación", "Datos", "Fotos"] as const;

type Datos = { tipo: TipoObra | ""; etapa: Etapa | ""; cartel: Cartel | ""; observaciones: string };

/**
 * Registrar obra en 3 pasos: 1) ubicación GPS (o punto en el mapa), 2) datos, 3) fotos (1 a 5, optimizadas).
 * Al tomar el GPS, si hay una obra aprobada o en revisión a menos de 50 m aparece el aviso
 * "Ya existe una obra cercana" (ver la obra / agregar un avance / continuar). Es un aviso, no un bloqueo.
 * Funciona sin conexión: queda "Por sincronizar" y se envía sola al volver la señal.
 */
export default function Registrar() {
  const insets = useSafeAreaInsets();
  const { online, cuenta, agregarEnvio } = useApp();
  const params = useLocalSearchParams<{ paso?: string }>();
  const [paso, setPaso] = useState<Paso>((Number(params.paso) as Paso) || 1);

  // Paso 1
  const [gps, setGps] = useState<"buscando" | "ok" | "error">("buscando");
  const [ubi, setUbi] = useState<Ubicacion | null>(null);
  const [cercana, setCercana] = useState<{ obra: ObraMapa; distancia: number } | null>(null);
  const [avisoVisto, setAvisoVisto] = useState(false);
  // Paso 2
  const [d, setD] = useState<Datos>({ tipo: "", etapa: "", cartel: "", observaciones: "" });
  // Paso 3
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [errorFotos, setErrorFotos] = useState("");
  const [err, setErr] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState(false);
  const [listo, setListo] = useState<null | "enviada" | "guardada">(null);

  const buscar = () => {
    setGps("buscando");
    tomarUbicacion()
      .then((u) => {
        setUbi(u);
        setGps("ok");
        const c = obrasCercanas(u)[0];
        setCercana(c ?? null);
      })
      .catch(() => setGps("error"));
  };
  useEffect(buscar, []);

  if (cuenta !== "habilitado") return <Redirect href="/pendiente" />;

  const otra = () => {
    setPaso(1); setD({ tipo: "", etapa: "", cartel: "", observaciones: "" }); setFotos([]); setErr({});
    setAvisoVisto(false); setListo(null); buscar();
  };

  const setUbiCampo = <K extends keyof Ubicacion>(k: K, v: Ubicacion[K]) => setUbi((p) => (p ? { ...p, [k]: v } : p));

  const validar = (p: Paso) => {
    const e: Record<string, string> = {};
    if (p === 1) {
      if (!ubi) e.gps = "Necesitamos la ubicación de la obra.";
      if (!ubi?.direccion.trim()) e.direccion = "Escribí calle y altura.";
      if (!ubi?.departamento) e.departamento = "Elegí el departamento.";
      if (!ubi?.localidad.trim()) e.localidad = "Escribí la localidad.";
    }
    if (p === 2) {
      if (!d.tipo) e.tipo = "Elegí el tipo de obra.";
      if (!d.etapa) e.etapa = "Elegí el avance que ves hoy.";
    }
    if (p === 3 && fotos.length === 0) e.fotos = "Sumá al menos una foto de la obra.";
    setErr(e);
    return Object.keys(e).length === 0;
  };

  const siguiente = () => {
    if (!validar(paso)) return;
    if (paso < 3) setPaso((paso + 1) as Paso);
    else enviar();
  };

  const enviar = () => {
    setEnviando(true);
    setTimeout(() => {
      agregarEnvio({
        id: `E-${2300 + Math.floor(Math.random() * 90)}`,
        clase: "obra",
        direccion: ubi!.direccion,
        localidad: ubi!.localidad,
        tipo: d.tipo as TipoObra,
        etapa: d.etapa as Etapa,
        fecha: "04/12/2026",
        estado: online ? "pendiente" : "sincronizar",
        fotos: fotos.length,
      });
      setEnviando(false);
      setListo(online ? "enviada" : "guardada");
    }, 1100);
  };

  const agregarFoto = async (origen: "camara" | "galeria") => {
    setErrorFotos("");
    const r = await sumarFotos(origen, fotos.length);
    if (typeof r === "string") return setErrorFotos(r);
    setFotos((p) => [...p, ...r].slice(0, MAX_FOTOS));
    setErr((p) => ({ ...p, fotos: "" }));
  };

  const cercanaId = cercana?.obra.id;

  if (listo) return <Exito estado={listo} tipo={d.tipo as TipoObra} direccion={ubi?.direccion ?? ""} onOtra={otra} />;

  return (
    <View className="flex-1 bg-surface">
      <AppBar
        title="Registrar obra"
        subtitle={online ? undefined : "Sin conexión · se guarda en el teléfono"}
        onBack={() => (paso > 1 ? setPaso((paso - 1) as Paso) : router.back())}
        right={
          <Pressable onPress={() => router.back()} accessibilityLabel="Cancelar" className="size-11 items-center justify-center rounded-full active:bg-white/10">
            <X size={22} color={C.white} />
          </Pressable>
        }
      />
      <Stepper paso={paso} />

      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {paso === 1 ? (
          <PasoUbicacion
            gps={gps}
            ubi={ubi}
            err={err}
            cercana={cercana}
            onReintentar={buscar}
            onCampo={setUbiCampo}
            onVerAviso={() => setAvisoVisto(false)}
          />
        ) : paso === 2 ? (
          <ScrollView contentContainerStyle={{ padding: 16, gap: 20, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
            <Resumen ubi={ubi!} onEditar={() => setPaso(1)} />
            <Field label="Tipo de obra" error={err.tipo}>
              <Select title="Tipo de obra" placeholder="Elegí el tipo" value={d.tipo} options={TIPOS_OBRA} onChange={(v) => setD({ ...d, tipo: v })} invalid={!!err.tipo} />
            </Field>
            <Field label="Avance" error={err.etapa} hint="La etapa que se ve hoy desde la calle. Si no estás seguro, elegí Desconocido.">
              <Chips value={d.etapa} options={ETAPAS} onChange={(v) => setD({ ...d, etapa: v })} />
            </Field>
            <Field label="Cartel visible" optional>
              <Chips value={d.cartel} options={CARTELES} onChange={(v) => setD({ ...d, cartel: v === d.cartel ? "" : v })} />
            </Field>
            <Field label="Observaciones" optional>
              <TextInput
                multiline
                value={d.observaciones}
                onChangeText={(v) => setD({ ...d, observaciones: v })}
                placeholder="Ej.: cartel con datos del director técnico, movimiento de suelos en todo el frente."
                placeholderTextColor="#8d9aab"
                className="min-h-[96px] rounded-field border border-line bg-white px-4 py-3 font-sans text-base text-ink"
                style={{ textAlignVertical: "top", outlineStyle: "none" } as object}
                maxLength={500}
              />
            </Field>
          </ScrollView>
        ) : (
          <PasoFotos fotos={fotos} error={err.fotos || errorFotos} onAgregar={agregarFoto} onQuitar={(id) => setFotos((p) => p.filter((f) => f.id !== id))} onPrincipal={(id) => setFotos((p) => [...p.filter((f) => f.id === id), ...p.filter((f) => f.id !== id)])} tipo={d.tipo as TipoObra} etapa={d.etapa as Etapa} ubi={ubi!} />
        )}
      </KeyboardAvoidingView>

      {/* Pie fijo */}
      <View className="flex-row gap-2.5 border-t border-line bg-white px-4 pt-3" style={{ paddingBottom: insets.bottom + 12 }}>
        {paso > 1 ? <Button variant="outline" className="flex-1" onPress={() => setPaso((paso - 1) as Paso)}>Atrás</Button> : null}
        <Button className="flex-[2]" onPress={siguiente} loading={enviando} disabled={paso === 1 && gps === "buscando"}>
          {paso < 3 ? "Continuar" : online ? "Enviar obra" : "Guardar sin conexión"}
        </Button>
      </View>

      <AvisoCercana
        visible={paso === 1 && !!cercana && !avisoVisto}
        cercana={cercana}
        onContinuar={() => setAvisoVisto(true)}
        onVer={() => { setAvisoVisto(true); router.push({ pathname: "/obra/[id]", params: { id: cercanaId ?? "" } }); }}
        onAvance={() => { setAvisoVisto(true); router.replace({ pathname: "/avance/[id]", params: { id: cercanaId ?? "" } }); }}
      />
    </View>
  );
}

/* ---------- Partes ---------- */

function Stepper({ paso }: { paso: Paso }) {
  return (
    <View className="flex-row gap-2 border-b border-line bg-white px-4 py-3">
      {PASOS.map((p, i) => {
        const n = (i + 1) as Paso;
        const hecho = n < paso, actual = n === paso;
        return (
          <View key={p} className="flex-1 gap-1.5">
            <View className={cn("h-1.5 rounded-full", hecho || actual ? "bg-green" : "bg-line")} />
            <View className="flex-row items-center gap-1.5">
              {hecho ? <Check size={13} color={C.green} strokeWidth={3} /> : <Text className={cn("font-bold text-xs", actual ? "text-green-600" : "text-muted")}>{n}</Text>}
              <Text className={cn("text-xs", actual ? "font-semibold text-navy" : "font-medium text-muted")}>{p}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

function PasoUbicacion({ gps, ubi, err, cercana, onReintentar, onCampo, onVerAviso }: {
  gps: "buscando" | "ok" | "error";
  ubi: Ubicacion | null;
  err: Record<string, string>;
  cercana: { obra: ObraMapa; distancia: number } | null;
  onReintentar: () => void;
  onCampo: <K extends keyof Ubicacion>(k: K, v: Ubicacion[K]) => void;
  onVerAviso: () => void;
}) {
  const [manual, setManual] = useState(false);
  const centro = ubi ?? { lat: -33.0009, lng: -68.8768 };
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
      <View className="h-[230px]">
        {gps === "buscando" ? (
          <View className="flex-1 items-center justify-center gap-3 bg-blue-50">
            <ActivityIndicator color={C.blue} size="large" />
            <T className="font-semibold text-navy">Buscando tu ubicación…</T>
            <T className="text-xs text-muted">Quedate quieto unos segundos frente a la obra.</T>
          </View>
        ) : (
          <UbicacionMap
            centro={centro}
            cercanas={OBRAS.filter((o) => o.distancia <= 500)}
            onMover={(c) => manual && (onCampo("lat", c.lat), onCampo("lng", c.lng))}
          />
        )}
        {gps === "ok" ? (
          <View className="absolute inset-x-3 bottom-3 flex-row items-center gap-2 rounded-full bg-white px-3.5 py-2" style={{ boxShadow: "0 4px 16px rgba(0,41,85,.18)" }}>
            {manual ? <Move size={16} color={C.blue} /> : <LocateFixed size={16} color={C.green} />}
            <T className="flex-1 text-[13px] text-navy">
              {manual ? "Mové el mapa para ubicar el punto sobre la obra" : `GPS tomado · precisión ${ubi?.precision} m`}
            </T>
            <Pressable onPress={() => setManual(!manual)} hitSlop={8}>
              <Text className="font-semibold text-[13px] text-blue">{manual ? "Listo" : "Ajustar"}</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      <View className="gap-4 p-4">
        {gps === "error" ? (
          <Notice tone="danger" icon={CircleAlert} title="No pudimos tomar tu ubicación">
            <View className="gap-2.5">
              <T className="text-sm leading-5">Activá la ubicación del teléfono y dale permiso a ObraMap. También podés fijar el punto a mano en el mapa.</T>
              <View className="flex-row gap-2">
                <Button size="sm" onPress={onReintentar} icon={Crosshair}>Reintentar</Button>
                <Button size="sm" variant="outline" onPress={() => { setManual(true); onCampo("lat", centro.lat); }}>Fijar en el mapa</Button>
              </View>
            </View>
          </Notice>
        ) : null}

        {cercana && gps === "ok" ? (
          <Pressable onPress={onVerAviso}>
            <Notice tone="amber" icon={TriangleAlert} title={`Hay una obra a ${distanciaTexto(cercana.distancia)}`}>
              {`${cercana.obra.tipo} en ${cercana.obra.direccion}. Tocá para ver las opciones.`}
            </Notice>
          </Pressable>
        ) : null}

        {gps !== "buscando" ? (
          <>
            <Field label="Dirección" error={err.direccion} hint="Calle y altura. La completamos desde el GPS; corregila si hace falta.">
              <Input icon={MapPin} value={ubi?.direccion ?? ""} onChangeText={(v) => onCampo("direccion", v)} placeholder="Ej.: Viamonte 4555" invalid={!!err.direccion} />
            </Field>
            <View className="flex-row gap-3">
              <Field label="Departamento" error={err.departamento} className="flex-1">
                <Select title="Departamento" placeholder="Elegí" value={ubi?.departamento ?? ""} options={DEPARTAMENTOS} onChange={(v: Departamento) => onCampo("departamento", v)} invalid={!!err.departamento} />
              </Field>
              <Field label="Localidad" error={err.localidad} className="flex-1">
                <Input value={ubi?.localidad ?? ""} onChangeText={(v) => onCampo("localidad", v)} placeholder="Ej.: Vistalba" invalid={!!err.localidad} />
              </Field>
            </View>
          </>
        ) : null}
        {err.gps ? <T className="text-[13px] text-danger">{err.gps}</T> : null}
      </View>
    </ScrollView>
  );
}

function Resumen({ ubi, onEditar }: { ubi: Ubicacion; onEditar: () => void }) {
  return (
    <Card className="flex-row items-center gap-3 p-3.5">
      <View className="size-10 items-center justify-center rounded-full bg-green-50"><MapPin size={19} color="#069a2a" /></View>
      <View className="flex-1">
        <T className="font-semibold text-navy">{ubi.direccion}</T>
        <T className="text-[13px] text-muted">{ubi.localidad}, {ubi.departamento}</T>
      </View>
      <Pressable onPress={onEditar} hitSlop={8}><Text className="font-semibold text-sm text-blue">Cambiar</Text></Pressable>
    </Card>
  );
}

function PasoFotos({ fotos, error, onAgregar, onQuitar, onPrincipal, tipo, etapa, ubi }: {
  fotos: Foto[]; error?: string; onAgregar: (o: "camara" | "galeria") => void; onQuitar: (id: string) => void; onPrincipal: (id: string) => void;
  tipo: TipoObra; etapa: Etapa; ubi: Ubicacion;
}) {
  const lleno = fotos.length >= MAX_FOTOS;
  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 16, paddingBottom: 24 }}>
      <View className="flex-row items-end justify-between">
        <View className="flex-1 gap-0.5">
          <H className="text-lg">Fotos de la obra</H>
          <T className="text-[13px] leading-[18px] text-muted">Obligatoria al menos una. Sacalas de frente, con la obra entera y el cartel si hay.</T>
        </View>
        <Text className={cn("font-bold text-sm", lleno ? "text-green-600" : "text-navy")}>{fotos.length} de {MAX_FOTOS}</Text>
      </View>

      <FotosGrid fotos={fotos} error={error} onAgregar={onAgregar} onQuitar={onQuitar} onPrincipal={onPrincipal} />

      <Card className="gap-2 p-4">
        <Text className="font-display-semi text-[15px] text-navy">Antes de enviar</Text>
        <View className="flex-row items-center gap-2"><MapPin size={15} color={C.muted} /><T className="flex-1 text-sm">{ubi.direccion} · {ubi.localidad}</T></View>
        <View className="flex-row items-center gap-2"><Layers size={15} color={C.muted} /><T className="flex-1 text-sm">{tipo} · {etapa}</T></View>
        <View className="mt-1 rounded-xl bg-green-50 px-3 py-2">
          <T className="text-[13px] text-green-600">Si se aprueba sumás <Text className="font-bold">{pesos(VALOR_OBRA[tipo])}</Text> a tu acumulado del mes.</T>
        </View>
      </Card>
    </ScrollView>
  );
}

/** Hoja "Ya existe una obra cercana": advertencia con tres opciones, no bloquea la carga. */
function AvisoCercana({ visible, cercana, onVer, onAvance, onContinuar }: {
  visible: boolean; cercana: { obra: ObraMapa; distancia: number } | null; onVer: () => void; onAvance: () => void; onContinuar: () => void;
}) {
  const insets = useSafeAreaInsets();
  if (!cercana) return null;
  const { obra, distancia } = cercana;
  const Icon = iconoTipo(obra.tipo);
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onContinuar}>
      <View className="flex-1 justify-end bg-navy/50">
        <View className="gap-4 rounded-t-[28px] bg-white px-5 pt-3" style={{ paddingBottom: insets.bottom + 20 }}>
          <View className="items-center"><View className="h-1 w-10 rounded-full bg-line" /></View>
          <View className="items-center gap-2">
            <View className="size-14 items-center justify-center rounded-full bg-amber-50"><TriangleAlert size={28} color="#c48a00" /></View>
            <H className="text-center text-xl">Ya existe una obra cercana</H>
            <T className="text-center text-sm leading-5 text-muted">A {distanciaTexto(distancia)} de donde estás hay una obra {obra.estado === "aprobada" ? "aprobada" : "en revisión"}. Revisá que no sea la misma antes de seguir.</T>
          </View>
          <Card className="flex-row items-center gap-3 p-3.5">
            <View className="size-12 items-center justify-center rounded-xl bg-surface"><Icon size={22} color={C.navy} /></View>
            <View className="flex-1 gap-1">
              <T className="font-semibold text-navy">{obra.tipo}</T>
              <T className="text-[13px] text-muted">{obra.direccion} · {distanciaTexto(distancia)}</T>
              <View className="flex-row flex-wrap gap-1.5"><EstadoMapaBadge estado={obra.estado} /><EtapaBadge etapa={obra.etapa} /></View>
            </View>
          </Card>
          <View className="gap-2.5">
            {obra.estado === "aprobada" ? <Button onPress={onAvance}>Es esta: agregar un avance</Button> : null}
            <Button variant="outline" onPress={onVer}>Ver la obra</Button>
            <Button variant="ghost" onPress={onContinuar}>Continuar, es otra obra</Button>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function Exito({ estado, tipo, direccion, onOtra }: { estado: "enviada" | "guardada"; tipo: TipoObra; direccion: string; onOtra: () => void }) {
  const insets = useSafeAreaInsets();
  const offline = estado === "guardada";
  return (
    <View className="flex-1 items-center justify-center bg-white px-7" style={{ paddingBottom: insets.bottom }}>
      <View className={cn("size-24 items-center justify-center rounded-full", offline ? "bg-blue-50" : "bg-green-50")}>
        <View className={cn("size-16 items-center justify-center rounded-full", offline ? "bg-blue" : "bg-green")}>
          {offline ? <CloudOff size={30} color={C.white} /> : <Check size={34} color={C.white} strokeWidth={3} />}
        </View>
      </View>
      <H className="mt-6 text-center text-[24px]">{offline ? "Obra guardada" : "¡Obra enviada!"}</H>
      <T className="mt-2 text-center leading-[22px] text-muted">
        {offline
          ? `${tipo} en ${direccion} quedó guardada en el teléfono. Se envía sola cuando vuelva la señal.`
          : `${tipo} en ${direccion} quedó pendiente de revisión. La próxima revisión es el ${REVISION.proximaLarga}.`}
      </T>
      <View className="mt-5 w-full flex-row items-center justify-between rounded-2xl bg-surface px-4 py-3.5">
        <T className="text-sm text-muted">Si se aprueba sumás</T>
        <Text className="font-display text-xl text-green-600">{pesos(VALOR_OBRA[tipo])}</Text>
      </View>
      <View className="mt-8 w-full gap-3">
        <Button onPress={onOtra}>Registrar otra obra</Button>
        <Button variant="outline" onPress={() => router.replace("/relevamientos")}>Ver mis relevamientos</Button>
      </View>
    </View>
  );
}
