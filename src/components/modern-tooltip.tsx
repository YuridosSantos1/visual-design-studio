type TooltipItem = {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string;
};

export function ModernTooltip({
  active,
  payload,
  label,
  unit = "",
}: {
  active?: boolean;
  payload?: TooltipItem[];
  label?: string;
  unit?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="min-w-[152px] rounded-lg border border-border bg-card/95 px-3 py-2.5 text-xs shadow-card backdrop-blur-sm">
      <p className="mb-1.5 font-display font-semibold text-foreground">{label}</p>
      <div className="space-y-1">
        {payload.map((entry) => (
          <div
            key={String(entry.dataKey ?? entry.name)}
            className="flex items-center justify-between gap-4"
          >
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: entry.color ?? "var(--mono-2)" }}
              />
              {entry.name}
            </span>
            <span className="font-display font-semibold tabular-nums text-foreground">
              {entry.value}
              {unit ? ` ${unit}` : ""}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
