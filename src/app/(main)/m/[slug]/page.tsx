import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { TABLE_COOKIE } from "@/lib/tables";
import { prisma } from "@/lib/prisma";
import { isValidLanguage } from "@/lib/languages";
import { LanguagePicker } from "@/components/menu/LanguagePicker";
import { MenuView } from "@/components/menu/MenuView";
import { isMenuWithinPlan, planForUser } from "@/lib/entitlements";
import { DEMO_MENU_SLUG } from "@/lib/demo";

export default async function PublicMenuPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string; print?: string }>;
}) {
  const { slug } = await params;
  const { lang: requestedLang, print } = await searchParams;

  const menu = await prisma.menu.findUnique({
    where: { slug },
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

  if (!menu || !menu.isPublished) notFound();

  // What guests see depends on the owner's plan. After a downgrade nothing
  // is deleted: menus past the limits are hidden, and Free shows only the
  // original language, with MENUO branding.
  const plan = await planForUser(menu.restaurant.ownerId);
  const ent = plan.entitlements;
  if (!(await isMenuWithinPlan(menu, menu.restaurant.ownerId, ent))) notFound();
  const lang = ent.publish_translations ? requestedLang : menu.defaultLanguage;
  const features = {
    languages: ent.publish_translations,
    allergens: ent.allergens,
    // Brazil: no allergens, but guests keep the vegetarian/vegan filter.
    diet: ent.allergens || plan.market === "br",
    branding: !ent.remove_branding,
  };
  const sections = menu.sections.map((section) => ({
    ...section,
    items: section.items.map((item) => ({
      ...item,
      photoUrl: item.photoAi && !ent.ai_images ? null : item.photoUrl,
      allergens: ent.allergens ? item.allergens : [],
      allergensConfirmed: ent.allergens && item.allergensConfirmed,
    })),
  }));

  // MENUO's brand font (Manrope) only covers Latin script. A guest's own
  // browser silently falls back to a system font for Arabic/CJK/Thai/
  // Devanagari, so it looks fine on screen — but the PDF export renders in a
  // headless Chromium on Netlify's serverless runtime, which has no system
  // fonts installed at all. Without an explicit webfont for these scripts,
  // that PDF shows blank boxes instead of characters. Loading Noto Sans's
  // per-script variants here (used for both the language picker and the
  // menu itself) fixes both screen and PDF rendering the same way.
  const nonLatinFontLink = (
    <link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;500;600&family=Noto+Sans+JP:wght@400;500;700&family=Noto+Sans+SC:wght@400;500;700&family=Noto+Sans+KR:wght@400;500;700&family=Noto+Sans+Devanagari:wght@400;500;600&family=Noto+Sans+Thai:wght@400;500;600&display=swap"
      precedence="default"
    />
  );

  if (!lang || !isValidLanguage(lang)) {
    return (
      <>
        {nonLatinFontLink}
        <LanguagePicker slug={slug} restaurantName={menu.restaurant.name} logoUrl={menu.restaurant.logoUrl} />
      </>
    );
  }

  // Table QR (E4): /t/<token> leaves the table in a cookie; the buttons show
  // only for an active table of this restaurant on a plan with call_staff.
  const tableToken = (ent.call_staff || ent.ordering) && !print ? (await cookies()).get(TABLE_COOKIE)?.value : undefined;
  const diningTable = tableToken
    ? await prisma.diningTable.findUnique({ where: { qrToken: tableToken }, select: { label: true, active: true, restaurantId: true } })
    : null;
  // The landing page demo: ordering and staff calls work in simulation
  // (nothing is sent to the API, so no order or call is ever recorded).
  const demoTable = slug === DEMO_MENU_SLUG && !print ? { token: "demo", label: "12", ordering: true, reviewUrl: null, demo: true } : null;
  const table = demoTable ??
    (tableToken && diningTable?.active && diningTable.restaurantId === menu.restaurantId
      ? {
          token: tableToken,
          label: diningTable.label,
          ordering: ent.ordering,
          reviewUrl: ent.review_request ? menu.restaurant.googleReviewUrl : null,
        }
      : null);

  const restaurant = {
    name: menu.restaurant.name,
    logoUrl: menu.restaurant.logoUrl,
    address: menu.restaurant.address,
    city: menu.restaurant.city,
    country: menu.restaurant.country,
    currency: menu.restaurant.currency,
    defaultLanguage: menu.defaultLanguage,
    keepOriginalNames: menu.keepOriginalNames,
    slug: menu.slug,
    sections,
  };

  return (
    <>
      {nonLatinFontLink}
      <MenuView restaurant={restaurant} lang={lang} print={print === "1"} features={features} table={table} stats={ent.language_report && print !== "1"} />
    </>
  );
}
