import type { Metadata } from "next";
import { MetaAdsManager } from "./meta-ads-manager";

export const metadata: Metadata = { title: "Meta Ads · ObraMap Admin" };

export default function Page() {
  return <MetaAdsManager />;
}
