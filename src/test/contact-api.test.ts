// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "../../api/contact";

const valid = { name: "Sam", email: "sam@example.com", subject: "Hi\r\nBcc: x@example.com", message: "One\n<b>two</b>", website: "" };
let ip = 0;
const send = (body: unknown, from = `10.0.0.${ip++}`) =>
  POST(new Request("http://localhost/api/contact", {
    method: "POST",
    headers: { "x-forwarded-for": from },
    body: typeof body === "string" ? body : JSON.stringify(body),
  }));

describe("POST /api/contact", () => {
  const resend = vi.fn<typeof fetch>();
  beforeEach(() => {
    resend.mockReset().mockImplementation(async () => Response.json({ id: "1" }));
    vi.stubGlobal("fetch", resend);
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("mails a valid message, escaped, with a one-line subject", async () => {
    expect((await send(valid)).status).toBe(200);
    const mail = JSON.parse(resend.mock.calls[0][1]?.body as string);
    expect(mail.reply_to).toBe("sam@example.com");
    expect(mail.subject).toBe("New message · Hi Bcc: x@example.com");
    expect(mail.html).toContain("One<br />&lt;b&gt;two&lt;/b&gt;");
  });

  it.each([["not json"], [{}], [{ ...valid, email: "nope" }], [{ ...valid, name: 5 }], [{ ...valid, message: "x".repeat(5001) }], [{ ...valid, message: "<script>" }]])(
    "refuses bad input %#",
    async (body) => {
      expect((await send(body)).status).toBe(400);
      expect(resend).not.toHaveBeenCalled();
    },
  );

  it("drops what a bot sends without telling it", async () => {
    expect((await send({ ...valid, website: "spam" })).status).toBe(200);
    expect(resend).not.toHaveBeenCalled();
  });

  it("reports a failure when Resend refuses, or the key is missing", async () => {
    resend.mockImplementation(async () => new Response("bad key", { status: 401 }));
    expect((await send(valid)).status).toBe(502);
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await send(valid)).status).toBe(502);
  });

  it("limits one address to five messages an hour", async () => {
    for (let i = 0; i < 5; i++) expect((await send(valid, "10.1.1.1")).status).toBe(200);
    expect((await send(valid, "10.1.1.1")).status).toBe(429);
  });
});
