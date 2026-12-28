import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { publishedMenusForTable } from "@/lib/table-menus";

/** More than one published menu: let the guest pick (names as the owner wrote them). */
export default async function TableMenusPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const table = await prisma.diningTable.findUnique({ where: { qrToken: token }, select: { restaurantId: true } });
  if (!table) notFound();
  const menus = await publishedMenusForTable(table.restaurantId);
  if (!menus.length) notFound();

  return (
    <main className="flex min-h-screen flex-col items-center bg-paper px-6 py-16">
      <h1 className="font-display text-3xl text-ink">{menus[0].restaurantName}</h1>
      <ul className="mt-10 flex w-full max-w-sm flex-col gap-3">
        {menus.map((m) => (
          <li key={m.slug}>
            <Link
              href={`/m/${m.slug}`}
              className="block rounded-2xl border border-border bg-white px-5 py-4 text-center font-medium text-ink hover:border-amber"
            >
              {m.name}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
