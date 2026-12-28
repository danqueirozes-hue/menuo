import { prisma } from "@/lib/prisma";
import { requireAdminUserId } from "@/lib/session";
import { AdminAdminsPanel } from "@/components/admin/AdminAdminsPanel";

export default async function AdminAdminsPage() {
  const selfId = await requireAdminUserId();
  const admins = await prisma.user.findMany({
    where: { isAdmin: true },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, email: true, createdAt: true, lastLoginAt: true },
  });

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Admins</h1>
      <p className="mt-2 text-ink-soft">People who can open this admin area.</p>
      <div className="mt-6">
        <AdminAdminsPanel
          selfId={selfId ?? ""}
          admins={admins.map((a) => ({
            id: a.id,
            name: a.name,
            email: a.email,
            createdAt: a.createdAt.toISOString(),
            lastLoginAt: a.lastLoginAt?.toISOString() ?? null,
          }))}
        />
      </div>
    </div>
  );
}
