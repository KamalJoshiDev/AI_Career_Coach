import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Pill button with a round arrow chip on the right.
// tone: "dark" (ink pill), "orange" (accent pill) or "outline"
const tones = {
  dark: {
    pill: "bg-foreground text-background hover:bg-foreground/90",
    chip: "bg-background text-foreground",
  },
  orange: {
    pill: "bg-primary text-primary-foreground hover:brightness-105",
    chip: "bg-background text-foreground",
  },
  outline: {
    pill: "border border-foreground/30 bg-transparent text-foreground hover:border-foreground",
    chip: "bg-foreground text-background",
  },
};

export default function CtaButton({
  href,
  tone = "dark",
  children,
  className,
  size = "lg",
  external = false,
  ...props
}) {
  const t = tones[tone];
  const classes = cn(
    "group inline-flex items-center rounded-full font-medium transition-all duration-300 hover:-translate-y-0.5",
    size === "sm" ? "h-10 gap-3 pl-5 pr-1 text-sm" : "h-14 gap-4 pl-7 pr-2 text-base",
    t.pill,
    className
  );
  const content = (
    <>
      {children}
      <span
        className={cn(
          "grid place-items-center rounded-full transition-transform duration-300 group-hover:rotate-45",
          size === "sm" ? "h-8 w-8" : "h-10 w-10",
          t.chip
        )}
      >
        <ArrowUpRight className={size === "sm" ? "h-4 w-4" : "h-5 w-5"} />
      </span>
    </>
  );

  if (external) {
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...props}>
      {content}
    </Link>
  );
}
