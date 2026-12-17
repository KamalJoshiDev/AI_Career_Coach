import React from "react";
import HeroSection from "@/components/hero";
import CtaButton from "@/components/cta-button";
import { Burst, Curl, LoopArrow, Sparkle, Sun } from "@/components/doodles";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { features } from "@/data/features";
import { faqs } from "@/data/faqs";
import { howItWorks } from "@/data/howItWorks";
import { industries } from "@/data/industries";

const specializations = industries.reduce(
  (sum, ind) => sum + ind.subIndustries.length,
  0
);

const stats = [
  { value: industries.length, label: "Industry sectors" },
  { value: specializations, label: "Specializations" },
  { value: 10, label: "Questions per quiz" },
  { value: 2, label: "Interview styles" },
];

// Each feature gets its own pastel panel (the last one is the dark panel)
const panels = [
  { bg: "bg-peach text-ink", chip: "bg-ink text-peach", span: "md:col-span-4" },
  { bg: "bg-butter text-ink", chip: "bg-ink text-butter", span: "md:col-span-2" },
  { bg: "bg-sky text-ink", chip: "bg-ink text-sky", span: "md:col-span-2" },
  { bg: "bg-[#201a19] text-[#f5f1ea]", chip: "bg-primary text-[#201a19]", span: "md:col-span-4" },
];

const starColors = ["text-primary", "text-chart-2", "text-chart-3", "text-chart-4"];
const stepColors = ["bg-peach", "bg-butter", "bg-sky", "bg-mint"];

function SectionHeading({ eyebrow, title, children }) {
  return (
    <div className="mx-auto mb-14 max-w-2xl text-center">
      <p className="eyebrow mb-4">{eyebrow}</p>
      <h2 className="font-display text-4xl font-medium tracking-tight text-balance md:text-6xl">
        {title}
      </h2>
      {children && (
        <p className="mt-4 text-muted-foreground text-balance">{children}</p>
      )}
    </div>
  );
}

export default function LandingPage() {
  const marquee = industries.map((i) => i.name);

  return (
    <>
      <HeroSection />

      {/* Industries strip */}
      <section
        aria-label="Industries covered"
        className="marquee overflow-hidden border-y border-foreground/15 bg-foreground py-5 text-background"
      >
        <div className="marquee-track flex w-max gap-10 whitespace-nowrap">
          {[...marquee, ...marquee].map((name, i) => (
            <span
              key={i}
              className="flex items-center gap-10 font-mono text-xs uppercase tracking-[0.25em]"
            >
              {name}
              <Sparkle className={`h-4 w-4 ${starColors[i % starColors.length]}`} />
            </span>
          ))}
        </div>
      </section>

      {/* Features: pastel bento */}
      <section className="relative w-full px-4 py-24 md:py-32">
        <Burst className="float absolute right-[8%] top-20 hidden h-12 w-12 text-chart-4 md:block" />
        <Curl className="absolute left-[5%] top-24 hidden h-16 w-24 text-chart-3 md:block" />
        <div className="container relative mx-auto max-w-6xl">
          <SectionHeading eyebrow="What you get" title="Four tools, one profile">
            Everything uses what you told us about your industry and skills, so
            nothing starts from a blank page.
          </SectionHeading>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              const panel = panels[index];
              return (
                <div
                  key={feature.title}
                  className={`group relative flex min-h-[19rem] flex-col justify-between overflow-hidden rounded-[2rem] p-8 transition-all duration-300 hover:-translate-y-1 ${panel.bg} ${panel.span}`}
                >
                  <div className="flex items-start justify-between">
                    <div className={`grid h-14 w-14 place-items-center rounded-full ${panel.chip}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="font-mono text-xs opacity-70">
                      0{index + 1}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-3xl font-medium leading-tight">
                      {feature.title}
                    </h3>
                    <p className="mt-3 max-w-md opacity-80">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Numbers drawn from the app itself */}
      <section className="w-full px-4 pb-24">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 overflow-hidden rounded-[2rem] border bg-card md:grid-cols-4">
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className={`p-8 text-center md:p-10 ${i > 0 ? "md:border-l" : ""} ${
                i % 2 === 1 ? "border-l md:border-l" : ""
              } ${i > 1 ? "border-t md:border-t-0" : ""}`}
            >
              <dd className="font-display text-6xl font-medium text-primary md:text-7xl">
                {stat.value}
              </dd>
              <dt className="mt-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                {stat.label}
              </dt>
            </div>
          ))}
        </dl>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="relative w-full scroll-mt-24 px-4 py-24 md:py-28">
        <LoopArrow className="absolute right-[6%] top-10 hidden h-32 w-32 rotate-12 text-chart-2/70 lg:block" />
        <div className="container mx-auto max-w-6xl">
          <SectionHeading eyebrow="How it works" title="From profile to offer, in four steps" />

          <ol className="grid grid-cols-1 gap-6 md:grid-cols-4">
            {howItWorks.map((item, index) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.title}
                  className="relative rounded-[2rem] border bg-card p-7 transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`grid h-14 w-14 place-items-center rounded-full font-display text-2xl font-medium text-ink ${stepColors[index]}`}
                    >
                      {index + 1}
                    </span>
                    <Icon className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <h3 className="mt-8 font-display text-2xl font-medium leading-tight">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="w-full px-4 py-24">
        <div className="container mx-auto max-w-3xl">
          <SectionHeading eyebrow="FAQ" title="Questions, answered" />
          <div className="rounded-[2rem] border bg-card px-6 py-2 md:px-10">
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="text-left font-display text-lg font-medium hover:no-underline">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="w-full px-4 pb-24">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-[#201a19] px-6 py-24 text-center text-[#f5f1ea]">
          <Sun className="absolute -left-4 bottom-0 h-20 w-36 -rotate-6 text-primary" />
          <Burst className="float absolute right-[10%] top-10 h-14 w-14 text-chart-4" />
          <Sparkle className="float absolute left-[14%] top-12 h-9 w-9 text-chart-2" style={{ animationDelay: "-3s" }} />
          <Sparkle className="float absolute bottom-12 right-[16%] h-8 w-8 text-chart-3" style={{ animationDelay: "-5s" }} />
          <div className="relative mx-auto max-w-2xl space-y-6">
            <h2 className="font-display text-5xl font-medium tracking-tight text-balance md:text-7xl">
              Ready for your next move?
            </h2>
            <p className="text-lg text-[#f5f1ea]/70">
              Set up your profile in two minutes and get your first industry
              insights right away.
            </p>
            <div className="pt-4">
              <CtaButton href="/dashboard" tone="orange">
                Start now
              </CtaButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
