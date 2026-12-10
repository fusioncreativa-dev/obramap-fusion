import { Redirect } from "expo-router";

import { useApp } from "@/lib/store";

/** Entrada: sin sesión va al ingreso; con sesión, al mapa. */
export default function Index() {
  const { cuenta } = useApp();
  return <Redirect href={cuenta === "fuera" ? "/ingresar" : "/mapa"} />;
}
