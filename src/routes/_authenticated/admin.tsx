import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAdminOverview, runPriceCheckNow, claimAdmin } from "@/lib/admin.functions";
import { PriceHistoryChart } from "@/components/PriceHistoryChart";
import { DemandHeatmap, PlanPopularity, type DemandEvent } from "@/components/DemandHeatmap";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { useCatalog } from "@/lib/catalog-context";
import { publishCatalog } from "@/lib/catalog.functions";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminPage,
});

function AdminPage() {
  const { entries } = useCatalog();
  const publish = useServerFn(publishCatalog);
  const publishing = useMutation({
    mutationFn: () => publish({ data: { version: 1, entries } }),
    onSuccess: (result) =>
      toast.success(
        `${result.count} active plans published. Other visitors will see them on their next load.`,
      ),
    onError: (error) => toast.error(error.message),
  });
  const queryClient = useQueryClient();
  const overview = useServerFn(getAdminOverview);
  const runCheck = useServerFn(runPriceCheckNow);
  const claim = useServerFn(claimAdmin);

  const query = useQuery({
    queryKey: ["admin-overview"],
    queryFn: () => overview(),
    retry: false,
  });

  const check = useMutation({
    mutationFn: () => runCheck(),
    onSuccess: (result) => {
      toast.success(
        result.emailSent
          ? `${result.message} Alert email sent.`
          : `${result.message}${result.changes.length > 0 ? " Email could not be sent yet — sender domain not verified." : ""}`,
      );
      void queryClient.invalidateQueries({ queryKey: ["admin-overview"] });
    },
    onError: () => toast.error("The check could not run."),
  });

  if (query.isError) {
    return (
      <main className="mx-auto max-w-lg px-5 py-16 text-center">
        <h1 className="font-display text-2xl font-bold">Owner access needed</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This account is signed in but is not the owner account yet.
        </p>
        <Button
          className="mt-5"
          onClick={async () => {
            const res = await claim();
            if (res.ok) {
              toast.success("Owner access granted.");
              void query.refetch();
            } else {
              toast.error("This account is not the owner email.");
            }
          }}
        >
          Claim owner access
        </Button>
        <Button
          variant="ghost"
          className="mt-2 w-full"
          onClick={async () => {
            await supabase.auth.signOut();
            window.location.href = "/auth";
          }}
        >
          Sign out
        </Button>
      </main>
    );
  }

  const data = query.data;
  const events = (data?.events ?? []) as DemandEvent[];

  return (
    <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft aria-hidden="true" className="size-4" /> Back to the Advisor
          </Link>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">Owner dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Price history, demand and customer questions.
          </p>
        </div>
        <Button onClick={() => check.mutate()} disabled={check.isPending} className="gap-1.5">
          <RefreshCw
            aria-hidden="true"
            className={`size-4 ${check.isPending ? "animate-spin" : ""}`}
          />
          Run price check now
        </Button>
      </header>

      {query.isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : (
        <div className="space-y-10">
          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="text-xl font-bold">Publish your catalog</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Publish active plans from this browser to the shared website. Drafts, retired plans
              and internal notes are excluded. Export the current catalog as a backup before
              replacing it.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <Link to="/manage" className="text-sm font-semibold text-primary underline">
                Manage plans
              </Link>
              <Button
                disabled={publishing.isPending}
                onClick={() => {
                  if (
                    window.confirm(
                      "Replace the shared website catalog with this browser's active plans?",
                    )
                  )
                    publishing.mutate();
                }}
              >
                Publish active plans
              </Button>
            </div>
          </section>
          <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-xl font-bold">Price history</h2>
            <p className="mb-5 mt-1 text-sm text-muted-foreground">
              One point per daily check, per plan, in QAR.
            </p>
            <PriceHistoryChart points={data?.history ?? []} />
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <h2 className="font-display text-xl font-bold">Plan popularity</h2>
              <p className="mb-5 mt-1 text-sm text-muted-foreground">
                Anonymous clicks and recommendations.
              </p>
              <PlanPopularity events={events} />
            </div>
            <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
              <h2 className="font-display text-xl font-bold">Demand heatmap</h2>
              <p className="mb-5 mt-1 text-sm text-muted-foreground">
                Where budget meets data need.
              </p>
              <DemandHeatmap events={events} />
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-xl font-bold">Customer questions</h2>
            <ul className="mt-4 space-y-3">
              {(data?.messages ?? []).length === 0 ? (
                <li className="text-sm text-muted-foreground">No questions yet.</li>
              ) : (
                (data?.messages ?? []).map((m) => (
                  <li key={m.id} className="rounded-xl border border-border p-4">
                    <p className="text-sm font-semibold">
                      {m.name} ·{" "}
                      <span className="font-normal text-muted-foreground">{m.email}</span>
                    </p>
                    {m.plan_name ? (
                      <p className="text-xs text-muted-foreground">About: {m.plan_name}</p>
                    ) : null}
                    <p className="mt-2 whitespace-pre-wrap text-sm">{m.message}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {new Date(m.created_at).toLocaleString()} ·{" "}
                      {m.emailed ? "emailed" : "stored, email pending"}
                    </p>
                  </li>
                ))
              )}
            </ul>
          </section>

          <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-xl font-bold">Recent checks</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {(data?.runs ?? []).length === 0 ? (
                <li className="text-muted-foreground">The check has not run yet.</li>
              ) : (
                (data?.runs ?? []).map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-wrap justify-between gap-2 border-b border-border pb-2"
                  >
                    <span>{new Date(r.started_at).toLocaleString()}</span>
                    <span className="text-muted-foreground">{r.detail ?? r.status}</span>
                  </li>
                ))
              )}
            </ul>
          </section>
        </div>
      )}
    </main>
  );
}
