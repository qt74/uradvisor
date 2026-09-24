import { z } from "zod";
import { plans, type Plan } from "@/data/plans";

const nonNegative = z.number().finite().min(0).max(1_000_000);
const strings = z.array(z.string().trim().max(300)).max(50);
export const planSchema = z.object({
  id: z.string().trim().min(1).max(100),
  operator: z.enum(["Ooredoo", "Vodafone"]),
  name: z.string().trim().min(1).max(120),
  planType: z.enum(["prepaid", "postpaid"]),
  priceMonthly: nonNegative,
  contractMonths: z.number().int().min(0).max(60),
  dataGb: nonNegative.nullable(),
  voiceMinutes: nonNegative.nullable(),
  sms: nonNegative.nullable(),
  coverageScore: z.number().min(0).max(100),
  source: z.string().trim().min(1).max(500),
  sourceUrl: z
    .string()
    .url()
    .max(2000)
    .refine((s) => s.startsWith("https://"), "Use an HTTPS source URL"),
  network: strings,
  perks: strings,
  promo: z
    .object({
      type: z.enum(["percent_off", "fixed_off", "bonus_data_gb"]),
      value: nonNegative,
      months: z.number().int().min(1).max(60),
      label: z.string().max(500),
    })
    .nullable(),
  overage: z.object({ dataPerGb: nonNegative, voicePerMinute: nonNegative, smsEach: nonNegative }),
  roaming: z.object({
    includedDataGb: nonNegative,
    includedMinutes: nonNegative,
    zones: strings,
    zoneIds: z.array(z.enum(["qatar", "gcc", "europe", "asia", "americas", "africa"])),
    dailyPassPrice: nonNegative.nullable(),
    note: z.string().max(1000).optional(),
  }),
});
export const catalogEntrySchema = z.object({
  plan: planSchema,
  status: z.enum(["DRAFT", "ACTIVE", "RETIRED"]),
  tags: z.array(z.string().trim().min(1).max(40)).max(20),
  notes: z.string().max(4000),
});
export const catalogSchema = z
  .object({ version: z.literal(1), entries: z.array(catalogEntrySchema).max(500) })
  .refine(
    (c) => new Set(c.entries.map((e) => e.plan.id)).size === c.entries.length,
    "Plan IDs must be unique",
  );
export type CatalogEntry = z.infer<typeof catalogEntrySchema>;
export const CATALOG_KEY = "uradvisor-catalog-v1";
export const initialCatalog = (): CatalogEntry[] =>
  plans.map((plan) => ({ plan, status: "ACTIVE", tags: [], notes: "" }));
export function activePlans(entries: CatalogEntry[]): Plan[] {
  return entries.filter((entry) => entry.status === "ACTIVE").map((entry) => entry.plan as Plan);
}

export function publicCatalog(entries: CatalogEntry[]): CatalogEntry[] {
  return entries
    .filter((entry) => entry.status === "ACTIVE")
    .map((entry) => ({ ...entry, notes: "" }));
}
export function parseCatalog(text: string): CatalogEntry[] {
  if (text.length > 2_000_000) throw new Error("Catalog is too large (maximum 2 MB).");
  return catalogSchema.parse(JSON.parse(text)).entries;
}
