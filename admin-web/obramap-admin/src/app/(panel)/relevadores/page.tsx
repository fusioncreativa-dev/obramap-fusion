import type { Metadata } from "next";
import { RelevadoresManager } from "./relevadores-manager";

export const metadata: Metadata = { title: "Relevadores · ObraMap Admin" };

export default function RelevadoresPage() {
  return <RelevadoresManager />;
}
