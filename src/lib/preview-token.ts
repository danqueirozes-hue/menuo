import { createHmac, timingSafeEqual } from "node:crypto";

/** Temporary preview links for unpublished menus (onboarding step 4).
 * The token carries the menu id and an expiry, signed with AUTH_SECRET, so
 * nothing is stored and a link simply stops working after PREVIEW_TTL_MS.
 * Only the logged-in owner can mint one (dashboard preview page). */
export const PREVIEW_TTL_MS = 60 * 60 * 1000;

function sign(payload: string): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not configured");
  return createHmac("sha256", secret).update(`menuo-preview:${payload}`).digest("base64url");
}

export function createPreviewToken(menuId: string, now = Date.now()): { token: string; expiresAt: Date } {
  const exp = now + PREVIEW_TTL_MS;
  const payload = `${menuId}.${exp.toString(36)}`;
  return { token: `${payload}.${sign(payload)}`, expiresAt: new Date(exp) };
}

export type PreviewCheck = { ok: true; menuId: string; expiresAt: Date } | { ok: false };

export function verifyPreviewToken(token: string): PreviewCheck {
  const parts = token.split(".");
  if (parts.length !== 3) return { ok: false };
  const [menuId, expRaw, sig] = parts;
  const payload = `${menuId}.${expRaw}`;
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(sig);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return { ok: false };
  const exp = parseInt(expRaw, 36);
  if (!Number.isFinite(exp) || exp < Date.now()) return { ok: false };
  return { ok: true, menuId, expiresAt: new Date(exp) };
}
