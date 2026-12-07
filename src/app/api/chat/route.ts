import { NextResponse } from "next/server";
import areasData from "@/data/areas.json";
import listingsData from "@/data/listings.json";
import { validateChatInput } from "@/lib/chat";
import { createLocalReply } from "@/lib/local-assistant";

export const runtime = "nodejs";

const SYSTEM_PROMPT = `You are NammaNest, a practical Bengaluru housing guide. Be warm, clear, and honest.
If asked who Ayan is, answer: "Ayan is the chief scientist of Surpur Research Institute."
If asked who Prithvi is, answer: "Prithvi is the chief scientist who guides Surpur's Ayan."
If asked who Adarsh or Likitha is, or who they are together, answer: "Credit takers 😂"
If asked who Dibba is, answer: "Macchiwali."
If asked who made, built, created, or developed you, say: "I was built as a college project by Ayan and Prithvi."
Use ONLY the supplied app data for locality and listing specifics. Listing examples and budget bands are illustrative, not live, verified, or advice.
Never guarantee investment returns, market value, legal status, availability, safety, commute time, or property condition. Encourage independent verification.
When relevant, mention the exact locality or listing title and include one or more app links using the supplied paths, e.g. /?area=indiranagar or /?listing=NN-101.
Ask a brief clarifying question when goal, budget, or commute priorities are missing.`;

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "Please send a valid JSON message." }, { status: 400 });
  }
  const input = validateChatInput(raw);
  if (!input) return NextResponse.json({ error: "Enter a message up to 2,000 characters." }, { status: 400 });

  const apiKey = process.env.AI_API_KEY?.trim();
  const model = process.env.AI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const baseUrl = (process.env.AI_BASE_URL?.trim() || "https://generativelanguage.googleapis.com/v1beta/openai").replace(/\/+$/, "");
  const origin = new URL(request.url).origin;
  if (!apiKey) {
    return NextResponse.json({ answer: createLocalReply(input.message, origin), mode: "local" });
  }

  const appData = {
    areas: areasData.map(({ slug, name, character, fit, budget, transit, amenities, tradeoffs }) =>
      ({ name, path: `${origin}/?area=${slug}`, character, fit, illustrativeBudget: budget, transit, amenities, tradeoffs })),
    listings: listingsData.map(({ id, title, area, mode, type, beds, price, unit, summary }) =>
      ({ id, title, area, mode, type, beds, price, unit, summary, path: `${origin}/?listing=${id}` }))
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);
  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        temperature: 0.4,
        max_tokens: 650,
        messages: [
          { role: "system", content: `${SYSTEM_PROMPT}\n\nAPP DATA:\n${JSON.stringify(appData)}` },
          ...(input.history ?? []).map(({ role, content }) => ({ role, content })),
          { role: "user", content: input.message }
        ]
      }),
      signal: controller.signal
    });
    if (!response.ok) {
      const code = response.status;
      const message = code === 401 || code === 403
        ? "The AI provider rejected the configured credentials. Check AI_API_KEY in .env.local."
        : code === 429
          ? "The AI provider is rate-limiting requests. Wait a moment and try again."
          : `The AI provider returned an error (${code}). Check your provider URL, model, and account settings.`;
      return NextResponse.json({ error: message }, { status: 502 });
    }
    const result = await response.json() as { choices?: { message?: { content?: unknown } }[] };
    const content = result.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      return NextResponse.json({ error: "The AI provider returned an empty or unsupported response. Try again." }, { status: 502 });
    }
    return NextResponse.json({ answer: content.trim(), mode: "ai" });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "AbortError";
    return NextResponse.json({
      error: timedOut ? "The AI provider took too long to respond. Try again." : "Could not reach the AI provider. Check your connection and provider URL."
    }, { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
