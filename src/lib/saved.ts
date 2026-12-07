export const SAVED_STORAGE_KEY = "nammanest-saved-v1";

export interface SavedItems {
  listings: string[];
  areas: string[];
}

export const EMPTY_SAVED: SavedItems = { listings: [], areas: [] };

export function parseSavedItems(value: string | null): SavedItems {
  if (!value) return EMPTY_SAVED;
  try {
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== "object") return EMPTY_SAVED;
    const candidate = parsed as { listings?: unknown; areas?: unknown };
    return {
      listings: Array.isArray(candidate.listings) ? candidate.listings.filter((x): x is string => typeof x === "string") : [],
      areas: Array.isArray(candidate.areas) ? candidate.areas.filter((x): x is string => typeof x === "string") : []
    };
  } catch {
    return EMPTY_SAVED;
  }
}

export function toggleSaved(items: SavedItems, kind: keyof SavedItems, id: string): SavedItems {
  const current = items[kind];
  return {
    ...items,
    [kind]: current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]
  };
}

export function persistSavedItems(storage: Pick<Storage, "setItem">, items: SavedItems): void {
  storage.setItem(SAVED_STORAGE_KEY, JSON.stringify(items));
}
