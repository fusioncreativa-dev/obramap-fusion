import { router } from "expo-router";
import { Landmark, Lock, Mail, MapPin, Phone, ShieldCheck, UserRound } from "lucide-react-native";
import { useState, type ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppBar, Button, Checkbox, Divider, Field, GoogleButton, H, Input, Notice, PasswordInput, Select, T } from "@/components/ui";
import { DEPARTAMENTOS, type Departamento } from "@/lib/data";
import { useApp } from "@/lib/store";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Alias de 6 a 20 caracteres (letras, números, punto o guion) o CBU/CVU de 22 dígitos. */
const ALIAS_RE = /^([a-zA-Z0-9.-]{6,20}|\d{22})$/;

type Form = { nombre: string; telefono: string; email: string; clave: string; zona: Departamento | ""; alias: string; acepto: boolean };
type Errores = Partial<Record<keyof Form, string>>;

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <View className="gap-4">
      <Text className="font-display-semi text-base text-navy">{titulo}</Text>
      {children}
    </View>
  );
}

/**
 * Registro de relevador (una sola pantalla). Pide los datos del documento guía:
 * nombre y apellido, teléfono, email (o Google), zona de trabajo y alias de cobro.
 * Al terminar, la cuenta queda pendiente de habilitación.
 */
export default function Registro() {
  const insets = useSafeAreaInsets();
  const { ingresar } = useApp();
  const [f, setF] = useState<Form>({ nombre: "", telefono: "", email: "", clave: "", zona: "", alias: "", acepto: false });
  const [err, setErr] = useState<Errores>({});
  const [google, setGoogle] = useState(false);
  const [cargando, setCargando] = useState(false);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setF((p) => ({ ...p, [k]: v }));
    if (err[k]) setErr((p) => ({ ...p, [k]: undefined }));
  };

  const conGoogle = () => {
    setGoogle(true);
    setF((p) => ({ ...p, nombre: "Nicolás Herrera", email: "nico.herrera@gmail.com" }));
    setErr({});
  };

  const enviar = () => {
    const e: Errores = {};
    if (f.nombre.trim().split(/\s+/).length < 2) e.nombre = "Escribí tu nombre y apellido.";
    if (f.telefono.replace(/\D/g, "").length < 10) e.telefono = "Ingresá el teléfono con código de área (10 números).";
    if (!EMAIL_RE.test(f.email.trim())) e.email = "Revisá el email, parece incompleto.";
    if (!google && f.clave.length < 8) e.clave = "Usá al menos 8 caracteres.";
    if (!f.zona) e.zona = "Elegí el departamento donde vas a relevar.";
    if (!ALIAS_RE.test(f.alias.trim())) e.alias = "Ingresá un alias (6 a 20 caracteres) o un CBU/CVU de 22 números.";
    if (!f.acepto) e.acepto = "Necesitamos que aceptes los términos para crear la cuenta.";
    setErr(e);
    if (Object.keys(e).length) return;
    setCargando(true);
    setTimeout(() => {
      setCargando(false);
      ingresar("pendiente");
      router.replace({ pathname: "/pendiente", params: { desde: "registro" } });
    }, 900);
  };

  const hayErrores = Object.values(err).some(Boolean);

  return (
    <View className="flex-1 bg-white">
      <AppBar title="Crear cuenta de relevador" />
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: insets.bottom + 32, gap: 28 }} keyboardShouldPersistTaps="handled">
          <View className="gap-2">
            <H className="text-[22px] leading-7">Sumate como relevador</H>
            <T className="leading-[22px] text-muted">
              Recorrés la calle, registrás obras con fotos y cobrás por cada obra y avance aprobado. Vas a poder ver el mapa enseguida y cargar obras cuando el equipo habilite tu cuenta.
            </T>
          </View>

          {google ? (
            <Notice tone="green" icon={ShieldCheck} title="Cuenta de Google vinculada">
              Completá los datos que faltan para terminar.
            </Notice>
          ) : (
            <View className="gap-5">
              <GoogleButton onPress={conGoogle}>Registrarme con Google</GoogleButton>
              <Divider>o con tu email</Divider>
            </View>
          )}

          <Seccion titulo="Tus datos">
            <Field label="Nombre y apellido" error={err.nombre}>
              <Input icon={UserRound} value={f.nombre} onChangeText={(v) => set("nombre", v)} placeholder="Ej.: Nicolás Herrera" autoComplete="name" autoCapitalize="words" invalid={!!err.nombre} />
            </Field>
            <Field label="Teléfono" error={err.telefono} hint="Con código de área, sin 0 ni 15.">
              <Input icon={Phone} value={f.telefono} onChangeText={(v) => set("telefono", v)} placeholder="261 555 0104" keyboardType="phone-pad" autoComplete="tel" invalid={!!err.telefono} />
            </Field>
            <Field label="Email" error={err.email}>
              <Input icon={Mail} value={f.email} onChangeText={(v) => set("email", v)} placeholder="tu@email.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" editable={!google} invalid={!!err.email} />
            </Field>
            {google ? null : (
              <Field label="Contraseña" error={err.clave} hint="Al menos 8 caracteres.">
                <PasswordInput icon={Lock} value={f.clave} onChangeText={(v) => set("clave", v)} placeholder="Creá una contraseña" autoComplete="new-password" invalid={!!err.clave} />
              </Field>
            )}
          </Seccion>

          <Seccion titulo="Dónde vas a relevar">
            <Field label="Zona de trabajo" error={err.zona} hint="Podés registrar obras en cualquier lugar; esto nos ayuda a organizar las revisiones.">
              <Select icon={MapPin} title="Zona de trabajo" placeholder="Elegí un departamento" value={f.zona} options={DEPARTAMENTOS} onChange={(v) => set("zona", v)} invalid={!!err.zona} />
            </Field>
          </Seccion>

          <Seccion titulo="Cómo te pagamos">
            <Field label="Alias o CBU/CVU para cobrar" error={err.alias} hint="Lo usamos para transferirte lo que acumulás cada mes. Solo lo ve el equipo de ObraMap.">
              <Input icon={Landmark} value={f.alias} onChangeText={(v) => set("alias", v)} placeholder="Ej.: nico.herrera.mp" autoCapitalize="none" autoCorrect={false} invalid={!!err.alias} />
            </Field>
          </Seccion>

          <View className="gap-1.5">
            <Checkbox checked={f.acepto} onChange={(v) => set("acepto", v)} invalid={!!err.acepto}>
              <T className="text-sm leading-5">
                Acepto los <Text className="font-semibold text-blue">términos y condiciones</Text> y la{" "}
                <Text className="font-semibold text-blue">política de privacidad</Text>, y doy mi consentimiento para el uso de las fotos y la ubicación que cargue.
              </T>
            </Checkbox>
            {err.acepto ? <T className="pl-[34px] text-[13px] text-danger">{err.acepto}</T> : null}
          </View>

          <View className="gap-3">
            {hayErrores ? <T className="text-center text-[13px] text-danger">Revisá los campos marcados en rojo.</T> : null}
            <Button onPress={enviar} loading={cargando}>Crear cuenta</Button>
            <View className="flex-row flex-wrap items-center justify-center gap-1">
              <T className="text-muted">¿Ya tenés cuenta?</T>
              <Text onPress={() => router.replace("/ingresar")} className="font-semibold text-[15px] text-blue">Ingresá</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
