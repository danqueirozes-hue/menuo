import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

/** Partner portal session — deliberately separate from the restaurant
 * accounts' NextAuth session, so a partner never gets a menu account (nor
 * its onboarding emails) and an account never reaches the portal.
 *
 * Cookie value: `<partnerId>.<sessionVersion>.<expiry base36>.<HMAC>`, signed
 * with AUTH_SECRET. Bumping Partner.sessionVersion (password change,
 * deactivation) invalidates every open session. */
export const PARTNER_COOKIE = "menuo_partner";
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

function sign(payload: string): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not configured");
  return createHmac("sha256", secret).update(`menuo-partner:${payload}`).digest("base64url");
}

export function createPartnerToken(partnerId: string, sessionVersion: number, now = Date.now()) {
  const exp = now + TTL_MS;
  const payload = `${partnerId}.${sessionVersion}.${exp.toString(36)}`;
  return { value: `${payload}.${sign(payload)}`, expires: new Date(exp) };
}

function readToken(token: string): { partnerId: string; sessionVersion: number } | null {
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [partnerId, version, expRaw, sig] = parts;
  const expected = Buffer.from(sign(`${partnerId}.${version}.${expRaw}`));
  const given = Buffer.from(sig);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  const exp = parseInt(expRaw, 36);
  if (!Number.isFinite(exp) || exp < Date.now()) return null;
  return { partnerId, sessionVersion: Number(version) };
}

export const partnerCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

/** The signed-in, active partner, or null. */
export async function getCurrentPartner() {
  const raw = (await cookies()).get(PARTNER_COOKIE)?.value;
  if (!raw) return null;
  const t = readToken(raw);
  if (!t) return null;
  const partner = await prisma.partner.findUnique({ where: { id: t.partnerId } });
  if (!partner || !partner.active || partner.sessionVersion !== t.sessionVersion) return null;
  return partner;
}

/** Country codes whose leads the partner may see (null = all). */
export function partnerCountries(partner: { countries: string }): string[] | null {
  const list = partner.countries.split(",").map((c) => c.trim().toUpperCase()).filter(Boolean);
  return list.length ? list : null;
}
