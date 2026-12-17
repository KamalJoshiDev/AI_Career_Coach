import { ArrowDown, BarChart3, Check } from "lucide-react";
import CtaButton from "@/components/cta-button";
import { Burst, LoopArrow, Scribble, Sparkle, Sun } from "@/components/doodles";

const bars = [38, 52, 46, 68, 61, 84, 92];

// Round badge with rotating text, links to the next section
function ScrollBadge() {
  return (
    <a
      href="#how-it-works"
      aria-label="Scroll to how it works"
      className="group absolute -top-12 left-1/2 z-10 grid h-28 w-28 -translate-x-1/2 place-items-center rounded-full bg-peach text-ink shadow-xl"
    >
      <svg viewBox="0 0 120 120" className="spin-slow absolute inset-0" aria-hidden="true">
        <defs>
          <path id="scroll-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
        </defs>
        <text
          fontSize="9.5"
          fill="currentColor"
          className="font-mono uppercase"
        >
          <textPath href="#scroll-circle" textLength="270" lengthAdjust="spacing">
            Scroll to explore • How it works •{" "}
          </textPath>
        </text>
      </svg>
      <ArrowDown className="h-6 w-6 transition-transform group-hover:translate-y-1" />
    </a>
  );
}

// Illustrative product preview: three rounded panels (no screenshot)
function ProductPreview() {
  return (
    <div className="relative mx-auto mt-24 w-full max-w-6xl">
      <ScrollBadge />

      <div className="grid gap-4 md:grid-cols-12">
        {/* Industry outlook */}
        <div className="reveal delay-4 relative overflow-hidden rounded-[2rem] border bg-card p-8 md:col-span-7">
          <div className="flex items-center justify-between">
            <span className="eyebrow">Industry outlook</span>
            <span className="rounded-full bg-chart-3/15 px-3 py-1 font-mono text-[11px] text-chart-3">
              Positive
            </span>
          </div>
          <div className="mt-6 flex items-end justify-between gap-6">
            <div>
              <p className="font-display text-6xl font-medium">+8.2%</p>
              <p className="mt-1 text-sm text-muted-foreground">projected growth this year</p>
            </div>
            <div className="flex h-28 flex-1 items-end gap-2">
              {bars.map((h, i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-full ${i === bars.length - 1 ? "bg-primary" : "bg-chart-4/70"}`}
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>
          <Burst className="float absolute -left-3 -top-3 h-12 w-12 text-chart-2" />
        </div>

        {/* ATS score */}
        <div className="reveal delay-5 relative overflow-hidden rounded-[2rem] bg-peach p-8 text-ink md:col-span-5">
          <span className="font-mono text-xs uppercase tracking-[0.2em]">ATS score</span>
          <div className="mt-5 flex items-center gap-6">
            <div
              className="score-ring grid h-28 w-28 shrink-0 place-items-center rounded-full"
              style={{ "--score": 86 }}
            >
              <div className="grid h-[88px] w-[88px] place-items-center rounded-full bg-peach">
                <span className="font-display text-4xl font-medium">86</span>
              </div>
            </div>
            <ul className="space-y-2 text-sm">
              {["Clear structure", "Strong keywords", "Add more metrics"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check className="h-4 w-4" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-6 flex items-center gap-2 text-xs">
            <BarChart3 className="h-4 w-4" />
            Resume check, optionally against a job description
          </div>
        </div>

        {/* Interview question */}
        <div className="reveal delay-6 relative overflow-hidden rounded-[2rem] bg-[#201a19] p-8 text-[#f5f1ea] md:col-span-12 md:p-10">
          <Sun className="absolute -right-6 -top-2 h-24 w-40 rotate-12 text-primary/90" />
          <div className="grid gap-8 md:grid-cols-2 md:items-center">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
                Behavioral quiz · 3 / 10
              </span>
              <p className="mt-4 font-display text-3xl font-medium leading-snug md:text-4xl">
                A teammate keeps missing deadlines. What do you do first?
              </p>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3 rounded-full bg-primary px-5 py-3.5 text-[#201a19]">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-[#201a19] font-mono text-[10px] text-primary">
                  A
                </span>
                Talk to them privately to understand the cause
              </div>
              <div className="flex items-center gap-3 rounded-full border border-[#f5f1ea]/20 px-5 py-3.5 text-[#f5f1ea]/70">
                <span className="grid h-6 w-6 place-items-center rounded-full border border-[#f5f1ea]/30 font-mono text-[10px]">
                  B
                </span>
                Tell the manager right away
              </div>
              <div className="flex items-center gap-3 rounded-full border border-[#f5f1ea]/20 px-5 py-3.5 text-[#f5f1ea]/70">
                <span className="grid h-6 w-6 place-items-center rounded-full border border-[#f5f1ea]/30 font-mono text-[10px]">
                  C
                </span>
                Quietly take over their work
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-5 text-center font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        Illustrative preview
      </p>
    </div>
  );
}

const HeroSection = () => {
  return (
    <section className="relative w-full overflow-hidden px-4 pb-20 pt-36 md:pt-44">
      {/* doodles */}
      <Sparkle className="float absolute left-[8%] top-40 hidden h-10 w-10 text-foreground md:block" />
      <Burst className="float absolute right-[12%] top-44 hidden h-12 w-12 text-chart-4 md:block" style={{ animationDelay: "-2s" }} />
      <Burst className="float absolute left-[14%] top-[27rem] hidden h-9 w-9 text-chart-2 md:block" style={{ animationDelay: "-4s" }} />
      <Sparkle className="float absolute right-[9%] top-[26rem] hidden h-10 w-10 text-chart-3 md:block" style={{ animationDelay: "-1s" }} />
      <LoopArrow className="absolute left-[2%] top-[30rem] hidden h-32 w-32 -rotate-12 text-chart-2/80 lg:block" />

      <div className="relative mx-auto max-w-5xl text-center">
        <p className="eyebrow reveal inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-card px-4 py-1.5 text-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          AI-powered career coaching
        </p>

        <h1 className="reveal delay-1 mt-8 font-display text-5xl font-medium leading-[0.98] sm:text-6xl tracking-tight text-balance md:text-8xl lg:text-[9rem]">
          Your career,
          <br />
          <span className="relative inline-block">
            coached
            <Scribble className="absolute -bottom-[0.14em] left-0 h-[0.26em] w-full text-chart-4" />
          </span>{" "}
          <span className="inline-flex h-[0.62em] w-[1.35em] -translate-y-[0.05em] items-center justify-center rounded-full bg-butter align-middle text-ink">
            <BarChart3 className="h-[0.34em] w-[0.34em]" strokeWidth={2.5} />
          </span>{" "}
          by AI.
        </h1>

        <p className="reveal delay-2 mx-auto mt-8 max-w-xl text-lg text-muted-foreground text-balance md:text-xl">
          Market insights for your industry, a resume that passes the ATS,
          cover letters written for each job, and interview practice that
          adapts to you.
        </p>

        <div className="reveal delay-3 mt-10 flex flex-wrap items-center justify-center gap-3">
          <CtaButton href="/dashboard" tone="orange">
            Get started
          </CtaButton>
          <CtaButton href="#how-it-works" tone="outline" external>
            See how it works
          </CtaButton>
        </div>
      </div>

      <ProductPreview />
    </section>
  );
};

export default HeroSection;
