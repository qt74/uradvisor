import { useState } from "react";
import type { Plan, ZoneId } from "@/data/plans";
import { useLocalized } from "@/lib/localized";
import { OFFICIAL_COVERAGE } from "@/data/coverage";
const zones: { id: ZoneId; en: string; ar: string }[] = [
  { id: "qatar", en: "Qatar", ar: "قطر" },
  { id: "gcc", en: "GCC", ar: "دول الخليج" },
  { id: "europe", en: "Europe", ar: "أوروبا" },
  { id: "asia", en: "Asia", ar: "آسيا" },
  { id: "americas", en: "Americas", ar: "الأمريكتان" },
  { id: "africa", en: "Africa", ar: "أفريقيا" },
];
export function CoverageMap({
  plans,
  winnerId,
}: {
  plans: { plan: Plan; score?: number }[];
  winnerId?: string;
}) {
  const { ar, roamingLabel } = useLocalized();
  const [zone, setZone] = useState<ZoneId>("qatar");
  const eligible = plans.filter(
    ({ plan: p }) =>
      zone === "qatar" ||
      ((p.roaming.includedDataGb > 0 || p.roaming.includedMinutes > 0) &&
        p.roaming.zoneIds.includes(zone)),
  );
  return (
    <section id="coverage" className="space-y-5 scroll-mt-20">
      <h2 className="text-xl font-bold">
        {ar ? "التغطية الرسمية ومزايا التجوال" : "Official coverage and roaming allowances"}
      </h2>
      <p className="text-sm text-muted-foreground">
        {ar
          ? "تحقق من عنوانك على خريطة المشغّل. نسب تغطية السكان لا تضمن إشارة داخل المباني أو سرعة معينة. لا نستخدم درجات تغطية تقديرية في التوصيات."
          : "Check your address on the operator’s map. Population coverage does not guarantee indoor reception or speed. Estimated coverage scores are excluded from recommendations."}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {OFFICIAL_COVERAGE.map((op) => (
          <article key={op.operator} className="rounded-xl border bg-card p-5 space-y-3">
            <h3 className="text-lg font-bold">{ar ? op.nameAr : op.operator}</h3>
            <p className="text-sm leading-7">{ar ? op.ar : op.en}</p>
            <a
              href={ar ? op.urlAr : op.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex rounded-lg bg-primary px-4 py-2 text-primary-foreground text-sm"
            >
              {ar ? "افتح خريطة المشغّل الرسمية" : "Open official operator coverage map"}
            </a>
            <a
              href={op.report}
              target="_blank"
              rel="noreferrer"
              className="block text-sm underline"
            >
              {ar ? "مصدر البيانات" : "Data source"}
            </a>
          </article>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {ar
          ? "تمت مراجعة المصادر في 24 سبتمبر 2026. الخرائط لدى المشغّلين؛ لا تتوفر لدينا بيانات جغرافية رسمية لإعادة رسمها."
          : "Sources checked 24 September 2026. Maps are hosted by the operators; official geographic datasets for redrawing them are not available here."}
      </p>
      <h3 className="font-semibold">
        {ar ? "مزايا الباقة حسب منطقة التجوال" : "Plan allowances by roaming region"}
      </h3>
      <div className="flex flex-wrap gap-2">
        {zones.map((z) => (
          <button
            type="button"
            key={z.id}
            aria-pressed={zone === z.id}
            onClick={() => setZone(z.id)}
            className={`rounded-full border px-4 py-2 text-sm ${zone === z.id ? "bg-primary text-primary-foreground" : ""}`}
          >
            {ar ? z.ar : z.en}
          </button>
        ))}
      </div>
      <p className="text-sm">
        {ar
          ? "هذه قائمة مزايا وليست خريطة إشارة. تختلف الدول والشبكات الشريكة؛ تحقق من وجهتك قبل السفر."
          : "This is an allowance list, not a signal map. Countries and partner networks vary; confirm your destination before travelling."}
      </p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {eligible.map(({ plan: p }) => (
          <li key={p.id} className="rounded-lg border p-3 text-sm">
            <bdi>
              {p.operator} {p.name}
            </bdi>
            {p.id === winnerId ? (
              <span className="ms-2 text-primary">{ar ? "الأنسب لك" : "Your match"}</span>
            ) : null}
            <p className="text-muted-foreground">
              {zone === "qatar" ? (ar ? "الشبكة المحلية" : "Home network") : roamingLabel(p)}
            </p>
          </li>
        ))}
      </ul>
      {!eligible.length && (
        <p>
          {ar
            ? "لا توجد مزايا تجوال مشمولة لهذه المنطقة في الباقات المعروضة."
            : "No listed plan includes a roaming allowance for this region."}
        </p>
      )}
    </section>
  );
}
