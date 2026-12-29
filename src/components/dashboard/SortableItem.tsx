"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Image from "next/image";
import { GripVertical, Pencil, Trash2, ImageOff, Loader2, RefreshCw, Sparkles } from "lucide-react";
import { formatPrice } from "@/lib/currency";
import { ClientItem, AiPhotoControls } from "./types";
import { DIETARY_TAGS } from "@/lib/dietary-tags";
import type { BuilderDict } from "@/lib/builder-content";
import { normalizeAllergens } from "@/lib/allergens";
import { useAllergensHidden } from "./allergens-visibility";

export function SortableItem({
  item,
  currency,
  dict,
  onEdit,
  onDelete,
  aiPhoto,
}: {
  item: ClientItem;
  currency: string;
  dict: BuilderDict;
  onEdit: () => void;
  onDelete: () => void;
  aiPhoto?: AiPhotoControls;
}) {
  const hideAllergens = useAllergensHidden();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });

  const generating = aiPhoto?.generating.has(item.id) ?? false;

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex items-center gap-3 py-4">
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none rounded p-1 text-ink-soft/50 hover:text-ink-soft active:cursor-grabbing"
        aria-label={dict.dragDish}
      >
        <GripVertical size={16} />
      </button>

      <div className="relative h-14 w-14 shrink-0">
        {item.photoUrl ? (
          <Image
            src={item.photoUrl}
            alt={item.name}
            width={56}
            height={56}
            className="h-14 w-14 rounded-md object-cover"
          />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-md bg-paper text-ink-soft/40">
            <ImageOff size={20} />
          </div>
        )}
        {item.photoUrl && item.photoAi && (
          <span className="absolute bottom-0.5 left-0.5 rounded bg-navy/80 px-1 text-[9px] font-semibold leading-4 text-paper">
            {dict.aiPhotos.badge}
          </span>
        )}
        {generating && (
          <div className="absolute inset-0 flex items-center justify-center rounded-md bg-paper/80 text-navy">
            <Loader2 size={18} className="animate-spin" />
          </div>
        )}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium text-ink">{item.name}</p>
          {DIETARY_TAGS.filter((t) => item[t.key]).map(({ key, icon: Icon }) => (
            <Icon key={key} size={13} className="text-green" aria-label={dict.dietary[key]}>
              <title>{dict.dietary[key]}</title>
            </Icon>
          ))}
        </div>
        {item.description && (
          <p className="mt-0.5 line-clamp-1 text-xs text-ink-soft">{item.description}</p>
        )}
        {!hideAllergens && item.allergens.length > 0 && (
          <p className="mt-0.5 text-[11px] text-red-700/80">
            {normalizeAllergens(item.allergens)
              .map((k) => dict.allergens[k])
              .join(" · ")}
          </p>
        )}
      </div>
      {item.hasVariants && item.variants.length > 0 ? (
        <div className="text-right">
          <p className="font-display text-sm text-amber">
            {formatPrice(Math.min(...item.variants.map((v) => v.priceCents)), currency)}
            {" – "}
            {formatPrice(Math.max(...item.variants.map((v) => v.priceCents)), currency)}
          </p>
          <p className="text-[10px] text-ink-soft">{dict.optionsCount.replace("{count}", String(item.variants.length))}</p>
        </div>
      ) : (
        <p className="font-display text-sm text-amber">{formatPrice(item.priceCents, currency)}</p>
      )}
      <div className="flex items-center gap-1 text-ink-soft">
        {aiPhoto && (!item.photoUrl || item.photoAi) && (
          <button
            onClick={() => aiPhoto.onGenerate(item)}
            disabled={aiPhoto.busy}
            className="rounded p-1.5 hover:bg-paper hover:text-amber disabled:opacity-40"
            aria-label={item.photoAi ? dict.aiPhotos.regenerate : dict.aiPhotos.generateOne}
            title={item.photoAi ? dict.aiPhotos.regenerate : dict.aiPhotos.generateOne}
          >
            {item.photoAi ? <RefreshCw size={15} /> : <Sparkles size={15} />}
          </button>
        )}
        <button
          onClick={onEdit}
          className="rounded p-1.5 hover:bg-paper hover:text-amber"
          aria-label={dict.editDish}
        >
          <Pencil size={15} />
        </button>
        <button
          onClick={onDelete}
          className="rounded p-1.5 hover:bg-paper hover:text-red-600"
          aria-label={dict.deleteDish}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
