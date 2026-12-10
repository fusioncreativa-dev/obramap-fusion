import type { Metadata } from "next";
import { MetaAdsForm } from "./meta-ads-form";

export const metadata: Metadata = { title: "Campañas en Meta Ads · ObraMap" };

export default function MetaAdsPage() {
  return <MetaAdsForm />;
}
