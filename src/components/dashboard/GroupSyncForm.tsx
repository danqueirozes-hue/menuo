"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import type { GroupDict } from "@/lib/dashboard-group-content";

/** Pick locations and copy/update a master menu there. */
export function GroupSyncForm({
  masterMenuId,
  locations,
  dict,
}: {
  masterMenuId: string;
  locations: { id: string; name: string; hasCopy: boolean }[];
  dict: GroupDict["master"];
}) {
  const router = useRouter();
  // Locations that already have a copy start selected: "sync again" is the usual action.
  const [selected, setSelected] = useState<Set<string>>(() => new Set(locations.filter((l) => l.hasCopy).map((l) => l.id)));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [error, setError] = useState(false);

  function toggle(id: string) {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }

  async function sync() {
    if (!selected.size || busy) return;
    setBusy(true);
    setMsg(null);
    setError(false);
    // One location per request: each stays well inside the hosting timeout.
    let done = 0;
    const skipped: string[] = [];
    let failed = false;
    for (const id of selected) {
      const res = await fetch("/api/group/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ masterMenuId, restaurantIds: [id] }),
      }).catch(() => null);
      const data = res ? await res.json().catch(() => null) : null;
      if (!res?.ok || !data) {
        failed = true;
        break;
      }
      done += data.results.length;
      skipped.push(...(data.skipped as string[]));
    }
    setBusy(false);
    const names = skipped.map((id) => locations.find((l) => l.id === id)?.name ?? id);
    setError(failed);
    setMsg(
      [failed ? dict.error : "", dict.done.replace("{n}", String(done)), names.length ? dict.skipped.replace("{names}", names.join(", ")) : ""]
        .filter(Boolean)
        .join(" ")
    );
    router.refresh();
  }

  return (
    <div className="mt-4 border-t border-border pt-4">
      <p className="text-sm text-ink">{dict.syncTo}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {locations.map((l) => (
          <label key={l.id} className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1 text-sm ${selected.has(l.id) ? "border-amber bg-amber/10 text-ink" : "border-border text-ink-soft"}`}>
            <input type="checkbox" className="accent-amber" checked={selected.has(l.id)} onChange={() => toggle(l.id)} />
            {l.name}
          </label>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          onClick={sync}
          disabled={!selected.size || busy}
          className="flex items-center gap-2 rounded-full bg-navy px-4 py-1.5 text-sm font-semibold text-paper hover:opacity-90 disabled:opacity-40"
        >
          <RefreshCw size={14} className={busy ? "animate-spin" : ""} /> {busy ? dict.syncing : dict.sync}
        </button>
        {msg && <p className={`text-sm ${error ? "text-red-600" : "text-green"}`}>{msg}</p>}
      </div>
    </div>
  );
}
