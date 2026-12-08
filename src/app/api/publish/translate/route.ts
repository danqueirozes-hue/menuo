import { NextResponse } from "next/server";
import { getCurrentUserId, requireOwnedMenu } from "@/lib/session";
import { runTranslationBatch } from "@/lib/translation-progress";

// Called repeatedly by the dashboard until `remaining` hits 0 — from step 3
// (translate, before any payment) and after publishing. Each call only
// translates a small, bounded batch (see TRANSLATE_BATCH_SIZE in
// src/lib/translation-progress.ts) so this stays fast regardless of how
// large the menu is. Translations are only shown to guests once the menu is
// published (which needs a plan), plus in the owner's 1-hour preview.
export async function POST(req: Request) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const menuId = body?.menuId as string | undefined;
  if (!menuId) return NextResponse.json({ error: "Missing menuId" }, { status: 400 });

  const menu = await requireOwnedMenu(menuId, userId);
  if (!menu) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { remaining, translatedInBatch } = await runTranslationBatch(menu);
  return NextResponse.json({ remaining, translatedInBatch, done: remaining === 0 });
}
