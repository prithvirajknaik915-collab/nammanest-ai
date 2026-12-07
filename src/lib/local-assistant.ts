import areasData from "@/data/areas.json";
import listingsData from "@/data/listings.json";

const aliases: Record<string, string[]> = {
  "hsr-layout": ["HSR"],
  "btm-layout": ["BTM"],
  "jp-nagar": ["JP Nagar", "J P Nagar"],
  "electronic-city": ["E-city", "Ecity"],
  "sarjapur-road": ["Sarjapur"]
};

const stopWords = new Set([
  "a", "about", "and", "are", "area", "areas", "around", "best", "bengaluru",
  "between", "can", "could", "for", "from", "good", "help", "i", "in", "is",
  "it", "me", "my", "of", "on", "or", "place", "places", "please", "recommend",
  "should", "suggest", "the", "to", "where", "which", "with"
]);

function normalize(value: string) {
  return value.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}

function matchingAreas(message: string) {
  const query = ` ${normalize(message)} `;
  return areasData.filter((area) => {
    const names = [area.name, area.slug.replace(/-/g, " "), ...(aliases[area.slug] ?? [])];
    return names.some((name) => query.includes(` ${normalize(name)} `));
  });
}

function parseBudget(message: string): number | undefined {
  const patterns = [
    /(?:₹|rs\.?|rupees?)\s*(\d[\d,]*(?:\.\d+)?)\s*(k|l|lakh|lakhs|lac|lacs|cr|crore|crores)?/i,
    /(?:under|below|less than|within|budget(?:\s+(?:of|is))?|up to|upto|max(?:imum)?|around)\s+(\d[\d,]*(?:\.\d+)?)\s*(k|l|lakh|lakhs|lac|lacs|cr|crore|crores)?/i,
    /\b(\d+(?:\.\d+)?)\s*(k|lakh|lakhs|lac|lacs|cr|crore|crores)\b/i,
    /\b(\d[\d,]{3,})\b/
  ];
  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (!match) continue;
    const amount = Number(match[1].replace(/,/g, ""));
    const suffix = (match[2] ?? "").toLowerCase();
    const multiplier = suffix === "k" ? 1_000
      : ["l", "lakh", "lakhs", "lac", "lacs"].includes(suffix) ? 100_000
        : ["cr", "crore", "crores"].includes(suffix) ? 10_000_000 : 1;
    const budget = amount * multiplier;
    if (budget >= 1_000) return budget;
  }
  return undefined;
}

function requestedGoal(message: string): "rent" | "buy" | undefined {
  if (/\b(rent|rental|renting|lease|tenant)\b/i.test(message)) return "rent";
  if (/\b(buy|buying|purchase|purchasing|own|ownership|sale)\b/i.test(message)) return "buy";
  return undefined;
}

function requestedBedrooms(message: string): number | undefined {
  const match = message.match(/\b([1-6])[\s-]*(?:bhk|bed(?:room)?s?)\b/i);
  return match ? Number(match[1]) : undefined;
}

function areaLink(area: (typeof areasData)[number], origin: string) {
  return `[Explore ${area.name}](${origin}/?area=${area.slug})`;
}

function areaSummary(area: (typeof areasData)[number], origin: string) {
  return `${area.name} (${area.zone} Bengaluru): ${area.character}\nTypical fit: ${area.fit.join(", ")}. Indicative budget: ${area.budget}. ${area.commute}\nTransit: ${area.transit.slice(0, 2).join("; ")}.\nWorth considering: ${area.tradeoffs[0] ?? "Confirm local details independently."}\n${areaLink(area, origin)}`;
}

function formatPrice(price: number, unit: string) {
  const value = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(price);
  return unit === "month" ? `${value}/month` : value;
}

function listingLink(listing: (typeof listingsData)[number], origin: string) {
  return `[View sample home](${origin}/?listing=${listing.id})`;
}

function listingSummary(listing: (typeof listingsData)[number], origin: string) {
  return `- ${listing.title} — ${listing.area}, ${listing.beds} bed, ${formatPrice(listing.price, listing.unit)}. ${listingLink(listing, origin)}`;
}

function recommendAreas(message: string) {
  const query = normalize(message);
  const terms = query.split(" ").filter((term) => term.length > 2 && !stopWords.has(term));
  const isFamily = /\b(family|families|kids|children)\b/.test(query);
  const isStudent = /\b(student|students|college|university|newcomer|new)\b/.test(query);
  const isProfessional = /\b(professional|professionals|tech|office|work|it park)\b/.test(query);
  const direction = ["north", "south", "east", "west", "central"].find((item) => query.includes(item));
  const ranked = areasData.map((area, index) => {
    const searchable = normalize([
      area.name, area.zone, area.character, ...area.fit, ...area.housing,
      area.commute, ...area.transit, ...area.amenities, ...area.pros, ...area.tradeoffs
    ].join(" "));
    let score = terms.reduce((sum, term) => sum + (searchable.includes(term) ? 1 : 0), 0);
    if (direction && area.zone.toLowerCase() === direction) score += 4;
    if (direction === "south" && area.zone === "Southeast") score += 2;
    if (isFamily && area.fit.some((fit) => /famil/i.test(fit))) score += 3;
    if (isStudent && area.fit.some((fit) => /student|renter/i.test(fit))) score += 3;
    if (isProfessional && area.fit.some((fit) => /professional/i.test(fit))) score += 2;
    return { area, score, index };
  });
  const relevant = ranked.filter(({ score }) => score > 0);
  return (relevant.length ? relevant : ranked).sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, 3).map(({ area }) => area);
}

export function createLocalReply(message: string, origin: string) {
  if (/\bwho(?:\s+is|'s)\s+ayan\b/i.test(message)) {
    return "Ayan is the chief scientist of Surpur Research Institute.";
  }

  if (/\bwho(?:\s+is|'s)\s+prithvi\b/i.test(message)) {
    return "Prithvi is the chief scientist who guides Surpur's Ayan.";
  }

  if (/\bwho\s+(?:is|'s)\s+(?:adarsh(?:\s+and\s+likitha)?|likitha(?:\s+and\s+adarsh)?)\b|\bwho\s+are\s+(?:adarsh\s+and\s+likitha|likitha\s+and\s+adarsh)\b/i.test(message)) {
    return "Credit takers 😂";
  }

  if (/\bwho(?:\s+is|'s)\s+dibba\b/i.test(message)) {
    return "Macchiwali.";
  }

  if (/\bwho\s+(?:made|built|created|developed)\s+you\b|\bwho\s+(?:are|is)\s+(?:your|the)\s+(?:creators?|makers?|developers?|builders?)\b/i.test(message)) {
    return "I was built as a college project by Ayan and Prithvi.";
  }

  const areas = matchingAreas(message);
  const goal = requestedGoal(message);
  const bedrooms = requestedBedrooms(message);
  const budget = parseBudget(message);
  const asksForListings = Boolean(goal || bedrooms || budget || /\b(listing|listings|homes|properties)\b/i.test(message));
  const investmentQuestion = /\b(invest|investment|investing|returns|roi)\b/i.test(message);

  if (areas.length > 1) {
    return `Here’s a quick comparison from the Bengaluru guide:\n\n${areas.slice(0, 3).map((area) => areaSummary(area, origin)).join("\n\n")}\n\nBudget bands are indicative, and commute conditions vary.`;
  }

  if (areas.length === 1 && !asksForListings && !investmentQuestion) {
    return areaSummary(areas[0], origin);
  }

  if (asksForListings) {
    const selectedArea = areas[0];
    const matches = listingsData.filter((listing) =>
      (!goal || listing.mode === goal) &&
      (!selectedArea || listing.area === selectedArea.name) &&
      (bedrooms === undefined || listing.beds >= bedrooms) &&
      (budget === undefined || listing.price <= budget)
    ).slice(0, 3);

    if (matches.length) {
      const filters = [
        goal === "rent" ? "rental" : goal === "buy" ? "purchase" : "",
        bedrooms === undefined ? "" : `${bedrooms}+ bedroom`,
        selectedArea?.name ?? "",
        budget === undefined ? "" : `within ${formatPrice(budget, goal === "rent" ? "month" : "total")}`
      ].filter(Boolean).join(" ");
      return `Here are illustrative ${filters || "home"} examples from the guide:\n${matches.map((listing) => listingSummary(listing, origin)).join("\n")}\n\nThese are fictional examples, not live listings or market quotes. ${selectedArea ? areaLink(selectedArea, origin) : "Tell me your preferred area or commute to narrow the search."}`;
    }

    const alternatives = listingsData
      .filter((listing) => !goal || listing.mode === goal)
      .sort((a, b) => budget === undefined ? 0 : Math.abs(a.price - budget) - Math.abs(b.price - budget))
      .slice(0, 2);
    const constraint = [
      selectedArea?.name,
      goal === "rent" ? "rentals" : goal === "buy" ? "purchase homes" : "",
      bedrooms === undefined ? "" : `${bedrooms}+ bedrooms`,
      budget === undefined ? "" : `within ${formatPrice(budget, goal === "rent" ? "month" : "total")}`
    ].filter(Boolean).join(" ");
    return `I don’t have a sample listing that matches every part of ${constraint || "that search"} yet. The homes in this demo are illustrative only. ${alternatives.length ? `Closest examples:\n${alternatives.map((listing) => listingSummary(listing, origin)).join("\n")}\n` : ""}Try widening the budget or changing the bedroom count.`;
  }

  if (investmentQuestion) {
    const suggestions = areas.length ? areas : recommendAreas(message);
    return `I can help compare neighbourhood context, but I can’t predict returns or recommend an investment. Start by reviewing these area guides and independently checking current prices, approvals, and risks:\n\n${suggestions.map((area) => areaSummary(area, origin)).join("\n\n")}`;
  }

  if (areas.length === 1) return areaSummary(areas[0], origin);

  const suggestions = recommendAreas(message);
  if (suggestions.length) {
    return `A useful first shortlist based on the guide:\n\n${suggestions.map((area) => areaSummary(area, origin)).join("\n\n")}\n\nShare your rent/buy goal, budget, and commute destination and I can narrow it further.`;
  }

  return `I can help with Bengaluru neighbourhoods, transit context, and illustrative sample homes. Tell me whether you’re renting or buying, your budget and bedroom count, or the area you’d like to explore.`;
}
