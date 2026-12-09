export type ClientItemVariant = {
  id: string;
  label: string;
  priceCents: number;
  position: number;
};

export type ClientItem = {
  id: string;
  name: string;
  description: string;
  priceCents: number;
  hasVariants: boolean;
  variants: ClientItemVariant[];
  photoUrl: string | null;
  /** photoUrl is an AI-generated illustrative photo. */
  photoAi: boolean;
  position: number;
  isAvailable: boolean;
  isVegetarian: boolean;
  isVegan: boolean;
  isGlutenFree: boolean;
  hasSeafood: boolean;
  isSpecialty: boolean;
  isNew: boolean;
  allergens: string[];
  allergensConfirmed: boolean;
};

/** Per-dish AI photo action, when AI photos are available. */
export type AiPhotoControls = {
  generating: Set<string>;
  busy: boolean;
  onGenerate: (item: ClientItem) => void;
};

export type ClientSection = {
  id: string;
  name: string;
  position: number;
  items: ClientItem[];
};
