import { router } from "expo-router";
import {
  ChevronRight, CloudDownload, FileText, Globe, Hourglass, KeyRound, Landmark, LogOut, Mail, MapPin, Pencil, Phone, ShieldCheck, UserRound,
  type LucideIcon,
} from "lucide-react-native";
import { useState, type ReactNode } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Badge, Button, C, Card, cn, Field, Input, Select, T } from "@/components/ui";
import { DEPARTAMENTOS, pesos, REVISION, TIPOS_OBRA, VALOR_AVANCE, VALOR_OBRA, type Departamento } from "@/lib/data";
import { useApp } from "@/lib/store";

function Seccion({ titulo, accion, children }: { titulo: string; accion?: ReactNode; children: ReactNode }) {
  return (
    <View className="gap-2">
      <View className="flex-row items-center justify-between px-1">
        <Text className="font-display-semi text-[15px] text-navy">{titulo}</Text>
        {accion}
      </View>
      <Card className="px-4 py-1">{children}</Card>
    </View>
  );
}

function Dato({ icon: Icon, label, valor, last }: { icon: LucideIcon; label: string; valor: string; last?: boolean }) {
  return (
    <View className={cn("flex-row items-center gap-3 py-3", !last && "border-b border-line")}>
      <Icon size={18} color={C.muted} />
      <View className="flex-1">
        <T className="text-xs text-muted">{label}</T>
        <T className="font-medium text-ink">{valor}</T>
      </View>
    </View>
  );
}

function Fila({ icon: Icon, texto, onPress, last, tone }: { icon: LucideIcon; texto: string; onPress?: () => void; last?: boolean; tone?: "danger" }) {
  return (
    <Pressable onPress={onPress} className={cn("flex-row items-center gap-3 py-3.5 active:opacity-60", !last && "border-b border-line")}>
      <Icon size={18} color={tone === "danger" ? C.danger : C.navy} />
      <T className={cn("flex-1", tone === "danger" ? "font-semibold text-danger" : "text-ink")}>{texto}</T>
      {tone ? null : <ChevronRight size={18} color={C.muted} />}
    </Pressable>
  );
}

/**
 * Mi cuenta: datos personales, alias de cobro, zona de trabajo, valores vigentes,
 * descarga de obras para usar sin conexión, legales y cierre de sesión.
 * Sin planes ni compras: la suscripción se gestiona en el portal web.
 */
export default function Cuenta() {
  const insets = useSafeAreaInsets();
  const { usuario, cuenta, salir, envios, online } = useApp();
  const [editando, setEditando] = useState(false);
  const [datos, setDatos] = useState({ nombre: usuario.nombre, telefono: usuario.telefono, alias: usuario.alias, zona: usuario.zona as Departamento });
  const [guardado, setGuardado] = useState(false);
  const [verValores, setVerValores] = useState(false);
  const [sync, setSync] = useState<"listo" | "bajando">("listo");
  const iniciales = datos.nombre.split(" ").map((p) => p[0]).slice(0, 2).join("");
  const porSincronizar = envios.filter((e) => e.estado === "sincronizar").length;
  const habilitado = cuenta === "habilitado";
  const tipos = verValores ? TIPOS_OBRA : TIPOS_OBRA.slice(0, 4);

  const guardar = () => { setEditando(false); setGuardado(true); setTimeout(() => setGuardado(false), 2500); };
  const cerrar = () => { salir(); router.replace("/ingresar"); };

  return (
    <View className="flex-1 bg-surface">
      <View className="items-center bg-navy px-5 pb-6" style={{ paddingTop: insets.top + 18 }}>
        <View className="size-[72px] items-center justify-center rounded-full border-[3px] border-green bg-white/10">
          <Text className="font-display text-2xl text-white">{iniciales}</Text>
        </View>
        <Text className="mt-3 font-display-semi text-xl text-white">{datos.nombre}</Text>
        <Text className="font-sans text-sm text-white/70">{usuario.email}</Text>
        <View className="mt-3 flex-row items-center gap-2">
          {habilitado ? (
            <Badge tone="green" dot className="bg-white">Relevador habilitado</Badge>
          ) : (
            <Badge tone="amber" className="bg-amber-50">Pendiente de habilitación</Badge>
          )}
          <Text className="font-sans text-xs text-white/70">Desde {usuario.desde}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {!habilitado ? (
          <Pressable onPress={() => router.push("/pendiente")} className="flex-row items-center gap-3 rounded-2xl border border-amber bg-amber-50 p-3.5">
            <Hourglass size={20} color="#8a6400" />
            <T className="flex-1 text-sm leading-5 text-amber-800">Estamos revisando tu cuenta. Te avisamos por email cuando puedas cargar obras.</T>
            <ChevronRight size={18} color="#8a6400" />
          </Pressable>
        ) : null}
        {guardado ? <View className="flex-row items-center gap-2 rounded-2xl bg-green-50 p-3"><ShieldCheck size={18} color="#069a2a" /><T className="text-sm text-green-600">Guardamos tus datos.</T></View> : null}

        <Seccion
          titulo="Tus datos"
          accion={editando ? null : (
            <Pressable onPress={() => setEditando(true)} hitSlop={8} className="flex-row items-center gap-1">
              <Pencil size={14} color={C.blue} /><Text className="font-semibold text-sm text-blue">Editar</Text>
            </Pressable>
          )}
        >
          {editando ? (
            <View className="gap-4 py-3">
              <Field label="Nombre y apellido"><Input icon={UserRound} value={datos.nombre} onChangeText={(v) => setDatos({ ...datos, nombre: v })} /></Field>
              <Field label="Teléfono"><Input icon={Phone} value={datos.telefono} onChangeText={(v) => setDatos({ ...datos, telefono: v })} keyboardType="phone-pad" /></Field>
              <Field label="Alias o CBU/CVU para cobrar" hint="Lo ve solo el equipo de ObraMap para transferirte.">
                <Input icon={Landmark} value={datos.alias} onChangeText={(v) => setDatos({ ...datos, alias: v })} autoCapitalize="none" />
              </Field>
              <Field label="Zona de trabajo">
                <Select icon={MapPin} title="Zona de trabajo" value={datos.zona} options={DEPARTAMENTOS} onChange={(v) => setDatos({ ...datos, zona: v })} />
              </Field>
              <View className="flex-row gap-2.5">
                <Button size="md" variant="outline" className="flex-1" onPress={() => setEditando(false)}>Cancelar</Button>
                <Button size="md" className="flex-1" onPress={guardar}>Guardar</Button>
              </View>
            </View>
          ) : (
            <>
              <Dato icon={Phone} label="Teléfono" valor={datos.telefono} />
              <Dato icon={Mail} label="Email" valor={usuario.email} />
              <Dato icon={Landmark} label="Alias de cobro" valor={datos.alias} />
              <Dato icon={MapPin} label="Zona de trabajo" valor={datos.zona} last />
            </>
          )}
        </Seccion>

        <Seccion titulo="Lo que se paga">
          <View className="py-3">
            <T className="mb-2 text-[13px] leading-[18px] text-muted">Por cada obra aprobada según su tipo, y por cada avance aprobado. Se liquida con corte mensual ({REVISION.corte}).</T>
            {tipos.map((t) => (
              <View key={t} className="flex-row justify-between py-1.5">
                <T className="text-sm">{t}</T><T className="font-semibold text-sm text-navy">{pesos(VALOR_OBRA[t])}</T>
              </View>
            ))}
            <Pressable onPress={() => setVerValores(!verValores)} hitSlop={6} className="py-1.5">
              <Text className="font-semibold text-sm text-blue">{verValores ? "Ver menos" : `Ver los ${TIPOS_OBRA.length} tipos`}</Text>
            </Pressable>
            <View className="mt-1 flex-row justify-between rounded-xl bg-green-50 px-3 py-2.5">
              <T className="font-semibold text-sm text-green-600">Cada avance aprobado</T><T className="font-bold text-sm text-green-600">{pesos(VALOR_AVANCE)}</T>
            </View>
          </View>
        </Seccion>

        <Seccion titulo="Uso sin conexión">
          <View className="flex-row items-center gap-3 py-3">
            <CloudDownload size={18} color={C.muted} />
            <View className="flex-1">
              <T className="font-medium">Obras de {datos.zona} y alrededores</T>
              <T className="text-xs text-muted">{sync === "bajando" ? "Descargando…" : "Descargadas el 04/12 a las 08:15"}{porSincronizar ? ` · ${porSincronizar} por sincronizar` : ""}</T>
            </View>
            <Button size="sm" variant="outline" disabled={!online} loading={sync === "bajando"} onPress={() => { setSync("bajando"); setTimeout(() => setSync("listo"), 1200); }}>Actualizar</Button>
          </View>
        </Seccion>

        <Seccion titulo="Cuenta">
          <Fila icon={KeyRound} texto="Cambiar contraseña" onPress={() => router.push("/recuperar")} />
          <Fila icon={Globe} texto="Ficha completa de obras en el portal web" />
          <Fila icon={FileText} texto="Términos y condiciones" />
          <Fila icon={ShieldCheck} texto="Política de privacidad" last />
        </Seccion>

        <Button variant="danger" icon={LogOut} onPress={cerrar}>Cerrar sesión</Button>
        <T className="text-center text-xs text-muted">ObraMap para relevadores · versión 1.0.0</T>
      </ScrollView>
    </View>
  );
}
