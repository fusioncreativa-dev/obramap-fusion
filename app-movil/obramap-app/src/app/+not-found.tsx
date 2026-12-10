import { Redirect } from "expo-router";

/** Cualquier ruta desconocida vuelve a la entrada. */
export default function NotFound() {
  return <Redirect href="/" />;
}
