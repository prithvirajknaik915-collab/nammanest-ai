export interface ChatInput {
  message: string;
  history?: { role: "user" | "assistant"; content: string }[];
}

export function validateChatInput(input: unknown): ChatInput | null {
  if (!input || typeof input !== "object") return null;
  const body = input as Record<string, unknown>;
  if (typeof body.message !== "string" || body.message.trim().length === 0 || body.message.length > 2000) return null;
  const history = Array.isArray(body.history)
    ? body.history.slice(-8).filter((entry): entry is { role: "user" | "assistant"; content: string } =>
        Boolean(entry) && typeof entry === "object" &&
        ((entry as { role?: unknown }).role === "user" || (entry as { role?: unknown }).role === "assistant") &&
        typeof (entry as { content?: unknown }).content === "string"
      ).map(({ role, content }) => ({ role, content: content.slice(0, 2000) }))
    : [];
  return { message: body.message.trim(), history };
}
