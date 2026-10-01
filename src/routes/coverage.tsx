import { createFileRoute, Link } from "@tanstack/react-router";
import { CoverageMap } from "@/components/CoverageMap";
import { useCatalog } from "@/lib/catalog-context";
import { useLocalized } from "@/lib/localized";
export const Route = createFileRoute("/coverage")({
  head: () => ({ meta: [{ title: "Official Qatar coverage — URAdvisor" }] }),
  component: CoveragePage,
});
function CoveragePage() {
  const { plans } = useCatalog();
  const { ar } = useLocalized();
  return (
    <main className="mx-auto min-h-screen max-w-5xl px-5 py-10 space-y-8">
      <Link to="/" className="underline">
        {ar ? "العودة إلى المرشد" : "Back to the Advisor"}
      </Link>
      <h1 className="text-3xl font-bold">
        {ar ? "تغطية أوريدو وفودافون في قطر" : "Ooredoo and Vodafone coverage in Qatar"}
      </h1>
      <CoverageMap plans={plans.map((plan) => ({ plan }))} />
    </main>
  );
}
