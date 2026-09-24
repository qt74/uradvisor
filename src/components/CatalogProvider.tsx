import { useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { CatalogContext } from "@/lib/catalog-context";
import { getPublishedCatalog } from "@/lib/catalog.functions";
import {
  activePlans,
  CATALOG_KEY,
  catalogSchema,
  initialCatalog,
  parseCatalog,
  type CatalogEntry,
} from "@/lib/catalog";

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState(initialCatalog);
  const [ready, setReady] = useState(false);
  const [local, setLocal] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const restore = () => {
      try {
        const raw = localStorage.getItem(CATALOG_KEY);
        setEntries(raw ? parseCatalog(raw) : initialCatalog());
        setLocal(Boolean(raw));
      } catch {
        toast.error(
          "Saved catalog could not be loaded. The bundled catalog is shown; your saved data has not been overwritten.",
        );
      }
      setReady(true);
    };
    restore();
    try {
      if (!localStorage.getItem(CATALOG_KEY)) {
        void getPublishedCatalog()
          .then((published) => {
            if (!cancelled && published && !localStorage.getItem(CATALOG_KEY))
              setEntries(published);
          })
          .catch(() => {
            if (!cancelled)
              toast.error(
                "The published catalog could not be loaded. Showing the bundled catalog.",
              );
          });
      }
    } catch {
      /* Storage may be blocked; in-memory bundled browsing still works. */
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key === CATALOG_KEY) restore();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      cancelled = true;
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  const plans = useMemo(() => activePlans(entries), [entries]);
  const save = (next: CatalogEntry[]) => {
    const parsed = catalogSchema.parse({ version: 1, entries: next });
    localStorage.setItem(CATALOG_KEY, JSON.stringify(parsed));
    setEntries(parsed.entries);
    setLocal(true);
  };
  const reset = () => {
    localStorage.removeItem(CATALOG_KEY);
    setEntries(initialCatalog());
    setLocal(false);
  };
  return (
    <CatalogContext.Provider value={{ entries, plans, ready, local, save, reset }}>
      {children}
    </CatalogContext.Provider>
  );
}
