import { catalogSchema, publicCatalog } from "./catalog";

function connection() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !key) return null;
  return {
    url: `${url.replace(/\/$/, "")}/rest/v1/published_catalog`,
    headers: { apikey: key, ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }) },
  };
}

export async function readPublishedCatalog() {
  const config = connection();
  if (!config) return null;
  const response = await fetch(`${config.url}?id=eq.main&select=payload`, {
    headers: config.headers,
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok)
    throw new Error(
      "Published catalog unavailable. Check the catalog migration and database configuration.",
    );
  const rows = (await response.json()) as { payload: unknown }[];
  return rows[0] ? publicCatalog(catalogSchema.parse(rows[0].payload).entries) : null;
}

export async function writePublishedCatalog(payload: unknown) {
  const config = connection();
  if (!config) throw new Error("Configure the server database credentials before publishing.");
  const parsed = catalogSchema.parse(payload);
  const entries = publicCatalog(parsed.entries);
  if (!entries.length) throw new Error("Activate at least one plan before publishing.");
  const response = await fetch(config.url, {
    method: "POST",
    headers: {
      ...config.headers,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify({
      id: "main",
      payload: { version: 1, entries },
      updated_at: new Date().toISOString(),
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok)
    throw new Error("Catalog was not published. Check the database migration and retry.");
  return { count: entries.length };
}
