export type Goal = "rent" | "buy" | "invest";

export interface Area {
  slug: string;
  name: string;
  zone: "Central" | "East" | "North" | "Northwest" | "South" | "West" | "Southeast";
  character: string;
  fit: string[];
  housing: string[];
  budget: string;
  commute: string;
  transit: string[];
  amenities: string[];
  pros: string[];
  tradeoffs: string[];
  color: string;
  sourceIds: string[];
}

export interface Listing {
  id: string;
  title: string;
  area: string;
  mode: "rent" | "buy";
  type: string;
  beds: number;
  price: number;
  unit: "month" | "total";
  size: number;
  tag: string;
  summary: string;
  image: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export type NavSection = "Discover" | "Neighbourhoods" | "Homes" | "Compare" | "Saved" | "AI guide";
