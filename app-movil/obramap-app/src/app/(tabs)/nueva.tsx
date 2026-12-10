import { Redirect } from "expo-router";

/** Lugar del botón "Registrar" en el menú inferior; el flujo real vive en /registrar. */
export default function Nueva() {
  return <Redirect href="/registrar" />;
}
