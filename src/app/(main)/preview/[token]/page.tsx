import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { isValidLanguage } from "@/lib/languages";
import { verifyPreviewToken } from "@/lib/preview-token";
import { getDashboardContent } from "@/lib/dashboard-content";
import { LanguagePicker } from "@/components/menu/LanguagePicker";
import { MenuView } from "@/components/menu/MenuView";
import { PreviewBanner } from "@/components/menu/PreviewBanner";
import { Logo } from "@/components/ui/Logo";

// Owner-only temporary preview of an unpublished menu (onboarding step 4).
// Valid for 1 hour from the signed token; never indexed, never cached.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

const EXPIRED = [
  { lang: "it", title: "Questo link di anteprima è scaduto.", body: "Generane uno nuovo dalla dashboard di MENUO." },
  { lang: "pt", title: "Este link de pré-visualização expirou.", body: "Gere um novo no painel do MENUO." },
  { lang: "es", title: "Este enlace de vista previa ha caducado.", body: "Genera uno nuevo desde el panel de MENUO." },
  { lang: "en", title: "This preview link has expired.", body: "Create a new one from your MENUO dashboard." },
];

function Expired() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-navy px-6 text-center text-paper">
      <Logo className="h-8" />
      <div className="mt-10 space-y-6">
        {EXPIRED.map((e) => (
          <div key={e.lang} lang={e.lang}>
            <p className="font-display text-xl">{e.title}</p>
            <p className="mt-1 text-sm text-paper/70">{e.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function MenuPreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { token } = await params;
  const { lang } = await searchParams;

  const check = verifyPreviewToken(token);
  if (!check.ok) return <Expired />;

  const menu = await prisma.menu.findUnique({
    where: { id: check.menuId },
    include: {
      restaurant: true,
      sections: {
        orderBy: { position: "asc" },
        include: {
          translations: true,
          items: {
            where: { isAvailable: true, localHidden: false },
            orderBy: { position: "asc" },
            include: {
              translations: true,
              variants: { orderBy: { position: "asc" }, include: { translations: true } },
            },
          },
        },
      },
    },
  });
  if (!menu) return <Expired />;

  const basePath = `/preview/${token}`;
  const banner = (
    <PreviewBanner
      text={getDashboardContent(menu.defaultLanguage).previewStep.banner}
      expiresAt={check.expiresAt.toISOString()}
    />
  );

  if (!lang || !isValidLanguage(lang)) {
    return (
      <>
        <LanguagePicker
          slug={menu.slug}
          basePath={basePath}
          restaurantName={menu.restaurant.name}
          logoUrl={menu.restaurant.logoUrl}
        />
        {banner}
      </>
    );
  }

  return (
    <>
      <MenuView
        restaurant={{
          name: menu.restaurant.name,
          logoUrl: menu.restaurant.logoUrl,
          address: menu.restaurant.address,
          city: menu.restaurant.city,
          country: menu.restaurant.country,
          currency: menu.restaurant.currency,
          defaultLanguage: menu.defaultLanguage,
          keepOriginalNames: menu.keepOriginalNames,
          slug: menu.slug,
          basePath,
          sections: menu.sections,
        }}
        lang={lang}
      />
      {banner}
    </>
  );
}
