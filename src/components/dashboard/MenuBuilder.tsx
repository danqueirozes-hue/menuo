"use client";

import { useCallback, useState } from "react";
import { Plus } from "lucide-react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { SortableSection } from "./SortableSection";
import { ItemEditor } from "./ItemEditor";
import { AiPhotosPanel, useAiPhotos } from "./AiPhotos";
import { PlanLock, type PlanLockInfo } from "./PlanLock";
import { AllergensHiddenContext } from "./allergens-visibility";
import { ClientSection, ClientItem } from "./types";
import { DietaryFlags } from "@/lib/dietary-tags";
import type { BuilderDict } from "@/lib/builder-content";

async function api<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  if (!res.ok) throw new Error("Request failed");
  return res.json();
}

export function MenuBuilder({
  menuId,
  initialSections,
  currency,
  dict,
  aiPhotosEnabled = false,
  locks = {},
  hideAllergens = false,
}: {
  menuId: string;
  initialSections: ClientSection[];
  currency: string;
  dict: BuilderDict;
  /** Cloudflare is configured: offer AI illustrative photos. */
  aiPhotosEnabled?: boolean;
  /** Features the plan doesn't include (padlock + "Fazer upgrade"). */
  locks?: { aiPhotos?: PlanLockInfo; allergens?: PlanLockInfo };
  /** Brazilian accounts: no allergen list, only vegetarian/vegan. */
  hideAllergens?: boolean;
}) {
  const [sections, setSections] = useState<ClientSection[]>(initialSections);
  const [newSectionName, setNewSectionName] = useState("");
  const [itemEditor, setItemEditor] = useState<{ sectionId: string; item?: ClientItem } | null>(
    null
  );

  const putAiPhoto = useCallback((itemId: string, url: string) => {
    setSections((prev) =>
      prev.map((s) => ({
        ...s,
        items: s.items.map((i) => (i.id === itemId ? { ...i, photoUrl: url, photoAi: true } : i)),
      }))
    );
  }, []);
  const ai = useAiPhotos(menuId, putAiPhoto);
  const missingPhotos = sections.reduce((n, s) => n + s.items.filter((i) => !i.photoUrl).length, 0);
  const aiPhoto = aiPhotosEnabled && !locks.aiPhotos
    ? { generating: ai.generating, busy: ai.busy, onGenerate: (item: ClientItem) => ai.start([item.id]) }
    : undefined;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } })
  );

  async function addSection(name: string) {
    if (!name.trim()) return;
    const created = await api<ClientSection>("/api/sections", {
      method: "POST",
      body: JSON.stringify({ menuId, name: name.trim() }),
    });
    setSections((prev) => [...prev, { ...created, items: [] }]);
    setNewSectionName("");
  }

  async function renameSection(id: string, name: string) {
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, name } : s)));
    await api(`/api/sections/${id}`, { method: "PATCH", body: JSON.stringify({ name }) });
  }

  async function deleteSection(id: string) {
    if (!confirm(dict.confirmDeleteSection)) return;
    setSections((prev) => prev.filter((s) => s.id !== id));
    await api(`/api/sections/${id}`, { method: "DELETE" });
  }

  function handleSectionDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sections.findIndex((s) => s.id === active.id);
    const newIndex = sections.findIndex((s) => s.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(sections, oldIndex, newIndex);
    setSections(reordered);

    Promise.all(
      reordered.map((s, index) =>
        api(`/api/sections/${s.id}`, {
          method: "PATCH",
          body: JSON.stringify({ position: index }),
        })
      )
    );
  }

  function reorderItems(sectionId: string, items: ClientItem[]) {
    setSections((prev) => prev.map((s) => (s.id === sectionId ? { ...s, items } : s)));
    Promise.all(
      items.map((item, index) =>
        api(`/api/items/${item.id}`, {
          method: "PATCH",
          body: JSON.stringify({ position: index }),
        })
      )
    );
  }

  async function saveItem(
    sectionId: string,
    existing: ClientItem | undefined,
    data: {
      name: string;
      description: string;
      photoUrl?: string;
      hasVariants: boolean;
      price?: number;
      variants: { label: string; price: number }[];
      allergens: string[];
      allergensConfirmed: boolean;
    } & DietaryFlags
  ) {
    if (existing) {
      const updated = await api<ClientItem>(`/api/items/${existing.id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      });
      setSections((prev) =>
        prev.map((s) =>
          s.id === sectionId
            ? { ...s, items: s.items.map((i) => (i.id === existing.id ? updated : i)) }
            : s
        )
      );
    } else {
      const created = await api<ClientItem>("/api/items", {
        method: "POST",
        body: JSON.stringify({ sectionId, ...data }),
      });
      setSections((prev) =>
        prev.map((s) => (s.id === sectionId ? { ...s, items: [...s.items, created] } : s))
      );
    }
    setItemEditor(null);
  }

  async function deleteItem(sectionId: string, item: ClientItem) {
    if (!confirm(dict.confirmDeleteDish.replace("{name}", item.name))) return;
    setSections((prev) =>
      prev.map((s) =>
        s.id === sectionId ? { ...s, items: s.items.filter((i) => i.id !== item.id) } : s
      )
    );
    await api(`/api/items/${item.id}`, { method: "DELETE" });
  }

  return (
    <AllergensHiddenContext.Provider value={hideAllergens}>
    <div className="space-y-8">
      {aiPhotosEnabled &&
        (locks.aiPhotos ? (
          missingPhotos > 0 && <PlanLock {...locks.aiPhotos} compact />
        ) : (
          <AiPhotosPanel missing={missingPhotos} ai={ai} dict={dict.aiPhotos} />
        ))}
      <DndContext
        id="sections-dnd"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleSectionDragEnd}
      >
        <SortableContext items={sections.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          {sections.map((section) => (
            <SortableSection
              key={section.id}
              section={section}
              currency={currency}
              dict={dict}
              onRename={(name) => renameSection(section.id, name)}
              onDelete={() => deleteSection(section.id)}
              onReorderItems={(items) => reorderItems(section.id, items)}
              onAddItem={() => setItemEditor({ sectionId: section.id })}
              onEditItem={(item) => setItemEditor({ sectionId: section.id, item })}
              onDeleteItem={(item) => deleteItem(section.id, item)}
              aiPhoto={aiPhoto}
            />
          ))}
        </SortableContext>
      </DndContext>

      <div className="rounded-xl border border-dashed border-border p-6">
        <p className="text-sm font-medium text-ink">{dict.addSectionTitle}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {dict.sectionSuggestions.map((s) => (
            <button
              key={s}
              onClick={() => addSection(s)}
              className="rounded-full border border-border px-3 py-1 text-xs text-ink-soft hover:border-amber hover:text-amber"
            >
              {s}
            </button>
          ))}
        </div>
        <div className="mt-4 flex gap-3">
          <Input
            value={newSectionName}
            onChange={(e) => setNewSectionName(e.target.value)}
            placeholder={dict.customSectionPlaceholder}
            onKeyDown={(e) => e.key === "Enter" && addSection(newSectionName)}
          />
          <Button variant="outline" onClick={() => addSection(newSectionName)}>
            <Plus size={16} /> {dict.add}
          </Button>
        </div>
      </div>

      {itemEditor && (
        <ItemEditor
          initial={itemEditor.item}
          dict={dict}
          allergensLock={locks.allergens}
          onCancel={() => setItemEditor(null)}
          onSave={(data) => saveItem(itemEditor.sectionId, itemEditor.item, data)}
        />
      )}
    </div>
    </AllergensHiddenContext.Provider>
  );
}
