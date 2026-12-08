"use client";

import { Eye } from "lucide-react";

/** Fixed strip on the temporary preview: makes clear this is not the live
 * menu, and when the link dies. The time is shown in the viewer's zone. */
export function PreviewBanner({ text, expiresAt }: { text: string; expiresAt: string }) {
  const time = new Date(expiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return (
    <>
      <div className="h-12" aria-hidden />
      <div
        role="status"
        className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-center gap-2 bg-amber px-4 py-3 text-center text-sm font-medium text-navy shadow-[0_-4px_16px_rgba(0,0,0,0.15)]"
      >
        <Eye size={16} className="shrink-0" />
        {text.replace("{time}", time)}
      </div>
    </>
  );
}
