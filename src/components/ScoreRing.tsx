import { useLocalized, promoText } from "@/lib/localized";
export function ScoreRing({ score, size = 96 }: { score: number; size?: number }) {
  const { ar, lang, tr, qar, dataLabel, minutesLabel, smsLabel, contractLabel, roamingLabel } =
    useLocalized();
  const r = 42;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, score)) / 100;

  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={ar ? `درجة التطابق ${score} من 100` : `Match score ${score} out of 100`}
    >
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" strokeWidth="9" className="stroke-muted" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          className="stroke-primary"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold tabular-nums text-foreground">{score}</span>
        <span className="text-[10px] uppercase tracking-wide text-muted-foreground">
          {tr("match")}
        </span>
      </div>
    </div>
  );
}
