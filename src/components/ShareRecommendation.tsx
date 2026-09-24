import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Copy, Share2 } from "lucide-react";
import { qar, dataLabel } from "@/lib/format";
import { emailDraft } from "@/lib/email";
import { DATASET_UPDATED } from "@/data/plans";
import type { ScoredPlan } from "@/lib/scoring";
import { useI18n } from "@/lib/use-i18n";

export function ShareRecommendation({ winner, rows }: { winner: ScoredPlan; rows: ScoredPlan[] }) {
  const { lang } = useI18n();
  const ar = lang === "ar";
  const [to, setTo] = useState("");
  const text = [
    `URAdvisor — ${winner.plan.operator} ${winner.plan.name}`,
    ...rows
      .slice(0, 5)
      .map(
        (r) =>
          `${r.plan.operator} ${r.plan.name}: ${qar(r.effectiveMonthly)}/mo effective, ${dataLabel(r.effectiveDataGb)}, score ${r.score}/100${r.overBudget ? " (over budget)" : ""}`,
      ),
    `Dataset: ${DATASET_UPDATED}. Confirm prices and conditions with the operator.`,
  ].join("\n");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(ar ? "تم نسخ المقارنة" : "Comparison copied");
    } catch {
      toast.error(
        ar
          ? "تعذر النسخ. استخدم البريد الإلكتروني."
          : "Copy unavailable. Use the email option instead.",
      );
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-7">
      <h2 className="flex items-center gap-2 font-display text-xl font-bold">
        <Share2 aria-hidden="true" className="size-5 text-primary" />
        {ar ? "شارك المقارنة" : "Share your comparison"}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {ar
          ? "انسخ النتائج أو افتح مسودة في تطبيق البريد لمراجعتها وإرسالها."
          : "Copy the results or open an email draft to review and send yourself."}
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            window.location.href = emailDraft(to.trim(), `URAdvisor: ${winner.plan.name}`, text);
          } catch {
            toast.error(ar ? "أدخل بريداً إلكترونياً صحيحاً" : "Enter a valid email address");
          }
        }}
        className="mt-5 flex flex-wrap items-end gap-3"
      >
        <div className="min-w-0 flex-1 space-y-1.5">
          <Label htmlFor="share-to">{ar ? "البريد الإلكتروني للمستلم" : "Recipient email"}</Label>
          <Input
            id="share-to"
            type="email"
            required
            maxLength={255}
            autoComplete="email"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
        <Button type="submit">{ar ? "افتح مسودة بريد" : "Open email draft"}</Button>
        <Button type="button" variant="outline" onClick={() => void copy()}>
          <Copy className="size-4" aria-hidden="true" />
          {ar ? "نسخ المقارنة" : "Copy comparison"}
        </Button>
      </form>
    </section>
  );
}
