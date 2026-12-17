import { Card } from "@/components/ui/card";

const chips = ["bg-peach", "bg-butter", "bg-sky", "bg-mint"];

// Small stat tile: mono label, big serif value, optional hint and extra content
export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  index = 0,
  children,
}) {
  return (
    <Card
      className="reveal group relative overflow-hidden p-6 transition-all duration-300 hover:-translate-y-1"
      style={{ animationDelay: `${0.08 + index * 0.08}s` }}
    >
      <div className="relative">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            {label}
          </span>
          {Icon && (
            <span
              className={`grid h-9 w-9 place-items-center rounded-full text-ink ${
                chips[index % chips.length]
              }`}
            >
              <Icon className="h-4 w-4" />
            </span>
          )}
        </div>
        <div className="mt-5 font-display text-4xl font-medium leading-none">
          {value}
        </div>
        {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
        {children}
      </div>
    </Card>
  );
}
