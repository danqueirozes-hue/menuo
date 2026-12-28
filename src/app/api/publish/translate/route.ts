import { NextResponse } from "next/server";
import { getCurrentUserId, requireOwnedMenu } from "@/lib/session";
import { runTranslationBatch } from "@/lib/translation-progress";
import { planForUser, planLimitBody } from "@/lib/entitlements";

// Called repeatedly by the dashboard until `remaining` hits 0 — from step 3
// (translate, before any payment) and after publishing. Each call only
// translates a small, bounded batch (see TRANSLATE_BATCH_SIZE in
// src/lib/translation-progress.ts) so this stays fast regardless of how
// large the menu is. Plans without translation (Free) get 403 plan_limit.
export async function POST(req: Request) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const menuId = body?.menuId as string | undefined;
  if (!menuId) return NextResponse.json({ error: "Missing menuId" }, { status: 400 });

  const menu = await requireOwnedMenu(menuId, userId);
  if (!menu) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const plan = await planForUser(userId);
  if (!plan.entitlements.translation) {
    return NextResponse.json(await planLimitBody("translation", "Translation isn't included in your plan.", plan.code), { status: 403 });
  }

  const { remaining, translatedInBatch } = await runTranslationBatch(menu);
  return NextResponse.json({ remaining, translatedInBatch, done: remaining === 0 });
}
