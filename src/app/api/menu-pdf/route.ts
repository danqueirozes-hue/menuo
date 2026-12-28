import { NextResponse } from "next/server";
import { planForUser, planLimitBody } from "@/lib/entitlements";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId, requireMenuIdOwnership } from "@/lib/session";
import { isValidLanguage } from "@/lib/languages";
import { launchBrowser } from "@/lib/browser";

export async function GET(req: Request) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const lang = url.searchParams.get("lang") ?? "";
  const menuId = url.searchParams.get("menuId") ?? "";
  if (!isValidLanguage(lang)) {
    return NextResponse.json({ error: "Unsupported language" }, { status: 400 });
  }

  const owned = await requireMenuIdOwnership(menuId, userId);
  if (!owned) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const plan = await planForUser(userId);
  if (!plan.entitlements.pdf_export) {
    return NextResponse.json(await planLimitBody("pdf_export", "PDF export isn't included in your plan.", plan.code), { status: 403 });
  }

  const menu = await prisma.menu.findUnique({ where: { id: menuId }, select: { slug: true, isPublished: true, defaultLanguage: true } });
  if (!menu) return NextResponse.json({ error: "Not found" }, { status: 404 });
  // Free: a translated PDF would publish the translation; original language only.
  if (!plan.entitlements.publish_translations && lang !== menu.defaultLanguage) {
    return NextResponse.json(await planLimitBody("publish_translations", "Translated PDFs need a paid plan.", plan.code), { status: 403 });
  }
  if (!menu.isPublished) {
    return NextResponse.json({ error: "Publish your menu before exporting a PDF." }, { status: 400 });
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const targetUrl = `${siteUrl}/m/${menu.slug}?lang=${lang}&print=1`;

  // Render the exact same public menu page guests see from the QR code, then
  // print it to PDF — this is what keeps the PDF a faithful copy instead of a
  // separately maintained layout that can drift from the real thing.
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage({ viewport: { width: 800, height: 1000 } });
    await page.goto(targetUrl, { waitUntil: "networkidle" });
    // Arabic/CJK/Thai/Devanagari text relies on the Noto webfonts loaded by
    // the page (see src/app/m/[slug]/page.tsx) — "networkidle" alone doesn't
    // guarantee those fonts finished swapping in before the snapshot.
    await page.evaluate(() => document.fonts.ready);

    const pdfBuffer = await page.pdf({
      format: "A4",
      printBackground: true,
      // Zero margins made every page after the first look cramped, since the
      // dish list runs straight to the paper's physical edge once it spills
      // past page 1. A consistent margin on every page (page 1 included, so
      // the navy header reads as a framed banner rather than only page 1
      // being edge-to-edge) is what an actual print shop would do.
      margin: { top: "10mm", bottom: "14mm", left: "12mm", right: "12mm" },
    });

    return new NextResponse(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${menu.slug}-menu-${lang}.pdf"`,
      },
    });
  } finally {
    await browser.close();
  }
}
