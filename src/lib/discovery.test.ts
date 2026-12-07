import { describe, expect, it } from "vitest";
import listings from "@/data/listings.json";
import areas from "@/data/areas.json";
import { comparisonDetails, DEFAULT_FILTERS, filterListings } from "@/lib/discovery";
import { EMPTY_SAVED, parseSavedItems, SAVED_STORAGE_KEY, toggleSaved, persistSavedItems } from "@/lib/saved";
import type { Area, Listing } from "@/types";

describe("listing discovery", () => {
  it("filters by goal, locality, beds and budget and sorts by price", () => {
    const result = filterListings(listings as Listing[], {
      ...DEFAULT_FILTERS, mode: "rent", locality: "BTM Layout", beds: 2, maxBudget: 50000, sort: "price-low"
    });
    expect(result.map((x) => x.id)).toEqual(["NN-110"]);
  });

  it("returns an empty result when the budget is below all matching homes", () => {
    expect(filterListings(listings as Listing[], { ...DEFAULT_FILTERS, mode: "buy", maxBudget: 10 })).toEqual([]);
  });

  it("compares neighbourhood information by the selected priority", () => {
    const chosen = (areas as Area[]).filter((area) => ["indiranagar", "whitefield"].includes(area.slug));
    expect(comparisonDetails(chosen, "Transit")[0][0]).toContain("Purple Line");
    expect(comparisonDetails(chosen, "Lifestyle")[1]).toContain("Professionals");
  });
});

describe("saved item persistence", () => {
  it("parses, toggles, and persists saved homes and areas", () => {
    const items = toggleSaved(EMPTY_SAVED, "listings", "NN-101");
    const withArea = toggleSaved(items, "areas", "indiranagar");
    expect(parseSavedItems(JSON.stringify(withArea))).toEqual(withArea);
    const store = { value: "", setItem(key: string, value: string) { expect(key).toBe(SAVED_STORAGE_KEY); this.value = value; } };
    persistSavedItems(store, withArea);
    expect(JSON.parse(store.value)).toEqual(withArea);
    expect(toggleSaved(withArea, "listings", "NN-101").listings).toEqual([]);
  });

  it("falls back safely for invalid or malformed storage values", () => {
    expect(parseSavedItems("{")).toEqual(EMPTY_SAVED);
    expect(parseSavedItems(null)).toEqual(EMPTY_SAVED);
  });
});
