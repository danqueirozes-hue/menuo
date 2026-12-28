import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUserId, requireOwnedRestaurant } from "@/lib/session";
import { planForUser, planLimitBody } from "@/lib/entitlements";
import { cleanTranslations, findDuplicate, glossarySchema, invalidateScopes, serializeTerm } from "@/lib/glossary-api";

/** The restaurant's glossary: its own terms plus the account-wide ones. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await requireOwnedRestaurant(id, userId))) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const terms = await prisma.glossaryTerm.findMany({
    where: { ownerId: userId, OR: [{ restaurantId: id }, { restaurantId: null }] },
    orderBy: { term: "asc" },
  });
  return NextResponse.json({ terms: terms.map(serializeTerm) });
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!(await requireOwnedRestaurant(id, userId))) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const plan = await planForUser(userId);
  if (!plan.entitlements.glossary) {
    return NextResponse.json(await planLimitBody("glossary", "The glossary isn't included in your plan.", plan.code), { status: 403 });
  }
  const parsed = glossarySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const { term, mode, translations, shared } = parsed.data;
  const restaurantId = shared && plan.entitlements.central_mgmt ? null : id;

  if (await findDuplicate(userId, restaurantId, term)) {
    return NextResponse.json({ error: "duplicate" }, { status: 409 });
  }
  const created = await prisma.glossaryTerm.create({
    data: { ownerId: userId, restaurantId, term, mode, translations: cleanTranslations(mode, translations) },
  });
  const menuIds = await invalidateScopes(userId, [restaurantId], [term]);
  return NextResponse.json({ term: serializeTerm(created), menuIds });
}
