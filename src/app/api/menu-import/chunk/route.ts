import { NextResponse } from "next/server";
import { getCurrentUserId } from "@/lib/session";
import { isNetlifyRuntime } from "@/lib/runtime";
import {
  MENU_IMPORT_CHUNK_BYTES,
  MENU_IMPORT_MAX_CHUNKS,
  MENU_IMPORT_STORE,
  menuImportChunkKey,
} from "@/lib/menu-import";

/** Receives one piece of a large PDF (see MENU_IMPORT_MAX_PDF_BYTES):
 * each request stays under Netlify's ~6 MB body cap. POST /api/menu-import
 * then joins the pieces and starts the import. Pieces are stored per user,
 * so one account can never read or join another's upload. */
export async function POST(req: Request) {
  const userId = await getCurrentUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isNetlifyRuntime()) return NextResponse.json({ error: "unavailable" }, { status: 503 });

  const form = await req.formData();
  const uploadId = String(form.get("uploadId") ?? "");
  const index = Number(form.get("index") ?? -1);
  const chunk = form.get("chunk");
  if (
    !/^[0-9a-f-]{36}$/.test(uploadId) ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= MENU_IMPORT_MAX_CHUNKS ||
    !(chunk instanceof File) ||
    chunk.size === 0
  ) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  if (chunk.size > MENU_IMPORT_CHUNK_BYTES) return NextResponse.json({ error: "too_large" }, { status: 413 });

  const { getStore } = await import("@netlify/blobs");
  const store = getStore({ name: MENU_IMPORT_STORE, consistency: "strong" });
  await store.set(menuImportChunkKey(userId, uploadId, index), await chunk.arrayBuffer());
  return NextResponse.json({ ok: true });
}
