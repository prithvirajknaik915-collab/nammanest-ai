import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

const envBackup = { key: process.env.AI_API_KEY, model: process.env.AI_MODEL, url: process.env.AI_BASE_URL };
afterEach(() => {
  if (envBackup.key === undefined) delete process.env.AI_API_KEY; else process.env.AI_API_KEY = envBackup.key;
  if (envBackup.model === undefined) delete process.env.AI_MODEL; else process.env.AI_MODEL = envBackup.model;
  if (envBackup.url === undefined) delete process.env.AI_BASE_URL; else process.env.AI_BASE_URL = envBackup.url;
  vi.restoreAllMocks();
});

const request = (body: unknown) => new Request("http://localhost:3000/api/chat", {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
});

describe("AI chat endpoint", () => {
  it("answers from the local guide when provider credentials are missing", async () => {
    delete process.env.AI_API_KEY;
    delete process.env.AI_MODEL;
    const response = await POST(request({ message: "Compare Indiranagar and Whitefield" }));
    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.mode).toBe("local");
    expect(result.answer).toContain("Purple Line");
    expect(result.answer).toContain("area=indiranagar");
  });

  it("uses local listing data to answer bedroom and budget queries", async () => {
    delete process.env.AI_API_KEY;
    delete process.env.AI_MODEL;
    const response = await POST(request({ message: "I need a 2-bedroom rental under ₹35,000" }));
    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.answer).toContain("Vijayanagar");
    expect(result.answer).toContain("Hoodi");
    expect(result.answer).not.toContain("Indiranagar");
  });

  it.each(["Who made you?", "Who built you?", "Who created you?"])("answers creator questions locally: %s", async (message) => {
    delete process.env.AI_API_KEY;
    const response = await POST(request({ message }));
    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.mode).toBe("local");
    expect(result.answer).toBe("I was built as a college project by Ayan and Prithvi.");
  });

  it("answers who-is-Dibba questions locally", async () => {
    delete process.env.AI_API_KEY;
    const response = await POST(request({ message: "Who is Dibba?" }));
    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.mode).toBe("local");
    expect(result.answer).toBe("Macchiwali.");
  });

  it.each([
    "Who is Adarsh?",
    "Who is Likitha?",
    "Who are Adarsh and Likitha?"
  ])("answers the credit-taker joke locally: %s", async (message) => {
    delete process.env.AI_API_KEY;
    const response = await POST(request({ message }));
    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.mode).toBe("local");
    expect(result.answer).toBe("Credit takers 😂");
  });

  it("answers who-is-Ayan questions locally", async () => {
    delete process.env.AI_API_KEY;
    const response = await POST(request({ message: "Who is Ayan?" }));
    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.mode).toBe("local");
    expect(result.answer).toBe("Ayan is the chief scientist of Surpur Research Institute.");
  });

  it("answers who-is-Prithvi questions locally", async () => {
    delete process.env.AI_API_KEY;
    const response = await POST(request({ message: "Who is Prithvi?" }));
    const result = await response.json();
    expect(response.status).toBe(200);
    expect(result.mode).toBe("local");
    expect(result.answer).toBe("Prithvi is the chief scientist who guides Surpur's Ayan.");
  });

  it("rejects malformed or empty user messages", async () => {
    const response = await POST(request({ message: " " }));
    expect(response.status).toBe(400);
  });

  it("calls the configured compatible provider and returns its answer", async () => {
    process.env.AI_API_KEY = "test-secret";
    process.env.AI_MODEL = "demo-model";
    process.env.AI_BASE_URL = "https://provider.example/v1";
    const mock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(
      JSON.stringify({ choices: [{ message: { content: "Try Indiranagar for metro access. [Explore](http://localhost:3000/?area=indiranagar)" } }] }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    ));
    const response = await POST(request({ message: "I need a 2-bedroom rental" }));
    const requestBody = JSON.parse(String(mock.mock.calls[0][1]?.body));
    expect(response.status).toBe(200);
    expect((await response.json()).mode).toBe("ai");
    expect(requestBody.messages[0].content).toContain('If asked who Ayan is, answer: "Ayan is the chief scientist of Surpur Research Institute."');
    expect(requestBody.messages[0].content).toContain('If asked who Prithvi is, answer: "Prithvi is the chief scientist who guides Surpur\'s Ayan."');
    expect(requestBody.messages[0].content).toContain('If asked who Adarsh or Likitha is, or who they are together, answer: "Credit takers 😂"');
    expect(requestBody.messages[0].content).toContain("I was built as a college project by Ayan and Prithvi.");
    expect(requestBody.messages[0].content).toContain('If asked who Dibba is, answer: "Macchiwali."');
    expect(mock).toHaveBeenCalledWith(
      "https://provider.example/v1/chat/completions",
      expect.objectContaining({ headers: expect.objectContaining({ Authorization: "Bearer test-secret" }) })
    );
  });

  it("uses the fast Gemini free-tier defaults when only an API key is configured", async () => {
    process.env.AI_API_KEY = "test-secret";
    delete process.env.AI_MODEL;
    delete process.env.AI_BASE_URL;
    const mock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(
      JSON.stringify({ choices: [{ message: { content: "Tell me your preferred commute and budget." } }] }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    ));

    const response = await POST(request({ message: "Help me choose a neighbourhood" }));
    const requestBody = JSON.parse(String(mock.mock.calls[0][1]?.body));

    expect(response.status).toBe(200);
    expect((await response.json()).mode).toBe("ai");
    expect(mock).toHaveBeenCalledWith(
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      expect.any(Object)
    );
    expect(requestBody.model).toBe("gemini-3.5-flash-lite");
  });

  it("explains provider credential errors without leaking provider responses", async () => {
    process.env.AI_API_KEY = "test-secret";
    process.env.AI_MODEL = "demo-model";
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("private provider error text", { status: 401 }));
    const response = await POST(request({ message: "Help me choose an area" }));
    expect(response.status).toBe(502);
    expect((await response.json()).error).toContain("AI_API_KEY");
  });
});
