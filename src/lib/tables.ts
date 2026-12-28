import { randomBytes } from "crypto";

/** Cookie the /t/<token> route leaves for the public menu (E4). */
export const TABLE_COOKIE = "menuo_table";
/** How long a scanned table stays attached to the guest's browser. */
export const TABLE_COOKIE_MAX_AGE = 4 * 60 * 60;

/** Random, unguessable token for a table's QR code. */
export function newQrToken(): string {
  return randomBytes(12).toString("base64url");
}

export function tableUrl(origin: string, token: string): string {
  return `${origin.replace(/\/$/, "")}/t/${token}`;
}

/** One call of the same type per table per minute; at most this many calls
 * of any type per table per minute. */
export const SAME_CALL_WINDOW_MS = 60_000;
export const MAX_CALLS_PER_TABLE_PER_MINUTE = 4;
