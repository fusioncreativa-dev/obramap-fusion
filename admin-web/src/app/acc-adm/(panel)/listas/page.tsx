import type { Metadata } from "next";
import { ListasEditor } from "./listas-editor";

export const metadata: Metadata = { title: "Listas configurables · ObraMap Admin" };

export default function Page() {
  return <ListasEditor />;
}
