import type { Metadata } from "next";

import { MarketingDesk } from "@/components/marketing-desk";
import { mediaOptionsReport } from "@/lib/marketing-view";

export const metadata: Metadata = {
  title: "Marketing Relationships",
};

export default function MarketingPage() {
  return <MarketingDesk mediaReport={mediaOptionsReport()} />;
}
