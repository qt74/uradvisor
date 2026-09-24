import { createContext, useContext } from "react";
import { initialCatalog, type CatalogEntry } from "./catalog";
import type { Plan } from "@/data/plans";

export const CatalogContext = createContext<{
  entries: CatalogEntry[];
  plans: Plan[];
  ready: boolean;
  local: boolean;
  save: (entries: CatalogEntry[]) => void;
  reset: () => void;
}>({
  entries: initialCatalog(),
  plans: [],
  ready: false,
  local: false,
  save: () => {
    throw new Error("Catalog provider unavailable");
  },
  reset: () => {},
});
export const useCatalog = () => useContext(CatalogContext);
