import { NextResponse } from "next/server";
import { PARTNER_COOKIE, partnerCookieOptions } from "@/lib/partner-auth";

export async function POST(req: Request) {
  const res = NextResponse.redirect(new URL("/parceiros", req.url), 303);
  res.cookies.set(PARTNER_COOKIE, "", { ...partnerCookieOptions, maxAge: 0 });
  return res;
}
