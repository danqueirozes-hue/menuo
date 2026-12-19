import { redirect } from "next/navigation";
import { getCurrentPartner } from "@/lib/partner-auth";
import { PartnerLogin } from "@/components/partner/PartnerLogin";

export const dynamic = "force-dynamic";

export default async function PartnersLoginPage() {
  if (await getCurrentPartner()) redirect("/parceiros/negociacoes");
  return <PartnerLogin />;
}
