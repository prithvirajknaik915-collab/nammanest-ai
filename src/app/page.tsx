"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, Check, ChevronDown, ChevronLeft, ChevronRight,
  Compass, Heart, Home, MapPin, Menu, MessageCircle, Minus, Plus, Search, Send, SlidersHorizontal, Sparkles,
  TrainFront, X
} from "lucide-react";
import areasData from "@/data/areas.json";
import listingsData from "@/data/listings.json";
import sourcesData from "@/data/sources.json";
import { DEFAULT_FILTERS, filterListings, comparisonDetails, type ComparisonPriority } from "@/lib/discovery";
import { EMPTY_SAVED, parseSavedItems, persistSavedItems, SAVED_STORAGE_KEY, toggleSaved, type SavedItems } from "@/lib/saved";
import type { Area, ChatMessage, Listing, NavSection } from "@/types";

const areas = areasData as Area[];
const listings = listingsData as Listing[];
type Source = { id: string; name: string; url: string; reviewed: string; note: string };
const sources = sourcesData as Source[];
const navItems: NavSection[] = ["Discover", "Neighbourhoods", "Homes", "Compare", "Saved", "AI guide"];
const money = (value: number, mode: string) => {
  if (mode === "rent") return `₹${value.toLocaleString("en-IN")}/mo`;
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(value % 10000000 === 0 ? 0 : 1)} Cr`;
  return `₹${(value / 100000).toFixed(0)} L`;
};
const photo = (id: string, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;

export default function HomePage() {
  const [section, setSection] = useState<NavSection>("Discover");
  const [goal, setGoal] = useState<"rent" | "buy" | "invest">("rent");
  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS, mode: "rent" as "rent" | "buy" | "all" });
  const [query, setQuery] = useState("");
  const [areaDetail, setAreaDetail] = useState<Area | null>(null);
  const [listingDetail, setListingDetail] = useState<Listing | null>(null);
  const [compareSlugs, setCompareSlugs] = useState<string[]>(["indiranagar", "whitefield"]);
  const [comparePriority, setComparePriority] = useState<ComparisonPriority>("Budget");
  const [saved, setSaved] = useState<SavedItems>(EMPTY_SAVED);
  const [savedReady, setSavedReady] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    setSaved(parseSavedItems(window.localStorage.getItem(SAVED_STORAGE_KEY)));
    setSavedReady(true);
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("area");
    const id = params.get("listing");
    if (slug) setAreaDetail(areas.find((area) => area.slug === slug) ?? null);
    if (id) setListingDetail(listings.find((listing) => listing.id === id) ?? null);
  }, []);

  useEffect(() => {
    if (savedReady) persistSavedItems(window.localStorage, saved);
  }, [saved, savedReady]);

  const visibleListings = useMemo(() => {
    const filtered = filterListings(listings, filters);
    const normalized = query.trim().toLowerCase();
    return normalized ? filtered.filter((home) => `${home.title} ${home.area} ${home.type} ${home.summary}`.toLowerCase().includes(normalized)) : filtered;
  }, [filters, query]);
  const featuredAreas = areas.slice(0, 6);

  function navigate(item: NavSection) {
    setSection(item);
    setMobileMenu(false);
    if (item === "Homes") setFilters((value) => ({ ...value, mode: goal === "invest" ? "buy" : goal }));
    if (item === "AI guide") setTimeout(() => document.getElementById("chat-input")?.focus(), 80);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function toggleSave(kind: keyof SavedItems, id: string) {
    setSaved((current) => toggleSaved(current, kind, id));
  }
  function openSearch() {
    setSection("Homes");
    setFilters((value) => ({ ...value, mode: goal === "invest" ? "buy" : goal }));
    setTimeout(() => document.getElementById("home-search")?.focus(), 50);
  }
  function toggleCompare(slug: string) {
    setCompareSlugs((current) => current.includes(slug)
      ? current.filter((entry) => entry !== slug)
      : current.length < 3 ? [...current, slug] : [...current.slice(1), slug]);
  }

  return (
    <main>
      <header className="topbar">
        <button className="brand" onClick={() => navigate("Discover")} aria-label="NammaNest home">
          <span className="brand-mark"><Home size={17} strokeWidth={2.2} /></span>
          <span>Namma<span className="brand-light">Nest</span><sup> AI</sup></span>
        </button>
        <nav className={`main-nav ${mobileMenu ? "nav-open" : ""}`} aria-label="Main navigation">
          {navItems.map((item) => <button key={item} className={section === item ? "nav-link active" : "nav-link"} onClick={() => navigate(item)}>{item}</button>)}
        </nav>
        <div className="header-actions">
          <button className="header-ask" onClick={() => navigate("AI guide")}><Sparkles size={15} /> Ask NammaNest</button>
          <button className="icon-button mobile-toggle" aria-label="Toggle navigation" onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </header>

      {section === "Discover" && <Discover
        goal={goal} setGoal={setGoal} openSearch={openSearch} query={query} setQuery={setQuery} openArea={setAreaDetail}
        openListing={setListingDetail} saved={saved} toggleSave={toggleSave}
        areas={featuredAreas} listings={listings.filter((listing) => goal === "rent" ? listing.mode === "rent" : listing.mode === "buy").slice(0, 4)} navigate={navigate}
      />}
      {section === "Neighbourhoods" && <NeighbourhoodDirectory openArea={setAreaDetail} saved={saved} toggleSave={toggleSave} />}
      {section === "Homes" && <HomesView
        filters={filters} setFilters={setFilters} listings={visibleListings} query={query} setQuery={setQuery}
        openListing={setListingDetail} saved={saved} toggleSave={toggleSave}
      />}
      {section === "Compare" && <CompareView
        selected={compareSlugs} toggle={toggleCompare} priority={comparePriority} setPriority={setComparePriority}
        openArea={setAreaDetail}
      />}
      {section === "Saved" && <SavedView
        saved={saved} toggleSave={toggleSave} openListing={setListingDetail} openArea={setAreaDetail}
        goHomes={() => navigate("Homes")}
      />}
      {section === "AI guide" && <ChatView />}

      <footer className="footer">
        <div className="footer-brand"><span className="brand-mark small"><Home size={14} /></span> NammaNest <span>— made for Bengaluru</span></div>
        <div className="footer-note">Illustrative sample listings · Not live availability, valuation, or financial advice.</div>
        <button className="footer-source" onClick={() => document.getElementById("sources")?.scrollIntoView({ behavior: "smooth" })}>Sources & data notes <ArrowUpRight size={13} /></button>
      </footer>

      {areaDetail && <AreaModal area={areaDetail} saved={saved.areas.includes(areaDetail.slug)} onSave={() => toggleSave("areas", areaDetail.slug)} onClose={() => setAreaDetail(null)} />}
      {listingDetail && <ListingModal listing={listingDetail} saved={saved.listings.includes(listingDetail.id)} onSave={() => toggleSave("listings", listingDetail.id)} onClose={() => setListingDetail(null)} />}
      <SourcesSection />
    </main>
  );
}

function Discover({ goal, setGoal, openSearch, query, setQuery, openArea, openListing, saved, toggleSave, areas, listings, navigate }: {
  goal: "rent" | "buy" | "invest"; setGoal: (goal: "rent" | "buy" | "invest") => void; openSearch: () => void;
  query: string; setQuery: (value: string) => void;
  openArea: (area: Area) => void; openListing: (listing: Listing) => void; saved: SavedItems;
  toggleSave: (kind: keyof SavedItems, id: string) => void; areas: Area[]; listings: Listing[]; navigate: (section: NavSection) => void;
}) {
  return <div className="page-wrap">
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-dot" /> YOUR NEXT CHAPTER, IN BENGALURU</div>
        <h1>Find your place<br />in <span>our kind of city.</span></h1>
        <p className="hero-description">A thoughtful guide to Bengaluru neighbourhoods, homes and the little details that make a place feel like yours.</p>
        <div className="goal-picker" role="group" aria-label="What are you looking for?">
          <span className="goal-label">I&apos;m looking to</span>
          {(["rent", "buy", "invest"] as const).map((value) => <button key={value} onClick={() => setGoal(value)} className={`goal-option ${goal === value ? "selected" : ""}`}>{value === "rent" ? "Rent a home" : value === "buy" ? "Buy a home" : "Explore investment"}</button>)}
        </div>
        <div className="search-bar">
          <Search size={19} />
          <input aria-label="Search neighbourhoods and homes" placeholder="Try Indiranagar, Whitefield, 2 bedrooms..." value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(e) => { if (e.key === "Enter") openSearch(); }} />
          <button onClick={openSearch}>Explore homes <ArrowRight size={16} /></button>
        </div>
        <div className="hero-trust"><span><Check size={14} /> 31 neighbourhood guides</span><span><Check size={14} /> Local-first recommendations</span></div>
      </div>
      <div className="hero-photo">
        <div className="hero-photo-image" />
        <div className="photo-caption"><span className="caption-pin"><MapPin size={14} /></span><span><strong>Bengaluru, Karnataka</strong><small>Every neighbourhood has a story.</small></span></div>
        <div className="photo-side-label">A CITY OF MANY WORLDS · 12.97° N 77.59° E</div>
      </div>
      <div className="hero-index">01 <span>/</span> 04</div>
    </section>

    <section className="quick-stats" aria-label="Guide highlights">
      <div><span className="stat-number">31</span><span className="stat-label">neighbourhoods<br />to get to know</span></div>
      <div><span className="stat-number">14</span><span className="stat-label">curated demo<br />homes to explore</span></div>
      <div><span className="stat-number">3</span><span className="stat-label">ways to find<br />your next move</span></div>
      <button onClick={() => navigate("AI guide")} className="stat-prompt"><span className="prompt-icon"><Sparkles size={17} /></span><span><strong>Not sure where to start?</strong><small>Tell our AI guide what matters to you.</small></span><ArrowUpRight size={17} /></button>
    </section>

    <section className="section-block">
      <div className="section-heading">
        <div><div className="eyebrow">GET TO KNOW THE CITY</div><h2>Neighbourhoods with <em>character.</em></h2></div>
        <button className="text-link" onClick={() => navigate("Neighbourhoods")}>All 31 neighbourhoods <ArrowRight size={15} /></button>
      </div>
      <div className="area-grid">
        {areas.map((area, index) => <AreaCard key={area.slug} area={area} index={index} onClick={() => openArea(area)} saved={saved.areas.includes(area.slug)} onSave={() => toggleSave("areas", area.slug)} />)}
      </div>
    </section>

    <section className="section-block homes-section">
      <div className="section-heading">
        <div><div className="eyebrow">A FEW PLACES TO BEGIN</div><h2>Homes for the <em>next step.</em></h2></div>
        <button className="text-link" onClick={() => navigate("Homes")}>Browse sample homes <ArrowRight size={15} /></button>
      </div>
      <div className="listing-grid">
        {listings.map((listing) => <ListingCard key={listing.id} listing={listing} onClick={() => openListing(listing)} saved={saved.listings.includes(listing.id)} onSave={() => toggleSave("listings", listing.id)} />)}
      </div>
      <div className="demo-banner"><span className="demo-mark"><i /></span><span><strong>A note on these homes</strong> These listings and prices are made-up examples for exploring the experience—not active properties or market quotes.</span></div>
    </section>

    <section className="compare-promo">
      <div className="compare-promo-icon"><Compass size={23} /></div><div><div className="eyebrow">MAKE THE SHORTLIST</div><h3>Two good areas. One informed choice.</h3><p>Compare the details that matter to your day-to-day.</p></div><button onClick={() => navigate("Compare")}>Compare neighbourhoods <ArrowRight size={16} /></button>
    </section>
  </div>;
}

function AreaCard({ area, index, onClick, saved, onSave }: { area: Area; index: number; onClick: () => void; saved: boolean; onSave: () => void }) {
  const images = ["photo-1519501025264-65ba15a82390", "photo-1449824913935-59a10b8d2000", "photo-1500530855697-b586d89ba3ee", "photo-1470770841072-f978cf4d019e", "photo-1511818966892-d7d671e672a2", "photo-1518005020951-eccb494ad742"];
  return <article className="area-card">
    <button className="area-image-button" onClick={onClick} aria-label={`Explore ${area.name}`}>
      <img src={photo(images[index % images.length], 700)} alt="" className="area-image" loading="lazy" />
      <span className="area-zone">{area.zone} BENGALURU</span>
    </button>
    <button className="save-floating" aria-label={saved ? `Remove ${area.name} from saved` : `Save ${area.name}`} onClick={onSave}>{saved ? <Heart size={16} fill="currentColor" /> : <Heart size={16} />}</button>
    <button className="area-card-body" onClick={onClick}><span className="area-card-title"><strong>{area.name}</strong><ArrowUpRight size={15} /></span><span className="area-card-character">{area.character}</span><span className="area-card-footer"><span>{area.fit.slice(0, 2).join(" · ")}</span><span>{area.transit[0]?.split(" — ")[0] || "Local connections"}</span></span></button>
  </article>;
}

function ListingCard({ listing, onClick, saved, onSave }: { listing: Listing; onClick: () => void; saved: boolean; onSave: () => void }) {
  return <article className="listing-card">
    <button className="listing-image-wrap" onClick={onClick} aria-label={`View ${listing.title}`}>
      <img className="listing-image" src={photo(listing.image, 780)} alt="" loading="lazy" />
      <span className="listing-label">ILLUSTRATIVE</span><span className="listing-tag">{listing.tag}</span>
    </button>
    <button className="save-floating listing-save" aria-label={saved ? "Remove saved home" : "Save home"} onClick={onSave}>{saved ? <Heart size={16} fill="currentColor" /> : <Heart size={16} />}</button>
    <button className="listing-info" onClick={onClick}>
      <span className="listing-price">{money(listing.price, listing.mode)} <small>{listing.mode === "rent" ? "RENT" : "BUY"}</small></span>
      <strong className="listing-title">{listing.title}</strong><span className="listing-loc"><MapPin size={13} /> {listing.area} <i /> {listing.beds} bed · {listing.size.toLocaleString()} sq ft</span>
    </button>
  </article>;
}

function NeighbourhoodDirectory({ openArea, saved, toggleSave }: { openArea: (area: Area) => void; saved: SavedItems; toggleSave: (kind: keyof SavedItems, id: string) => void }) {
  const [search, setSearch] = useState("");
  const [zone, setZone] = useState("All areas");
  const zones = ["All areas", ...Array.from(new Set(areas.map((area) => area.zone)))];
  const filtered = areas.filter((area) => (zone === "All areas" || area.zone === zone) &&
    `${area.name} ${area.character} ${area.fit.join(" ")}`.toLowerCase().includes(search.toLowerCase()));
  return <div className="page-wrap inner-page">
    <PageIntro eyebrow="THE BENGALURU FIELD GUIDE" title={<>Find your <em>kind of place.</em></>} description="Thirty neighbourhoods, each with its own rhythm. Start with the one that sounds most like you." />
    <div className="directory-controls"><label className="input-with-icon"><Search size={17} /><input placeholder="Search neighbourhoods..." value={search} onChange={(event) => setSearch(event.target.value)} /></label><label className="select-shell"><SlidersHorizontal size={15} /><select aria-label="Filter by zone" value={zone} onChange={(event) => setZone(event.target.value)}>{zones.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={15} /></label><span className="result-count">{filtered.length} neighbourhoods</span></div>
    <div className="directory-grid">{filtered.map((area, index) => <AreaCard key={area.slug} area={area} index={index} onClick={() => openArea(area)} saved={saved.areas.includes(area.slug)} onSave={() => toggleSave("areas", area.slug)} />)}</div>
    {!filtered.length && <EmptyState title="No neighbourhoods found" body="Try another search or choose a different part of town." />}
    <DataNotice />
  </div>;
}

function HomesView({ filters, setFilters, listings, query, setQuery, openListing, saved, toggleSave }: {
  filters: typeof DEFAULT_FILTERS; setFilters: React.Dispatch<React.SetStateAction<typeof DEFAULT_FILTERS>>;
  listings: Listing[]; query: string; setQuery: (value: string) => void; openListing: (listing: Listing) => void;
  saved: SavedItems; toggleSave: (kind: keyof SavedItems, id: string) => void;
}) {
  const localities = Array.from(new Set(listingsData.map((item) => item.area)));
  const set = (key: keyof typeof DEFAULT_FILTERS, value: string | number) => setFilters((current) => ({ ...current, [key]: value } as typeof DEFAULT_FILTERS));
  return <div className="page-wrap inner-page">
    <PageIntro eyebrow="CURATED DEMO COLLECTION" title={<>A better way to <em>look around.</em></>} description="Try the filters, browse a few examples and get a feel for what different parts of Bengaluru offer." />
    <div className="search-controls">
      <label className="input-with-icon search-wide"><Search size={17} /><input id="home-search" placeholder="Search homes, areas, or home types..." value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <label className="filter-field"><span>Looking to</span><select value={filters.mode} onChange={(event) => setFilters((current) => ({ ...current, mode: event.target.value as typeof current.mode, maxBudget: "" }))}><option value="all">Rent or buy</option><option value="rent">Rent</option><option value="buy">Buy</option></select></label>
      <label className="filter-field"><span>Neighbourhood</span><select value={filters.locality} onChange={(event) => set("locality", event.target.value)}><option value="">All neighbourhoods</option>{localities.map((area) => <option key={area}>{area}</option>)}</select></label>
      <label className="filter-field"><span>Home type</span><select value={filters.type} onChange={(event) => set("type", event.target.value)}><option value="">Any type</option>{["Apartment", "Independent home", "Villa"].map((item) => <option key={item}>{item}</option>)}</select></label>
      <label className="filter-field"><span>Bedrooms</span><select value={filters.beds} onChange={(event) => set("beds", event.target.value === "any" ? "any" : Number(event.target.value))}><option value="any">Any beds</option>{[1, 2, 3, 4].map((item) => <option key={item} value={item}>{item}+ beds</option>)}</select></label>
      <label className="filter-field"><span>Maximum budget</span><select value={filters.maxBudget} onChange={(event) => set("maxBudget", event.target.value === "" ? "" : Number(event.target.value))}><option value="">No limit</option>{filters.mode === "rent" ? <>{[25000, 40000, 60000, 100000].map((item) => <option key={item} value={item}>₹{(item / 1000).toFixed(0)}k / month</option>)}</> : <>{[10000000, 15000000, 25000000, 50000000].map((item) => <option key={item} value={item}>Up to ₹{(item / 10000000).toFixed(0)} Cr</option>)}</>}</select></label>
      <label className="filter-field sort-field"><span>Sort by</span><select value={filters.sort} onChange={(event) => set("sort", event.target.value)}><option value="recommended">Recommended</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
    </div>
    <div className="results-topline"><span><strong>{listings.length}</strong> illustrative homes</span><span className="results-disclaimer"><i /> These are examples—not available listings.</span></div>
    <div className="listing-grid directory-listings">{listings.map((listing) => <ListingCard key={listing.id} listing={listing} onClick={() => openListing(listing)} saved={saved.listings.includes(listing.id)} onSave={() => toggleSave("listings", listing.id)} />)}</div>
    {!listings.length && <EmptyState title="Nothing in this shortlist just yet" body="Try widening your budget or changing a filter to see more examples." />}
    <DataNotice />
  </div>;
}

function CompareView({ selected, toggle, priority, setPriority, openArea }: {
  selected: string[]; toggle: (slug: string) => void; priority: ComparisonPriority;
  setPriority: (priority: ComparisonPriority) => void; openArea: (area: Area) => void;
}) {
  const compared = areas.filter((area) => selected.includes(area.slug));
  const details = comparisonDetails(compared, priority);
  const priorities: ComparisonPriority[] = ["Budget", "Commute", "Transit", "Lifestyle"];
  return <div className="page-wrap inner-page">
    <PageIntro eyebrow="A LITTLE CLARITY, SIDE BY SIDE" title={<>Compare what <em>matters.</em></>} description="Pick up to three areas. We’ll lay out the practical differences—without pretending there’s one perfect answer." />
    <div className="priority-row"><span>Compare by</span>{priorities.map((item) => <button key={item} className={priority === item ? "priority-chip active" : "priority-chip"} onClick={() => setPriority(item)}>{item}</button>)}</div>
    <div className="compare-table-wrap"><table className="compare-table"><thead><tr><th>THE DETAILS</th>{compared.map((area) => <th key={area.slug}><button onClick={() => openArea(area)}>{area.name}<ArrowUpRight size={14} /></button><small>{area.zone} Bengaluru</small></th>)}{compared.length < 3 && <th className="add-area-head"><span>ADD AN AREA</span><select aria-label="Add neighbourhood to compare" value="" onChange={(event) => event.target.value && toggle(event.target.value)}><option value="">Choose area…</option>{areas.filter((area) => !selected.includes(area.slug)).map((area) => <option key={area.slug} value={area.slug}>{area.name}</option>)}</select></th>}</tr></thead><tbody>
      <tr><th>Typical budget</th>{compared.map((area) => <td key={area.slug}><strong>{area.budget}</strong><small>Broad guide only · illustrative</small></td>)}{compared.length < 3 && <td className="empty-column">Add a neighbourhood to compare</td>}</tr>
      <tr><th>Getting around</th>{compared.map((area) => <td key={area.slug}>{area.transit.map((item) => <span className="compare-transit" key={item}><TrainFront size={14} />{item}</span>)}</td>)}{compared.length < 3 && <td />}</tr>
      <tr><th>Day-to-day feel</th>{compared.map((area) => <td key={area.slug}>{area.amenities.slice(0, 4).map((item) => <span className="tiny-pill" key={item}>{item}</span>)}</td>)}{compared.length < 3 && <td />}</tr>
      <tr><th>Worth knowing</th>{compared.map((area) => <td key={area.slug}><ul className="compare-points">{(priority === "Lifestyle" ? area.pros : priority === "Commute" ? [area.commute, ...area.tradeoffs.slice(0, 1)] : priority === "Transit" ? [...area.transit, ...area.tradeoffs.slice(0, 1)] : area.tradeoffs).slice(0, 2).map((item) => <li key={item}>{item}</li>)}</ul></td>)}{compared.length < 3 && <td />}</tr>
      <tr><th>Good for</th>{compared.map((area) => <td key={area.slug}>{area.fit.map((item) => <span className="tiny-pill" key={item}>{item}</span>)}</td>)}{compared.length < 3 && <td />}</tr>
      </tbody></table></div>
    <p className="comparison-footnote"><i /> Budget bands are broad, illustrative orientation—not verified rents, property values or current market quotes.</p>
    <div className="compare-more"><h3>Want a closer look?</h3><div>{areas.filter((area) => !selected.includes(area.slug)).slice(0, 8).map((area) => <button key={area.slug} className="compare-area-option" onClick={() => toggle(area.slug)}><Plus size={14} /> {area.name}</button>)}</div></div>
    {details.length === 0 && <EmptyState title="Choose an area to compare" body="Add two or three neighbourhoods to see them side by side." />}
  </div>;
}

function SavedView({ saved, toggleSave, openListing, openArea, goHomes }: {
  saved: SavedItems; toggleSave: (kind: keyof SavedItems, id: string) => void; openListing: (listing: Listing) => void;
  openArea: (area: Area) => void; goHomes: () => void;
}) {
  const savedHomes = listings.filter((listing) => saved.listings.includes(listing.id));
  const savedAreas = areas.filter((area) => saved.areas.includes(area.slug));
  return <div className="page-wrap inner-page">
    <PageIntro eyebrow="YOUR PERSONAL SHORTLIST" title={<>Keep the places <em>close.</em></>} description="Your saved homes and neighbourhoods stay on this device. No account needed." />
    {!savedHomes.length && !savedAreas.length ? <div className="empty-saved"><span className="empty-icon"><Bookmark size={22} /></span><h3>Your shortlist starts here.</h3><p>Save homes and neighbourhoods as you explore. We’ll keep them here on this device.</p><button className="button-primary" onClick={goHomes}>Explore sample homes <ArrowRight size={15} /></button></div> : <>
      {savedAreas.length > 0 && <section className="saved-block"><div className="saved-heading"><h2>Neighbourhoods <span>{savedAreas.length}</span></h2></div><div className="directory-grid">{savedAreas.map((area, index) => <AreaCard key={area.slug} area={area} index={index} onClick={() => openArea(area)} saved onSave={() => toggleSave("areas", area.slug)} />)}</div></section>}
      {savedHomes.length > 0 && <section className="saved-block"><div className="saved-heading"><h2>Homes <span>{savedHomes.length}</span></h2></div><div className="listing-grid">{savedHomes.map((listing) => <ListingCard key={listing.id} listing={listing} onClick={() => openListing(listing)} saved onSave={() => toggleSave("listings", listing.id)} />)}</div></section>}
    </>}
    <p className="local-storage-note"><Bookmark size={14} /> Shortlist is stored locally in this browser only.</p>
  </div>;
}

function ChatView() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"local" | "ai" | "error">("local");
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages, loading]);
  async function send(text = draft) {
    const message = text.trim();
    if (!message || loading) return;
    const history = messages.slice(-8);
    setMessages((items) => [...items, { role: "user", content: message }]);
    setDraft(""); setError(""); setLoading(true);
    try {
      const response = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message, history }) });
      const result = await response.json() as { answer?: string; error?: string; mode?: "local" | "ai" };
      if (!response.ok) {
        setMode("error");
        throw new Error(result.error || "The guide could not respond. Please try again.");
      }
      setMode(result.mode === "ai" ? "ai" : "local");
      setMessages((items) => [...items, { role: "assistant", content: result.answer || "I couldn't make a response just now. Try again." }]);
    } catch (reason) {
      setMode("error");
      setError(reason instanceof Error ? reason.message : "Something went wrong. Please try again.");
    } finally { setLoading(false); }
  }
  const suggestions = ["I’m new to Bengaluru and need a rental", "Compare Indiranagar and Whitefield", "Where could a family look in South Bengaluru?"];
  return <div className="page-wrap inner-page chat-page">
    <PageIntro eyebrow="A LOCAL GUIDE, HERE TO HELP" title={<>A good move starts <em>with a question.</em></>} description="Tell NammaNest what matters—your budget, commute, or the kind of neighbourhood you’re looking for." />
    <div className="chat-layout">
      <aside className="chat-aside"><div className="assistant-avatar"><Sparkles size={21} /></div><span className="assistant-online"><i /> YOUR BENGALURU GUIDE</span><h3>Thoughtful guidance.<br />No hard sell.</h3><p>Get a starting point grounded in our neighbourhood guide and illustrative sample homes.</p><div className="chat-aside-note"><Check size={15} /><span>Recommendations link back to guide pages.</span></div><div className="chat-aside-note"><Check size={15} /><span>Sample prices and listings are never live market data.</span></div><div className="chat-aside-note"><Check size={15} /><span>No investment, legal or valuation guarantees.</span></div></aside>
      <div className="chat-panel">
        <div className="chat-panel-heading"><span className="chat-mini-avatar"><Sparkles size={15} /></span><span><strong>NammaNest AI</strong><small>Bengaluru real estate guide</small></span><span className={`ai-status ${mode === "error" ? "status-off" : ""}`}><i /> {mode === "error" ? "Connection issue" : mode === "ai" ? "AI connected" : "Local guide ready"}</span></div>
        <div className="chat-stream" aria-live="polite">
          {!messages.length && <div className="chat-welcome"><div className="welcome-icon"><MessageCircle size={23} /></div><h3>Namaskara. What brings you here?</h3><p>Share a little about your move, and we’ll figure out a useful place to start.</p><div className="suggestion-list">{suggestions.map((item) => <button key={item} onClick={() => send(item)}>{item}<ArrowUpRight size={14} /></button>)}</div></div>}
          {messages.map((item, index) => <div key={`${item.role}-${index}`} className={`message-row ${item.role}`}><div className="message-avatar">{item.role === "assistant" ? <Sparkles size={14} /> : "Y"}</div><div className="message-bubble">{item.role === "assistant" ? renderMessage(item.content) : item.content}</div></div>)}
          {loading && <div className="message-row assistant"><div className="message-avatar"><Sparkles size={14} /></div><div className="message-bubble typing"><i /><i /><i /></div></div>}
          {error && <div className="chat-error" role="alert"><span><strong>Couldn’t reach the guide.</strong> {error}</span><button onClick={() => send(messages[messages.length - 1]?.content ?? "")}>Retry</button></div>}
          <div ref={endRef} />
        </div>
        <form className="chat-compose" onSubmit={(event) => { event.preventDefault(); send(); }}><input id="chat-input" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Ask about an area, budget or commute..." aria-label="Your message" disabled={loading} /><button type="submit" disabled={!draft.trim() || loading} aria-label="Send message"><Send size={17} /></button><span>Enter to send · AI guidance can make mistakes</span></form>
      </div>
    </div>
    <div className="chat-config-tip"><Sparkles size={17} /><span><strong>{mode === "ai" ? "AI provider connected." : "The local guide is ready."}</strong> {mode === "ai" ? "Replies use your configured provider and the curated Bengaluru guide." : <>Ask about areas, budgets, transit, or sample homes—answers work from curated data without a key. For open-ended AI replies, add a free-tier key from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Google AI Studio</a> to AI_API_KEY in .env.local. </>}Free-tier quotas and data-use terms depend on your provider. Google may use free-tier content to improve its products, so don’t share sensitive personal information.</span></div>
  </div>;
}

function renderMessage(content: string) {
  const parts = content.split(/(\[[^\]]+\]\(https?:\/\/[^)]+\))/g);
  return parts.map((part, index) => {
    const match = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    return match ? <a key={index} href={match[2]}>{match[1]} <ArrowUpRight size={12} /></a> : <span key={index}>{part}</span>;
  });
}

function AreaModal({ area, saved, onSave, onClose }: { area: Area; saved: boolean; onSave: () => void; onClose: () => void }) {
  useEffect(() => { const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [onClose]);
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title">
    <button className="modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button><div className="modal-hero" style={{ backgroundImage: `linear-gradient(0deg,rgba(15,35,29,.72),rgba(15,35,29,.03)),url(${photo("photo-1519501025264-65ba15a82390", 1200)})` }}><span>{area.zone} BENGALURU</span><h2 id="detail-title">{area.name}</h2><p>{area.character}</p></div>
    <div className="modal-content"><div className="modal-topline"><span className="data-badge"><i /> FIELD GUIDE</span><button className={`save-text ${saved ? "is-saved" : ""}`} onClick={onSave}>{saved ? <Check size={15} /> : <Bookmark size={15} />}{saved ? "Saved to shortlist" : "Save neighbourhood"}</button></div>
      <div className="detail-facts"><div><span>Budget orientation</span><strong>{area.budget}</strong><small>Illustrative, not a quote</small></div><div><span>Housing you’ll find</span><strong>{area.housing.join(" · ")}</strong></div><div><span>Often a fit for</span><strong>{area.fit.join(" · ")}</strong></div></div>
      <div className="detail-columns"><div><h3>Getting around</h3>{area.transit.map((item) => <p className="detail-transit" key={item}><TrainFront size={16} />{item}</p>)}<p className="fine-print">Transit references are starting points. Check current routes and service with the operator.</p></div><div><h3>Everyday essentials</h3><div className="detail-pills">{area.amenities.map((item) => <span key={item}>{item}</span>)}</div></div></div>
      <div className="detail-columns plus-minus"><div><h3>What people appreciate</h3>{area.pros.map((item) => <p key={item} className="bullet-line"><Check size={14} />{item}</p>)}</div><div><h3>Worth considering</h3>{area.tradeoffs.map((item) => <p key={item} className="bullet-line muted"><ArrowDown size={14} />{item}</p>)}</div></div>
      <SourceFootnote ids={area.sourceIds} />
    </div>
  </section></div>;
}

function ListingModal({ listing, saved, onSave, onClose }: { listing: Listing; saved: boolean; onSave: () => void; onClose: () => void }) {
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="detail-modal listing-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title">
    <button className="modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button><div className="modal-listing-image"><img src={photo(listing.image, 1200)} alt="" /><span>ILLUSTRATIVE SAMPLE · NOT A LIVE LISTING</span></div>
    <div className="modal-content"><div className="modal-topline"><span className="data-badge"><i /> {listing.mode === "rent" ? "RENTAL EXAMPLE" : "BUYING EXAMPLE"}</span><button className={`save-text ${saved ? "is-saved" : ""}`} onClick={onSave}>{saved ? <Check size={15} /> : <Bookmark size={15} />}{saved ? "Saved to shortlist" : "Save this home"}</button></div>
      <h2 id="detail-title" className="listing-detail-title">{listing.title}</h2><p className="listing-detail-loc"><MapPin size={15} /> {listing.area}, Bengaluru</p><div className="listing-detail-price">{money(listing.price, listing.mode)} <small>{listing.mode === "rent" ? "ILLUSTRATIVE MONTHLY RENT" : "ILLUSTRATIVE TOTAL PRICE"}</small></div>
      <div className="listing-specs"><span><strong>{listing.beds}</strong> bedrooms</span><span><strong>{listing.size.toLocaleString()}</strong> sq ft sample</span><span><strong>{listing.type}</strong> home type</span></div>
      <p className="listing-description">{listing.summary}</p><div className="listing-warning"><span>!</span><p><strong>Demo content, not a real listing.</strong> This made-up home, price and availability are only here to demonstrate the app. No owner, agent or property is being represented.</p></div>
    </div>
  </section></div>;
}

function SourceFootnote({ ids }: { ids: string[] }) {
  const matched = sources.filter((source) => ids.includes(source.id));
  return <div className="source-footnote"><span>GUIDE REFERENCES · CHECKED 07 DEC 2026</span>{matched.map((source) => <p key={source.id}>{source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.name} <ArrowUpRight size={11} /></a> : source.name} — {source.note}</p>)}</div>;
}
function SourcesSection() {
  return <section className="sources-section" id="sources"><div><div className="eyebrow">TRANSPARENCY, ALWAYS</div><h2>Good info has <em>a source.</em></h2></div><p>Neighbourhood descriptions are a broad orientation, not official boundaries. Budget bands and sample homes are illustrative. Always confirm details directly before making a decision.</p><div className="source-links">{sources.filter((source) => source.url).map((source) => <a key={source.id} href={source.url} target="_blank" rel="noreferrer">{source.name} <ArrowUpRight size={13} /><small>Checked 07 Dec 2026</small></a>)}</div><div className="sources-disclaimer">Public transit and city-reference links checked 7 December 2026 · Editorial area notes and budgets are indicative · Sample listings are fictional · Not legal, financial, or investment advice.</div></section>;
}
function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: React.ReactNode; description: string }) {
  return <div className="page-intro"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>;
}
function DataNotice() {
  return <div className="data-notice"><span>ⓘ</span><p><strong>About this city guide.</strong> Neighbourhood details are indicative and not official boundaries. Transit info references public operators and can change. Budget bands are illustrative only.</p><span className="data-date">CHECKED 07 DEC 2026</span></div>;
}
function EmptyState({ title, body }: { title: string; body: string }) {
  return <div className="empty-state"><span className="empty-icon"><Search size={20} /></span><h3>{title}</h3><p>{body}</p></div>;
}
