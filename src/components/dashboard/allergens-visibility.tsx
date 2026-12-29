"use client";

import { createContext, useContext } from "react";

/** Brazilian accounts (User.market = "br") don't use the EU allergen list:
 * the builder hides it and keeps only the vegetarian/vegan tags. */
export const AllergensHiddenContext = createContext(false);

export function useAllergensHidden(): boolean {
  return useContext(AllergensHiddenContext);
}
