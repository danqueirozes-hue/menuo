import { redirect } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { getCurrentPartner } from "@/lib/partner-auth";
import { PartnerNav } from "@/components/partner/PartnerNav";

export const dynamic = "force-dynamic";

export default async function PartnerPortalLayout({ children }: { children: React.ReactNode }) {
  const partner = await getCurrentPartner();
  if (!partner) redirect("/parceiros");

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-border bg-navy">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo variant="negative" className="h-6" />
            <span className="rounded-full bg-amber/15 px-2.5 py-0.5 text-xs font-medium text-amber">Parceiros</span>
            {partner.role === "admin" && (
              <span className="rounded-full bg-paper/15 px-2.5 py-0.5 text-xs font-medium text-paper">Admin</span>
            )}
          </div>
          <div className="flex items-center gap-4 text-sm text-paper/70">
            <span className="hidden sm:inline">{partner.name}</span>
            <form action="/api/partner/logout" method="post">
              <button className="hover:text-paper">Sair</button>
            </form>
          </div>
        </div>
        <PartnerNav />
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
