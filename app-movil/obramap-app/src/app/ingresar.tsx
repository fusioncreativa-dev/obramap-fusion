import { router } from "expo-router";
import { CircleAlert, Lock, Mail } from "lucide-react-native";
import { useState } from "react";
import { Image, KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Logo } from "@/components/logo";
import { Button, Divider, Field, GoogleButton, H, Input, Notice, PasswordInput, T, TextLink } from "@/components/ui";
import { useApp } from "@/lib/store";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Ingreso del relevador: email y contraseña o Google.
 * Estados: errores por campo, credenciales incorrectas, cuenta bloqueada (lo devuelve la API) y cargando.
 */
export default function Ingresar() {
  const insets = useSafeAreaInsets();
  const { ingresar } = useApp();
  const [email, setEmail] = useState("");
  const [clave, setClave] = useState("");
  const [errores, setErrores] = useState<{ email?: string; clave?: string; general?: string }>({});
  const [cargando, setCargando] = useState(false);

  const enviar = () => {
    const e: typeof errores = {};
    if (!email.trim()) e.email = "Ingresá tu email.";
    else if (!EMAIL_RE.test(email.trim())) e.email = "Revisá el email, parece incompleto.";
    if (!clave) e.clave = "Ingresá tu contraseña.";
    setErrores(e);
    if (Object.keys(e).length) return;
    setCargando(true);
    setTimeout(() => {
      setCargando(false);
      // Muestra: una contraseña "error" simula credenciales incorrectas.
      if (clave === "error") return setErrores({ general: "El email o la contraseña no coinciden. Probá de nuevo o recuperá tu contraseña." });
      ingresar("habilitado");
      router.replace("/mapa");
    }, 700);
  };

  const conGoogle = () => {
    ingresar("habilitado");
    router.replace("/mapa");
  };

  return (
    <KeyboardAvoidingView className="flex-1 bg-navy" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled" bounces={false}>
        {/* Portada: Mendoza con la cordillera, fundida al azul marino */}
        <View className="h-[290px] overflow-hidden">
          <Image source={require("../../assets/img/hero.jpg")} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }} resizeMode="cover" />
          <View className="absolute inset-0 bg-navy/45" />
          <View className="absolute inset-x-0 bottom-0 h-24 bg-navy/60" />
          <View className="flex-1 justify-end px-6 pb-14" style={{ paddingTop: insets.top + 16 }}>
            <Logo light size={40} />
            <H className="mt-4 text-[26px] leading-8 text-white">Relevá obras{"\n"}y sumá ingresos</H>
            <T className="mt-1.5 text-[15px] text-white/80">La app de los relevadores de ObraMap.</T>
          </View>
        </View>

        {/* Formulario */}
        <View className="-mt-6 flex-1 gap-5 rounded-t-[28px] bg-white px-6 pt-7" style={{ paddingBottom: insets.bottom + 24 }}>
          <H className="text-[22px]">Ingresá a tu cuenta</H>

          {errores.general ? <Notice tone="danger" icon={CircleAlert}>{errores.general}</Notice> : null}

          <Field label="Email" error={errores.email}>
            <Input
              icon={Mail}
              value={email}
              onChangeText={setEmail}
              placeholder="tu@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              invalid={!!errores.email}
              returnKeyType="next"
            />
          </Field>

          <Field label="Contraseña" error={errores.clave}>
            <PasswordInput icon={Lock} value={clave} onChangeText={setClave} placeholder="Tu contraseña" invalid={!!errores.clave} returnKeyType="go" onSubmitEditing={enviar} />
          </Field>

          <View className="-mt-1 items-end">
            <TextLink onPress={() => router.push("/recuperar")}>¿Olvidaste tu contraseña?</TextLink>
          </View>

          <Button onPress={enviar} loading={cargando}>Ingresar</Button>

          <Divider>o</Divider>

          <GoogleButton onPress={conGoogle} />

          <View className="mt-auto flex-row flex-wrap items-center justify-center gap-1 pt-4">
            <T className="text-muted">¿Querés ser relevador?</T>
            <TextLink onPress={() => router.push("/registro")}>Creá tu cuenta</TextLink>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
