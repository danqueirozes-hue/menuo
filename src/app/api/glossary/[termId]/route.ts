import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId } from "@/lib/session";
import { planForUser, planLimitBody } from "@/lib/entitlements";
import { cleanTranslations, findDuplicate, glossarySchema, invalidateScopes, serializeTerm } from "@/lib/glossary-api";

async function ownedTerm(termId: string, userId: string) {
  const term = await prisma.glossaryTerm.findUnique({ where: { id: termId } });
  return term && term.ownerId === userId ? term : null;
}

export async function PATCH(req: Request, { params }: { params: Promise<{ termId: string }> }) {
  const { termId } = await params;
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const current = await ownedTerm(termId, userId);
  if (!current) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const plan = await planForUser(userId);
  if (!plan.entitlements.glossary) {
    return NextResponse.json(await planLimitBody("glossary", "The glossary isn't included in your plan.", plan.code), { status: 403 });
  }
  const body = (await req.json().catch(() => null)) as { restaurantId?: unknown } | null;
  const parsed = glossarySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { term, mode, translations, shared } = parsed.data;

  // Un-sharing pins the term to the establishment it is being edited from.
  let restaurantId = current.restaurantId;
  if (shared && plan.entitlements.central_mgmt) restaurantId = null;
  else if (!shared && current.restaurantId === null) {
    const target = typeof body?.restaurantId === "string" ? body.restaurantId : null;
    const owned = target ? await prisma.restaurant.findFirst({ where: { id: target, ownerId: userId }, select: { id: true } }) : null;
    if (!owned) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    restaurantId = owned.id;
  }

  if (await findDuplicate(userId, restaurantId, term, termId)) {
    return NextResponse.json({ error: "duplicate" }, { status: 409 });
  }
  const updated = await prisma.glossaryTerm.update({
    where: { id: termId },
    data: { term, mode, restaurantId, translations: cleanTranslations(mode, translations) },
  });
  const menuIds = await invalidateScopes(userId, [current.restaurantId, restaurantId], [current.term, term]);
  return NextResponse.json({ term: serializeTerm(updated), menuIds });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ termId: string }> }) {
  const { termId } = await params;
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const current = await ownedTerm(termId, userId);
  if (!current) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.glossaryTerm.delete({ where: { id: termId } });
  // Deleting is allowed on any plan; re-translation then runs without the term.
  const menuIds = await invalidateScopes(userId, [current.restaurantId], [current.term]);
  return NextResponse.json({ ok: true, menuIds });
}
