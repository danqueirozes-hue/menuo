import { isNetlifyRuntime } from "@/lib/runtime";
import { LEAD_SEARCH_STORE } from "@/lib/lead-search";

/** Where a lead search keeps its job, progress and result while it runs:
 * Netlify Blobs in production (shared with the background function), an
 * in-memory map locally (the search runs inside the dev server). */
export type LeadSearchKv = {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<void>;
};

const memory = ((globalThis as { __leadSearchMemory?: Map<string, unknown> }).__leadSearchMemory ??= new Map());

export async function leadSearchStore(): Promise<LeadSearchKv> {
  if (!isNetlifyRuntime()) {
    return {
      get: async <T,>(key: string) => (memory.get(key) as T) ?? null,
      set: async (key, value) => void memory.set(key, value),
    };
  }
  const { getStore } = await import("@netlify/blobs");
  const store = getStore({ name: LEAD_SEARCH_STORE, consistency: "strong" });
  return {
    get: async <T,>(key: string) => (await store.get(key, { type: "json" })) as T | null,
    set: async (key, value) => {
      await store.setJSON(key, value);
    },
  };
}
