import type { Area, Listing } from "@/types";

export interface SearchFilters {
  mode: "all" | "rent" | "buy";
  locality: string;
  type: string;
  beds: number | "any";
  maxBudget: number | "";
  sort: "recommended" | "price-low" | "price-high";
}

export function filterListings(listings: Listing[], filters: SearchFilters): Listing[] {
  const found = listings.filter((listing) => {
    if (filters.mode !== "all" && listing.mode !== filters.mode) return false;
    if (filters.locality && listing.area !== filters.locality) return false;
    if (filters.type && listing.type !== filters.type) return false;
    if (filters.beds !== "any" && listing.beds < filters.beds) return false;
    if (filters.maxBudget !== "" && listing.price > filters.maxBudget) return false;
    return true;
  });
  if (filters.sort === "price-low") return found.sort((a, b) => a.price - b.price);
  if (filters.sort === "price-high") return found.sort((a, b) => b.price - a.price);
  return found;
}

export type ComparisonPriority = "Budget" | "Commute" | "Transit" | "Lifestyle";

export function comparisonDetails(areas: Area[], priority: ComparisonPriority): string[][] {
  return areas.map((area) => {
    if (priority === "Budget") return [area.budget, ...area.housing.slice(0, 1)];
    if (priority === "Commute") return [area.commute];
    if (priority === "Transit") return area.transit;
    return [...area.amenities.slice(0, 3), ...area.fit.slice(0, 2)];
  });
}

export const DEFAULT_FILTERS: SearchFilters = {
  mode: "all", locality: "", type: "", beds: "any", maxBudget: "", sort: "recommended"
};
