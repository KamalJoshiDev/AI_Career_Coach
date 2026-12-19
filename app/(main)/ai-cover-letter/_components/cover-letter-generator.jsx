"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { saveGeneratedCoverLetter } from "@/actions/cover-letter";
import ReactMarkdown from "react-markdown";
import { coverLetterSchema } from "@/app/lib/schema";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CoverLetterGenerator() {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(coverLetterSchema),
  });

  const [generating, setGenerating] = useState(false);
  const [draft, setDraft] = useState("");

  // The letter streams in word by word, then is saved when it is complete
  const onSubmit = async (data) => {
    setGenerating(true);
    setDraft("");
    try {
      const response = await fetch("/api/cover-letter/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok || !response.body) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || "Failed to generate cover letter");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let text = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += decoder.decode(value, { stream: true });
        setDraft(text);
      }

      const saved = await saveGeneratedCoverLetter({ ...data, content: text });
      toast.success("Cover letter generated successfully!");
      reset();
      router.push(`/ai-cover-letter/${saved.id}`);
    } catch (error) {
      toast.error(error.message || "Failed to generate cover letter");
      setGenerating(false);
    }
  };

  return (
    <div className="reveal delay-1 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-display text-2xl font-medium">Job details</CardTitle>
          <CardDescription>
            Provide information about the position you&apos;re applying for
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Form fields remain the same */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name</Label>
                <Input
                  id="companyName"
                  placeholder="Enter company name"
                  {...register("companyName")}
                />
                {errors.companyName && (
                  <p className="text-sm text-red-500">
                    {errors.companyName.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="jobTitle">Job Title</Label>
                <Input
                  id="jobTitle"
                  placeholder="Enter job title"
                  {...register("jobTitle")}
                />
                {errors.jobTitle && (
                  <p className="text-sm text-red-500">
                    {errors.jobTitle.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="jobDescription">Job Description</Label>
              <Textarea
                id="jobDescription"
                placeholder="Paste the job description here"
                className="h-32"
                {...register("jobDescription")}
              />
              {errors.jobDescription && (
                <p className="text-sm text-red-500">
                  {errors.jobDescription.message}
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={generating}>
                {generating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  "Generate Cover Letter"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {draft && (
        <Card>
          <CardHeader>
            <CardTitle className="font-display text-2xl font-medium">Your letter</CardTitle>
            <CardDescription>Writing it now. It is saved automatically when finished.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm leading-relaxed [&_h1]:font-display [&_h1]:text-2xl [&_h2]:font-display [&_h2]:text-xl">
              <ReactMarkdown>{draft}</ReactMarkdown>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
