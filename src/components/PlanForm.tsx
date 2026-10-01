import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { ContractPref, Priority, UserProfile } from "@/lib/scoring";
import { Minus, Plus } from "lucide-react";
import { useI18n, type TKey } from "@/lib/use-i18n";

const CONTRACT_OPTIONS: { value: ContractPref; key: TKey }[] = [
  { value: "monthly", key: "form.contract.monthly" },
  { value: "12", key: "form.contract.12" },
  { value: "24", key: "form.contract.24" },
  { value: "any", key: "form.contract.any" },
];

const PRIORITY_OPTIONS: { value: Priority; key: TKey; helpKey: TKey }[] = [
  { value: "cost", key: "form.priority.cost", helpKey: "form.priority.costHelp" },
  {
    value: "performance",
    key: "form.priority.performance",
    helpKey: "form.priority.performanceHelp",
  },
  { value: "coverage", key: "form.priority.coverage", helpKey: "form.priority.coverageHelp" },
];

function Segmented<T extends string>({
  legend,
  options,
  value,
  onChange,
  name,
}: {
  legend: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  name: string;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-medium text-foreground">{legend}</legend>
      <div className={cn("mt-2 grid gap-2", options.length === 3 ? "grid-cols-3" : "grid-cols-2")}>
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              "flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-3 py-2 text-center text-sm font-medium transition-colors",
              "focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-background",
              value === o.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-card-foreground hover:bg-accent hover:text-accent-foreground",
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Stepper({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-card-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function NumberWithSlider({
  id,
  label,
  suffix,
  min,
  max,
  step = 1,
  value,
  onChange,
  error,
  hint,
}: {
  id: string;
  label: string;
  suffix: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (n: number) => void;
  error?: string | undefined;
  hint?: string;
}) {
  const { t, dir } = useI18n();
  const decreaseLabel = t("form.decrease");
  const increaseLabel = t("form.increase");
  const clamped = Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
  const bump = (delta: number) => onChange(Math.min(max, Math.max(min, clamped + delta)));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Label htmlFor={id} className="text-sm font-medium">
          {label}
        </Label>
        <div className="flex items-center gap-2">
          <Input
            id={id}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            step={step}
            value={value}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
            onChange={(e) => onChange(Number(e.target.value))}
            className="h-11 w-24 text-right text-base tabular-nums"
          />
          <span className="text-sm text-muted-foreground">{suffix}</span>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <Stepper
          label={`${decreaseLabel} ${label}`}
          onClick={() => bump(-step)}
          disabled={clamped <= min}
        >
          <Minus aria-hidden="true" className="size-4" />
        </Stepper>
        <Slider
          dir={dir}
          size="lg"
          className="flex-1"
          aria-label={label}
          aria-valuetext={`${clamped} ${suffix}`}
          min={min}
          max={max}
          step={step}
          value={[clamped]}
          onValueChange={(v) => onChange(v[0] ?? min)}
        />
        <Stepper
          label={`${increaseLabel} ${label}`}
          onClick={() => bump(step)}
          disabled={clamped >= max}
        >
          <Plus aria-hidden="true" className="size-4" />
        </Stepper>
      </div>

      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-destructive">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function PlanForm({
  profile,
  onChange,
  errors,
}: {
  profile: UserProfile;
  onChange: (patch: Partial<UserProfile>) => void;
  errors: Partial<Record<keyof UserProfile, string>>;
}) {
  const { t } = useI18n();
  const helpKey = PRIORITY_OPTIONS.find((p) => p.value === profile.priority)?.helpKey;
  const priorityHelp = helpKey ? t(helpKey) : "";

  return (
    <Card className="gap-6 rounded-sm border-border p-5 shadow-card sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-card-foreground">{t("form.title")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("form.subtitle")}</p>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
        <NumberWithSlider
          id="budget"
          label={t("form.budget")}
          suffix={t("unit.qar")}
          min={30}
          max={1000}
          step={5}
          value={profile.budget}
          onChange={(budget) => onChange({ budget })}
          error={errors.budget}
          hint={t("form.budgetHint")}
        />
        <NumberWithSlider
          id="data"
          label={t("form.data")}
          suffix={t("unit.gb")}
          min={1}
          max={200}
          value={profile.dataGb}
          onChange={(dataGb) => onChange({ dataGb })}
          error={errors.dataGb}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
        <NumberWithSlider
          id="minutes"
          label={t("form.minutes")}
          suffix={t("unit.min")}
          min={0}
          max={3000}
          step={25}
          value={profile.minutes}
          onChange={(minutes) => onChange({ minutes })}
          error={errors.minutes}
        />
        <NumberWithSlider
          id="sms"
          label={t("form.sms")}
          suffix={t("unit.sms")}
          min={0}
          max={1000}
          step={10}
          value={profile.sms}
          onChange={(sms) => onChange({ sms })}
          error={errors.sms}
        />
      </div>

      <Segmented
        legend={t("form.contract")}
        name="contract"
        options={CONTRACT_OPTIONS.map(({ value, key }) => ({ value, label: t(key) }))}
        value={profile.contract}
        onChange={(contract) => onChange({ contract })}
      />

      <div className="flex items-start justify-between gap-4 rounded-sm border border-border bg-secondary/50 p-4">
        <div>
          <Label htmlFor="roaming" className="text-sm font-medium">
            {t("form.roaming")}
          </Label>
          <p className="mt-1 text-xs text-muted-foreground">{t("form.roamingHelp")}</p>
        </div>
        <Switch
          id="roaming"
          checked={profile.roaming}
          onCheckedChange={(roaming) => onChange({ roaming })}
        />
      </div>

      <div>
        <Segmented
          legend={t("form.priority")}
          name="priority"
          options={PRIORITY_OPTIONS.map(({ value, key }) => ({ value, label: t(key) }))}
          value={profile.priority}
          onChange={(priority) => onChange({ priority })}
        />
        <p className="mt-2 text-xs text-muted-foreground">{priorityHelp}</p>
      </div>

      <div className="max-w-xs">
        <Label htmlFor="current-operator">{t("form.operator")}</Label>
        <Select
          value={profile.currentOperator ?? "none"}
          onValueChange={(v) =>
            onChange(v === "none" ? { currentOperator: undefined } : { currentOperator: v })
          }
        >
          <SelectTrigger id="current-operator" className="mt-2 h-11 w-full">
            <SelectValue placeholder={t("form.none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">{t("form.none")}</SelectItem>
            <SelectItem value="Ooredoo">Ooredoo</SelectItem>
            <SelectItem value="Vodafone">Vodafone</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </Card>
  );
}
