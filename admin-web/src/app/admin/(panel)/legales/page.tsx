import type { Metadata } from "next";
import { LegalesEditor } from "./legales-editor";

export const metadata: Metadata = { title: "Textos legales · ObraMap Admin" };

export default function Page() {
  return <LegalesEditor />;
}
