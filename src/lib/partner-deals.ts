import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { DEAL_STAGES } from "@/lib/partner-commission";
import { ALL_PLAN_KEYS } from "@/lib/plans";

const optText = (max: number) => z.string().trim().max(max).nullable().optional();

/** Editable deal fields (create + update). */
export const dealFields = z.object({
  name: z.string().trim().max(200).optional(),
  contactName: optText(200),
  email: optText(200),
  phone: optText(60),
  city: optText(120),
  countryCode: optText(2),
  plan: z.enum(ALL_PLAN_KEYS as [string, ...string[]]).nullable().optional(),
  interval: z.enum(["monthly", "annual"]).optional(),
  stage: z.enum(DEAL_STAGES as [string, ...string[]]).optional(),
  notes: optText(4000),
  /** Customer's MENUO account email ("" unlinks). */
  customerEmail: z.string().trim().toLowerCase().max(200).optional(),
});

export const dealInclude = {
  customerUser: { select: { email: true, subscription: { select: { plan: true, interval: true, status: true } } } },
  _count: { select: { commissions: true } },
  partner: { select: { name: true } },
} satisfies Prisma.PartnerDealInclude;

type DealWithInclude = Prisma.PartnerDealGetPayload<{ include: typeof dealInclude }>;

export type ClientDeal = {
  id: string;
  /** Who works the deal (portal admins see everyone's pipeline). */
  partnerId: string;
  partnerName: string;
  name: string;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  countryCode: string | null;
  plan: string | null;
  interval: string;
  stage: string;
  notes: string | null;
  leadId: string | null;
  customerEmail: string | null;
  customerPlan: string | null;
  customerStatus: string | null;
  commissions: number;
  updatedAt: string;
};

export function dealForClient(d: DealWithInclude): ClientDeal {
  return {
    id: d.id,
    partnerId: d.partnerId,
    partnerName: d.partner.name,
    name: d.name,
    contactName: d.contactName,
    email: d.email,
    phone: d.phone,
    city: d.city,
    countryCode: d.countryCode,
    plan: d.plan,
    interval: d.interval,
    stage: d.stage,
    notes: d.notes,
    leadId: d.leadId,
    customerEmail: d.customerUser?.email ?? null,
    customerPlan: d.customerUser?.subscription?.plan ?? null,
    customerStatus: d.customerUser?.subscription?.status ?? null,
    commissions: d._count.commissions,
    updatedAt: d.updatedAt.toISOString(),
  };
}

/** Admin field: countries whose leads a partner sees ("IT, PT" → "IT,PT"). */
export const partnerCountriesSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^([A-Z]{2})?(\s*,\s*[A-Z]{2})*$/, "Use ISO codes separated by commas (IT, PT…)")
  .transform((s) => s.split(",").map((c) => c.trim()).filter(Boolean).join(","));
