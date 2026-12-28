import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { TABLE_COOKIE, TABLE_COOKIE_MAX_AGE } from "@/lib/tables";
import { publishedMenusForTable } from "@/lib/table-menus";

/** A table's QR code: remembers the table, then opens the restaurant's
 * published menu (or a list when there are several). */
export async function GET(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const table = await prisma.diningTable.findUnique({ where: { qrToken: token }, select: { restaurantId: true, active: true } });
  if (!table) return new NextResponse("Not found", { status: 404 });

  const menus = await publishedMenusForTable(table.restaurantId);
  const target = menus.length === 1 ? `/m/${menus[0].slug}` : `/t/${token}/menus`;
  const res = NextResponse.redirect(new URL(target, req.url), 302);
  if (table.active) {
    res.cookies.set(TABLE_COOKIE, token, { maxAge: TABLE_COOKIE_MAX_AGE, httpOnly: true, sameSite: "lax", secure: true, path: "/" });
  } else {
    res.cookies.delete(TABLE_COOKIE);
  }
  return res;
}
