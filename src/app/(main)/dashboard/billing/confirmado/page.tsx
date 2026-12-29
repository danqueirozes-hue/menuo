import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { CheckoutConversion } from "@/components/dashboard/CheckoutConversion";
import { getBillingContent } from "@/lib/billing-content";
import { getAccountLocale } from "@/lib/request-locale";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PUBLISH_RETURN_PATH } from "@/lib/publish-return";

// Stripe Checkout's success_url. Only reachable by completing checkout (card
// added / trial started), so Google Ads can count a conversion on this URL.
// Auth is enforced by the dashboard layout.
// Same rule as the checkout route: only our own publish pages.
const NEXT_PATH = PUBLISH_RETURN_PATH;

export default async function BillingConfirmedPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const session = await auth();
  const account = session?.user?.id
    ? await prisma.user.findUnique({ where: { id: session.user.id }, select: { market: true } })
    : null;
  const { confirmed } = getBillingContent(await getAccountLocale(account?.market));
  const { next } = await searchParams;
  // Came from "Publish": the main button finishes publishing the menu.
  const publishHref = next && NEXT_PATH.test(next) ? next : null;

  return (
    <div className="mx-auto max-w-lg px-6 py-12">
      <Link href="/dashboard">
        <Logo className="h-7" />
      </Link>

      <div className="mt-16 rounded-xl border border-border bg-panel p-8 text-center">
        <CircleCheck size={44} className="mx-auto text-green" />
        <h1 className="font-display mt-5 text-3xl text-ink">{confirmed.title}</h1>
        <p className="mt-3 text-ink-soft">{confirmed.body}</p>
        <div className="mt-8 flex flex-col gap-3">
          <Link
            href={publishHref ?? "/dashboard"}
            className="rounded-full bg-amber px-5 py-3 text-sm font-medium text-navy hover:bg-amber-soft"
          >
            {publishHref ? confirmed.publishNow : confirmed.primary}
          </Link>
          <Link href="/dashboard/billing" className="text-sm text-ink-soft hover:text-amber">
            {confirmed.secondary}
          </Link>
        </div>
      </div>

      <CheckoutConversion />
    </div>
  );
}
