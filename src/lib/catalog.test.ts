import { afterEach, describe, expect, it, vi } from "vitest";
import { activePlans, initialCatalog, parseCatalog, publicCatalog } from "./catalog";
import { readPublishedCatalog, writePublishedCatalog } from "./catalog-store.server";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
describe("catalog management", () => {
  it("round-trips the full bundled catalog without dropping tariff details", () => {
    const original = initialCatalog();
    expect(parseCatalog(JSON.stringify({ version: 1, entries: original }))).toEqual(original);
  });
  it("excludes drafts and retired plans from the advisor", () => {
    const entries = initialCatalog();
    entries[0]!.status = "DRAFT";
    entries[1]!.status = "RETIRED";
    expect(activePlans(entries)).toHaveLength(entries.length - 2);
  });
  it("supports an empty workspace", () => expect(activePlans([])).toEqual([]));
  it("rejects duplicate plan ids", () => {
    const entry = initialCatalog()[0]!;
    expect(() => parseCatalog(JSON.stringify({ version: 1, entries: [entry, entry] }))).toThrow();
  });
  it("rejects unsafe source links", () => {
    const entries = initialCatalog();
    entries[0]!.plan = { ...entries[0]!.plan, sourceUrl: "javascript:alert(1)" };
    expect(() => parseCatalog(JSON.stringify({ version: 1, entries }))).toThrow();
  });
  it("rejects invalid imported JSON and excessive data", () => {
    expect(() => parseCatalog("not-json")).toThrow();
    expect(() => parseCatalog(" ".repeat(2_000_001))).toThrow();
  });
  it("never includes notes or drafts in public output", () => {
    const entries = initialCatalog();
    entries[0]!.notes = "private note";
    entries[1]!.status = "DRAFT";
    const result = publicCatalog(entries);
    expect(result).toHaveLength(entries.length - 1);
    expect(result.every((e) => e.notes === "")).toBe(true);
    expect(entries[0]!.notes).toBe("private note");
  });
});
describe("catalog storage adapter", () => {
  const configure = () => {
    vi.stubEnv("SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "sb_secret_test");
  };
  it("works without a backend for local browsing", async () => {
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");
    expect(await readPublishedCatalog()).toBeNull();
  });
  it("does not report success if database publishing fails", async () => {
    configure();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("unavailable", { status: 503 })));
    await expect(writePublishedCatalog({ version: 1, entries: initialCatalog() })).rejects.toThrow(
      "not published",
    );
  });
  it("publishes only validated active entries and strips notes", async () => {
    configure();
    const request = vi.fn().mockResolvedValue(new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", request);
    const entries = initialCatalog();
    entries[0]!.notes = "internal";
    entries[1]!.status = "DRAFT";
    const result = await writePublishedCatalog({ version: 1, entries });
    expect(result.count).toBe(entries.length - 1);
    const body = JSON.parse(request.mock.calls[0]![1].body);
    expect(
      body.payload.entries.every(
        (e: { notes: string; status: string }) => e.notes === "" && e.status === "ACTIVE",
      ),
    ).toBe(true);
  });
  it("rejects publishing an empty active catalog", async () => {
    configure();
    await expect(writePublishedCatalog({ version: 1, entries: [] })).rejects.toThrow("Activate");
  });
});
