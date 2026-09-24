import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { Plus, Search, Download, Upload, Pencil, Trash2, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useCatalog } from "@/lib/catalog-context";
import { catalogEntrySchema, parseCatalog, type CatalogEntry } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { qar, dataLabel } from "@/lib/format";

export const Route = createFileRoute("/manage")({
  head: () => ({ meta: [{ title: "Manage plans — URAdvisor" }] }),
  component: PlanManager,
});

const selectClass =
  "h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground focus:ring-2 focus:ring-ring";
const newEntry = (): CatalogEntry => ({
  status: "DRAFT",
  tags: [],
  notes: "",
  plan: {
    id: `custom-${crypto.randomUUID()}`,
    operator: "Ooredoo",
    name: "",
    planType: "postpaid",
    priceMonthly: 100,
    dataGb: 10,
    voiceMinutes: 100,
    sms: 0,
    contractMonths: 1,
    coverageScore: 95,
    source: "Owner entry — verify against operator tariff",
    sourceUrl: "https://www.ooredoo.qa/",
    network: ["4G", "5G"],
    perks: [],
    promo: null,
    overage: { dataPerGb: 0, voicePerMinute: 0, smsEach: 0 },
    roaming: {
      includedDataGb: 0,
      includedMinutes: 0,
      zones: [],
      zoneIds: [],
      dailyPassPrice: null,
    },
  },
});

function Editor({
  entry,
  onSave,
  onCancel,
}: {
  entry: CatalogEntry;
  onSave: (entry: CatalogEntry) => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState(entry);
  const [tags, setTags] = useState(entry.tags.join(", "));
  const [advanced, setAdvanced] = useState(
    JSON.stringify(
      {
        overage: entry.plan.overage,
        roaming: entry.plan.roaming,
        promo: entry.plan.promo,
        perks: entry.plan.perks,
        network: entry.plan.network,
      },
      null,
      2,
    ),
  );
  const [error, setError] = useState("");
  const field = (key: keyof CatalogEntry["plan"], value: unknown) =>
    setDraft((d) => ({ ...d, plan: { ...d.plan, [key]: value } }));
  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        try {
          const detail = JSON.parse(advanced);
          const parsed = catalogEntrySchema.safeParse({
            ...draft,
            tags: [
              ...new Set(
                tags
                  .split(",")
                  .map((tag) => tag.trim().toLowerCase())
                  .filter(Boolean),
              ),
            ],
            plan: {
              ...draft.plan,
              overage: detail.overage,
              roaming: detail.roaming,
              promo: detail.promo,
              perks: detail.perks,
              network: detail.network,
            },
          });
          if (!parsed.success) {
            setError(
              parsed.error.issues
                .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
                .join("; "),
            );
            return;
          }
          onSave(parsed.data);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Could not save the plan.");
        }
      }}
    >
      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="plan-name">Plan name</Label>
          <Input
            id="plan-name"
            required
            maxLength={120}
            value={draft.plan.name}
            onChange={(e) => field("name", e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="plan-operator">Operator</Label>
          <select
            id="plan-operator"
            className={`${selectClass} w-full`}
            value={draft.plan.operator}
            onChange={(e) => field("operator", e.target.value)}
          >
            <option>Ooredoo</option>
            <option>Vodafone</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="plan-type">Plan type</Label>
          <select
            id="plan-type"
            className={`${selectClass} w-full`}
            value={draft.plan.planType}
            onChange={(e) => field("planType", e.target.value)}
          >
            <option value="postpaid">Postpaid</option>
            <option value="prepaid">Prepaid</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="plan-status">Status</Label>
          <select
            id="plan-status"
            className={`${selectClass} w-full`}
            value={draft.status}
            onChange={(e) =>
              setDraft({ ...draft, status: e.target.value as CatalogEntry["status"] })
            }
          >
            <option value="DRAFT">Draft</option>
            <option value="ACTIVE">Active</option>
            <option value="RETIRED">Retired</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="plan-price">Price (QAR per month / recharge)</Label>
          <Input
            id="plan-price"
            type="number"
            required
            min={0}
            max={1000000}
            step="0.01"
            value={draft.plan.priceMonthly}
            onChange={(e) => field("priceMonthly", Number(e.target.value))}
          />
        </div>
        {(
          [
            { key: "dataGb", label: "Data (GB)" },
            { key: "voiceMinutes", label: "Minutes" },
            { key: "sms", label: "SMS" },
          ] as const
        ).map(({ key, label }) => (
          <div key={key} className="space-y-1.5">
            <Label htmlFor={`plan-${key}`}>{label} — blank for unlimited</Label>
            <Input
              id={`plan-${key}`}
              type="number"
              min={0}
              max={1000000}
              step="any"
              value={draft.plan[key] ?? ""}
              onChange={(e) => field(key, e.target.value === "" ? null : Number(e.target.value))}
            />
          </div>
        ))}
        <div className="space-y-1.5">
          <Label htmlFor="plan-contract">Contract months (0 = none)</Label>
          <Input
            id="plan-contract"
            type="number"
            required
            min={0}
            max={60}
            value={draft.plan.contractMonths}
            onChange={(e) => field("contractMonths", Number(e.target.value))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="plan-coverage">Network score (0–100)</Label>
          <Input
            id="plan-coverage"
            type="number"
            required
            min={0}
            max={100}
            value={draft.plan.coverageScore}
            onChange={(e) => field("coverageScore", Number(e.target.value))}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="plan-tags">Tags, separated by commas</Label>
          <Input
            id="plan-tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="5g, roaming, family"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="plan-source">Source description</Label>
          <Input
            id="plan-source"
            required
            value={draft.plan.source}
            onChange={(e) => field("source", e.target.value)}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="plan-url">Official source URL (HTTPS)</Label>
          <Input
            id="plan-url"
            type="url"
            required
            value={draft.plan.sourceUrl}
            onChange={(e) => field("sourceUrl", e.target.value)}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="plan-notes">Internal notes</Label>
          <Textarea
            id="plan-notes"
            maxLength={4000}
            value={draft.notes}
            onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
          />
        </div>
      </div>
      <details className="rounded-lg border border-border p-4">
        <summary className="cursor-pointer text-sm font-semibold">Advanced tariff details</summary>
        <p className="my-2 text-xs text-muted-foreground">
          Review overage rates, roaming, promotion, perks and network before activating a plan.
          Existing values are preserved. Zero data overage means reduced-speed data in the scoring
          model.
        </p>
        <Label htmlFor="plan-advanced" className="sr-only">
          Advanced tariff JSON
        </Label>
        <Textarea
          id="plan-advanced"
          rows={12}
          className="font-mono text-xs"
          value={advanced}
          onChange={(e) => setAdvanced(e.target.value)}
        />
      </details>
      <p className="text-xs text-muted-foreground">
        Only active plans appear in recommendations. Saves affect this browser only.
      </p>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save plan</Button>
      </div>
    </form>
  );
}

function PlanManager() {
  const { entries, ready, local, save, reset } = useCatalog();
  const [query, setQuery] = useState("");
  const [operator, setOperator] = useState("all");
  const [status, setStatus] = useState("all");
  const [tag, setTag] = useState("all");
  const [sort, setSort] = useState("name");
  const [editing, setEditing] = useState<CatalogEntry | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const tags = [...new Set(entries.flatMap((entry) => entry.tags))].sort();
  const shown = useMemo(
    () =>
      entries
        .filter(
          (entry) =>
            (operator === "all" || entry.plan.operator === operator) &&
            (status === "all" || entry.status === status) &&
            (tag === "all" || entry.tags.includes(tag)) &&
            `${entry.plan.name} ${entry.plan.operator} ${entry.tags.join(" ")} ${entry.notes}`
              .toLowerCase()
              .includes(query.toLowerCase()),
        )
        .sort((a, b) =>
          sort === "price-asc"
            ? a.plan.priceMonthly - b.plan.priceMonthly
            : sort === "price-desc"
              ? b.plan.priceMonthly - a.plan.priceMonthly
              : a.plan.name.localeCompare(b.plan.name),
        ),
    [entries, operator, status, tag, query, sort],
  );
  const exportCatalog = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify({ version: 1, entries }, null, 2)], { type: "application/json" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "uradvisor-catalog.json";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <main className="mx-auto min-h-screen max-w-6xl space-y-7 px-5 py-8 pb-28 sm:px-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to the Advisor
      </Link>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            URAdvisor / Catalog
          </p>
          <h1 className="mt-2 text-3xl font-bold">Manage your plans</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Maintain the catalog behind your recommendations.
          </p>
        </div>
        <Button disabled={!ready} onClick={() => setEditing(newEntry())}>
          <Plus className="size-4" />
          New plan
        </Button>
      </header>
      <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm">
        <strong>Browser workspace.</strong> Changes are saved on this device and update its Advisor,
        price list and coverage views. They do not change the public website or other users’
        catalogs. Export a backup before clearing browser data.{" "}
        {local ? "You are using a customized catalog." : "You are using the bundled catalog."}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {(["ACTIVE", "DRAFT", "RETIRED"] as const).map((value) => (
          <div key={value} className="rounded-xl border border-border bg-card p-4">
            <p className="text-xs capitalize text-muted-foreground">{value.toLowerCase()}</p>
            <p className="mt-1 text-2xl font-bold">
              {entries.filter((entry) => entry.status === value).length}
            </p>
          </div>
        ))}
      </div>
      <section
        aria-label="Catalog filters"
        className="flex flex-wrap gap-3 rounded-xl border border-border bg-card p-4"
      >
        <div className="relative min-w-40 flex-1">
          <Search
            aria-hidden="true"
            className="absolute left-3 top-3 size-4 text-muted-foreground"
          />
          <Input
            aria-label="Search plans"
            className="pl-9"
            placeholder="Search name, tags or notes"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          aria-label="Filter operator"
          className={selectClass}
          value={operator}
          onChange={(e) => setOperator(e.target.value)}
        >
          <option value="all">All operators</option>
          <option>Ooredoo</option>
          <option>Vodafone</option>
        </select>
        <select
          aria-label="Filter status"
          className={selectClass}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="DRAFT">Draft</option>
          <option value="RETIRED">Retired</option>
        </select>
        <select
          aria-label="Filter tag"
          className={selectClass}
          value={tag}
          onChange={(e) => setTag(e.target.value)}
        >
          <option value="all">All tags</option>
          {tags.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
        <select
          aria-label="Sort plans"
          className={selectClass}
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="name">Name A–Z</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
        <Button
          variant="ghost"
          onClick={() => {
            setQuery("");
            setOperator("all");
            setStatus("all");
            setTag("all");
            setSort("name");
          }}
        >
          Clear filters
        </Button>
      </section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {shown.length} of {entries.length} plans
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={!ready} onClick={exportCatalog}>
            <Download className="size-4" />
            Export
          </Button>
          <Button variant="outline" disabled={!ready} onClick={() => fileRef.current?.click()}>
            <Upload className="size-4" />
            Import
          </Button>
          <Button
            variant="ghost"
            disabled={!local}
            onClick={() => {
              if (
                window.confirm(
                  "Restore the bundled catalog and discard this browser's edits? Export a backup first.",
                )
              ) {
                try {
                  reset();
                  toast.success("Bundled catalog restored");
                } catch {
                  toast.error("Could not restore the catalog");
                }
              }
            }}
          >
            Restore original
          </Button>
        </div>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        aria-label="Import catalog file"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          try {
            if (file.size > 2_000_000) throw new Error("Maximum file size is 2 MB");
            const next = parseCatalog(await file.text());
            if (
              window.confirm(`Replace this browser's catalog with ${next.length} imported plans?`)
            ) {
              save(next);
              toast.success("Catalog imported");
            }
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Import failed");
          }
          event.target.value = "";
        }}
      />
      <div className="grid gap-3">
        {shown.map((entry) => (
          <article
            key={entry.plan.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-5"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-primary">{entry.plan.operator}</span>
                <span className="rounded-full bg-muted px-2 py-1 text-[10px] font-bold tracking-wide">
                  {entry.status}
                </span>
              </div>
              <h2 className="mt-1 break-words text-lg font-semibold">{entry.plan.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {dataLabel(entry.plan.dataGb)} · {entry.plan.contractMonths} month commitment ·{" "}
                {entry.plan.planType}
              </p>
              {entry.tags.length > 0 && (
                <p className="mt-2 text-xs text-muted-foreground">
                  {entry.tags.map((value) => `#${value}`).join(" ")}
                </p>
              )}
            </div>
            <p className="text-xl font-bold tabular-nums">{qar(entry.plan.priceMonthly)}</p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                aria-label={`Edit ${entry.plan.name}`}
                onClick={() => setEditing(entry)}
              >
                <Pencil className="size-4" />
                Edit
              </Button>
              <Button
                variant="ghost"
                aria-label={`Delete ${entry.plan.name}`}
                onClick={() => {
                  if (window.confirm(`Delete ${entry.plan.name} from this browser's catalog?`)) {
                    try {
                      save(entries.filter((item) => item.plan.id !== entry.plan.id));
                      toast.success("Plan deleted");
                    } catch {
                      toast.error("Could not save the change");
                    }
                  }
                }}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          </article>
        ))}
      </div>
      {shown.length === 0 && (
        <div className="rounded-xl border border-dashed border-border p-12 text-center">
          <h2 className="text-lg font-semibold">No matching plans</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Clear your filters or add a new plan.
          </p>
        </div>
      )}
      <Dialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
      >
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editing && entries.some((e) => e.plan.id === editing.plan.id)
                ? "Edit plan"
                : "Create plan"}
            </DialogTitle>
            <DialogDescription>
              Keep tariff details accurate. Draft and retired plans are excluded from comparisons.
            </DialogDescription>
          </DialogHeader>
          {editing && (
            <Editor
              key={editing.plan.id}
              entry={editing}
              onCancel={() => setEditing(null)}
              onSave={(entry) => {
                const exists = entries.some((item) => item.plan.id === entry.plan.id);
                save(
                  exists
                    ? entries.map((item) => (item.plan.id === entry.plan.id ? entry : item))
                    : [...entries, entry],
                );
                setEditing(null);
                toast.success("Plan saved to this browser");
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}
