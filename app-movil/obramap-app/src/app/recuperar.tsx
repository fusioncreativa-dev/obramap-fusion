import { router } from "expo-router";
import { Mail, MailCheck } from "lucide-react-native";
import { useState } from "react";
import { View } from "react-native";

import { AppBar, Button, C, Field, H, Input, T } from "@/components/ui";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Recuperar contraseña: pide el email y confirma el envío del enlace. */
export default function Recuperar() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [cargando, setCargando] = useState(false);

  const enviar = () => {
    if (!EMAIL_RE.test(email.trim())) return setError("Revisá el email, parece incompleto.");
    setError("");
    setCargando(true);
    setTimeout(() => { setCargando(false); setEnviado(true); }, 700);
  };

  return (
    <View className="flex-1 bg-white">
      <AppBar title="Recuperar contraseña" />
      {enviado ? (
        <View className="flex-1 items-center gap-3 px-8 pt-16">
          <View className="mb-2 size-20 items-center justify-center rounded-full bg-green-50">
            <MailCheck size={36} color={C.green} />
          </View>
          <H className="text-center text-[22px]">Revisá tu email</H>
          <T className="text-center leading-[22px] text-muted">
            Si {email.trim()} tiene una cuenta, te llega un enlace para crear una contraseña nueva. Puede tardar unos minutos; mirá también en spam.
          </T>
          <View className="mt-6 w-full gap-3">
            <Button onPress={() => router.replace("/ingresar")}>Volver a ingresar</Button>
            <Button variant="ghost" onPress={() => setEnviado(false)}>Usar otro email</Button>
          </View>
        </View>
      ) : (
        <View className="gap-5 p-6">
          <View className="gap-2">
            <H className="text-[22px]">¿Olvidaste tu contraseña?</H>
            <T className="leading-[22px] text-muted">Escribí el email con el que te registraste y te mandamos un enlace para crear una nueva.</T>
          </View>
          <Field label="Email" error={error}>
            <Input icon={Mail} value={email} onChangeText={setEmail} placeholder="tu@email.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" invalid={!!error} onSubmitEditing={enviar} />
          </Field>
          <Button onPress={enviar} loading={cargando}>Enviar enlace</Button>
        </View>
      )}
    </View>
  );
}
