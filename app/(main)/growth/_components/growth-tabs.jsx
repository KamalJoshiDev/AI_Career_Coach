"use client";

import { useState } from "react";
import { Check, Copy, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  generateLearningPlan,
  reviewLinkedIn,
  salaryNegotiation,
} from "@/actions/growth";

function CopyButton({ text, label = "Copy" }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          toast.error("Could not copy");
        }
      }}
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? "Copied" : label}
    </Button>
  );
}

function List({ title, items }) {
  if (!items?.length) return null;
  return (
    <div>
      <p className="eyebrow mb-2">{title}</p>
      <ul className="space-y-1.5 text-sm text-muted-foreground">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------- Learning plan ----------
function LearningPlan({ data }) {
  const [plan, setPlan] = useState(data.plan);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      setPlan(await generateLearningPlan());
    } catch (error) {
      toast.error(error.message || "Could not create a plan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-2xl font-medium">Your skill gap</CardTitle>
          <CardDescription>
            Your skills compared with what your industry asks for (from the Industry Insights page).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div>
            <p className="eyebrow mb-2">Missing ({data.missing.length})</p>
            <div className="flex flex-wrap gap-2">
              {data.missing.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  You cover everything on the list. Nice work.
                </p>
              )}
              {data.missing.map((s) => (
                <Badge key={s} className="bg-peach text-ink hover:bg-peach">{s}</Badge>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow mb-2">You already have ({data.matched.length})</p>
            <div className="flex flex-wrap gap-2">
              {data.matched.map((s) => (
                <Badge key={s} variant="secondary">{s}</Badge>
              ))}
              {data.matched.length === 0 && (
                <p className="text-sm text-muted-foreground">No overlap yet.</p>
              )}
            </div>
          </div>
          <Button onClick={generate} disabled={loading || data.missing.length === 0}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {plan ? "Create a new plan" : "Create a 4-week plan"}
          </Button>
        </CardContent>
      </Card>

      {plan && (
        <div className="space-y-4">
          <div className="px-2">
            <p className="eyebrow mb-1">Plan for {plan.gaps?.join(", ")}</p>
            <p className="text-muted-foreground">{plan.summary}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {plan.weeks.map((w, i) => (
              <Card key={w.week} className="p-6">
                <div className="flex items-center gap-3">
                  <span
                    className={`grid h-10 w-10 place-items-center rounded-full font-display text-lg text-ink ${
                      ["bg-peach", "bg-butter", "bg-sky", "bg-mint"][i % 4]
                    }`}
                  >
                    {w.week}
                  </span>
                  <h3 className="font-display text-xl font-medium">{w.focus}</h3>
                </div>
                <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
                  {w.tasks.map((t, j) => (
                    <li key={j}>{t}</li>
                  ))}
                </ul>
                {w.resources?.length > 0 && (
                  <p className="mt-4 font-mono text-[11px] text-muted-foreground">
                    Resources: {w.resources.join(" · ")}
                  </p>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- LinkedIn review ----------
function LinkedInReview() {
  const [form, setForm] = useState({ headline: "", about: "", targetRole: "" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      setResult(await reviewLinkedIn(form));
    } catch (error) {
      toast.error(error.message || "Could not review your profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-2xl font-medium">LinkedIn review</CardTitle>
          <CardDescription>Paste your headline and About section to get rewrites.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="headline">Current headline</Label>
                <Input id="headline" maxLength={220} value={form.headline} onChange={set("headline")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="targetRole">Target role (optional)</Label>
                <Input id="targetRole" maxLength={100} value={form.targetRole} onChange={set("targetRole")} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="about">About section</Label>
              <Textarea id="about" className="h-40" maxLength={2600} value={form.about} onChange={set("about")} />
            </div>
            <Button type="submit" disabled={loading || form.about.trim().length < 40}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Review my profile
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <Card className="space-y-6 p-6">
          <div>
            <p className="eyebrow mb-2">Headline options</p>
            <ul className="space-y-2">
              {result.headlines.map((h, i) => (
                <li key={i} className="flex items-start justify-between gap-3 rounded-2xl border p-3 text-sm">
                  {h}
                  <CopyButton text={h} />
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="eyebrow">Rewritten About</p>
              <CopyButton text={result.about} />
            </div>
            <p className="whitespace-pre-wrap rounded-2xl border bg-background/30 p-4 text-sm">{result.about}</p>
          </div>
          <List title="Improvements" items={result.improvements} />
          {result.keywords.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {result.keywords.map((k) => (
                <Badge key={k} variant="outline">{k}</Badge>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

// ---------- Salary negotiation ----------
function Negotiation() {
  const [form, setForm] = useState({ role: "", offer: "", location: "", years: "" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      setResult(await salaryNegotiation(form));
    } catch (error) {
      toast.error(error.message || "Could not prepare your negotiation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-2xl font-medium">Salary negotiation</CardTitle>
          <CardDescription>
            Uses your industry&apos;s salary data (an estimate) to prepare what to say.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="role">Role offered</Label>
                <Input id="role" required maxLength={100} value={form.role} onChange={set("role")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="offer">Offered salary</Label>
                <Input id="offer" required maxLength={40} placeholder="e.g. $70,000 / year" value={form.offer} onChange={set("offer")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location (optional)</Label>
                <Input id="location" maxLength={80} value={form.location} onChange={set("location")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="years">Years of experience (optional)</Label>
                <Input id="years" type="number" min="0" max="50" value={form.years} onChange={set("years")} />
              </div>
            </div>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Prepare my negotiation
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <Card className="space-y-6 p-6">
          <div>
            <p className="eyebrow mb-1">Target range</p>
            <p className="font-display text-2xl font-medium">{result.targetRange}</p>
          </div>
          <List title="Talking points" items={result.talkingPoints} />
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="eyebrow">What to say</p>
              <CopyButton text={result.script} />
            </div>
            <p className="whitespace-pre-wrap rounded-2xl border bg-background/30 p-4 text-sm">{result.script}</p>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="eyebrow">Counter-offer email</p>
              <CopyButton text={result.counterOfferEmail} />
            </div>
            <p className="whitespace-pre-wrap rounded-2xl border bg-background/30 p-4 text-sm">{result.counterOfferEmail}</p>
          </div>
        </Card>
      )}
    </div>
  );
}

export default function GrowthTabs({ data }) {
  return (
    <Tabs defaultValue="plan" className="space-y-4">
      <TabsList>
        <TabsTrigger value="plan">Learning plan</TabsTrigger>
        <TabsTrigger value="linkedin">LinkedIn review</TabsTrigger>
        <TabsTrigger value="salary">Salary negotiation</TabsTrigger>
      </TabsList>
      <TabsContent value="plan">
        <LearningPlan data={data} />
      </TabsContent>
      <TabsContent value="linkedin">
        <LinkedInReview />
      </TabsContent>
      <TabsContent value="salary">
        <Negotiation />
      </TabsContent>
    </Tabs>
  );
}
