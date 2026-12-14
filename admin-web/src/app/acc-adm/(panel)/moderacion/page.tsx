import type { Metadata } from "next";
import { ModeracionQueue } from "./moderacion-queue";

export const metadata: Metadata = { title: "Moderación · ObraMap Admin" };

export default function ModeracionPage() {
  return <ModeracionQueue />;
}
