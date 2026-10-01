import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Copy, Share2 } from "lucide-react";
import { useLocalized, promoText } from "@/lib/localized";
import { shareRecommendation } from "@/lib/contact.functions";
import { CONTACT_EMAIL, emailDraft } from "@/lib/email";
import type { ScoredPlan } from "@/lib/scoring";
export function ShareRecommendation({ winner, rows }: { winner: ScoredPlan; rows: ScoredPlan[] }) {
  const { ar, lang, qar, dataLabel } = useLocalized();
  const [busy, setBusy] = useState(false);
  const [website, setWebsite] = useState("");
  const [result, setResult] = useState("");
  const attempt = useRef<{ text: string; id: string } | null>(null);
  const text = [
    `URAdvisor — ${winner.plan.operator} ${winner.plan.name}`,
    ...rows
      .slice(0, 5)
      .map(
        (r) =>
          `${r.plan.operator} ${r.plan.name}: ${qar(r.effectiveMonthly)} ${ar ? "شهرياً بمتوسط العروض والاستخدام الإضافي" : "monthly estimate including averaged offers and overage"} · ${dataLabel(r.effectiveDataGb)} · ${ar ? "درجة التطابق" : "match"} ${r.score}/100\n${promoText(r.plan, lang)}\n${ar ? "السعر الأساسي" : "Regular price"}: ${qar(r.plan.priceMonthly)}\n${r.plan.sourceUrl}`,
      ),
    ar
      ? "تحقق من شروط المشغّل قبل الاشتراك."
      : "Confirm terms with the operator before subscribing.",
  ].join("\n\n");
  const send = async () => {
    setBusy(true);
    setResult("");
    if (attempt.current?.text !== text) attempt.current = { text, id: crypto.randomUUID() };
    try {
      const r = await shareRecommendation({
        data: { rowsText: text, lang, website, requestId: attempt.current.id },
      });
      setResult(
        r.ok
          ? ar
            ? "قبلت خدمة البريد المقارنة للإرسال. لم يتم تأكيد وصولها إلى صندوق الوارد بعد."
            : "Email provider accepted the comparison. Inbox delivery is not yet confirmed."
          : ar
            ? "لم تُرسل المقارنة. خدمة البريد غير متاحة؛ استخدم مسودة البريد أدناه."
            : "Comparison not sent. Email service is unavailable; use the draft below.",
      );
    } catch {
      setResult(ar ? "تعذر الإرسال؛ حاول لاحقاً." : "Could not send; try again later.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="rounded-2xl border bg-card p-6 space-y-4">
      <h2 className="flex gap-2 text-xl font-bold">
        <Share2 aria-hidden="true" />
        {ar ? "شارك المقارنة" : "Share your comparison"}
      </h2>
      <p className="text-sm">
        {ar
          ? "إرسال المقارنة إلى فريق مرشد الباقات:"
          : "Send this comparison to the URAdvisor team:"}{" "}
        <bdi>{CONTACT_EMAIL}</bdi>
      </p>
      <input
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
        autoComplete="off"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
      />
      <div className="flex flex-wrap gap-3">
        <Button disabled={busy} onClick={() => void send()}>
          {busy
            ? ar
              ? "جارٍ الإرسال…"
              : "Sending…"
            : ar
              ? "إرسال المقارنة بالبريد"
              : "Send comparison by email"}
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            void navigator.clipboard.writeText(text).then(
              () => toast.success(ar ? "تم النسخ" : "Copied"),
              () => toast.error(ar ? "تعذر النسخ" : "Could not copy"),
            )
          }
        >
          <Copy aria-hidden="true" />
          {ar ? "نسخ المقارنة" : "Copy comparison"}
        </Button>
        <a
          className="self-center underline text-sm"
          href={emailDraft(
            CONTACT_EMAIL,
            ar ? "مقارنة باقات URAdvisor" : "URAdvisor comparison",
            text,
          )}
        >
          {ar ? "افتح مسودة في تطبيق البريد" : "Open in your email app"}
        </a>
      </div>
      <p role="status" className="text-sm">
        {result}
      </p>
    </section>
  );
}
