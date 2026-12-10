import type { Metadata } from "next";
import { DirectorioExplorer } from "./directorio-explorer";

export const metadata: Metadata = { title: "Directorio · ObraMap" };

export default function DirectorioPage() {
  return <DirectorioExplorer />;
}
