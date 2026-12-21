import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentPartner } from "@/lib/partner-auth";
import { assignLeads, isPortalAdmin } from "@/lib/partner-leads";

const schema = z.object({
  leadIds: z.array(z.string().min(1)).min(1).max(200),
  /** Who receives the leads (portal admins only; default: yourself). */
  partnerId: z.string().optional(),
});

/** Adds the selected leads to a pipeline as "Lead" deals. */
export async function POST(req: Request) {
  const actor = await getCurrentPartner();
  if (!actor) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Selecione ao menos um lead." }, { status: 400 });

  let target = actor;
  if (parsed.data.partnerId && parsed.data.partnerId !== actor.id) {
    if (!isPortalAdmin(actor)) return NextResponse.json({ error: "Apenas admins distribuem leads." }, { status: 403 });
    const other = await prisma.partner.findUnique({ where: { id: parsed.data.partnerId } });
    if (!other || !other.active) return NextResponse.json({ error: "Usuário não encontrado." }, { status: 404 });
    target = other;
  }

  const result = await assignLeads(parsed.data.leadIds, target, actor);
  return NextResponse.json({ ...result, deals: target.id === actor.id ? result.deals : [] });
}
