import type { Operator } from "@/data/plans";
import { cn } from "@/lib/utils";

export function OperatorBadge({ operator, className }: { operator: Operator; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold text-card-foreground",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-2 rounded-full",
          operator === "Ooredoo" ? "bg-operator-ooredoo" : "bg-operator-vodafone",
        )}
      />
      {operator}
    </span>
  );
}
