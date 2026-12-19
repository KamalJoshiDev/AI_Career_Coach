"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  Download,
  Edit,
  Loader2,
  Monitor,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import MDEditor from "@uiw/react-md-editor";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  saveResume,
  deleteResume,
  scoreResume,
  tailorResume,
  importResumeFromPdf,
} from "@/actions/resume";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, FileUp, Plus, Sparkles, Trash2, Wand2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { EntryForm } from "./entry-form";
import useFetch from "@/hooks/use-fetch";
import { useUser } from "@clerk/nextjs";
import { entriesToMarkdown } from "@/app/lib/helper";
import { resumeSchema } from "@/app/lib/schema";
import html2pdf from "html2pdf.js/dist/html2pdf.min.js";

const EMPTY_FORM = {
  contactInfo: {},
  summary: "",
  skills: "",
  experience: [],
  education: [],
  projects: [],
};

function parseFeedback(resume) {
  if (!resume?.feedback) return null;
  try {
    return JSON.parse(resume.feedback);
  } catch {
    return null;
  }
}

export default function ResumeBuilder({ resumes = [], resume = null }) {
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const initialContent = resume?.content;
  const initialFormData = resume?.formData;
  const [name, setName] = useState(resume?.name ?? "My Resume");
  const [jobDescription, setJobDescription] = useState("");
  const [ats, setAts] = useState(parseFeedback(resume));
  const [isScoring, setIsScoring] = useState(false);
  const [template, setTemplate] = useState("classic");
  const [tailorJob, setTailorJob] = useState("");
  const [isTailoring, setIsTailoring] = useState(false);
  const [tailored, setTailored] = useState(null);
  const [isImporting, setIsImporting] = useState(false);
  const [activeTab, setActiveTab] = useState("edit");
  const [previewContent, setPreviewContent] = useState(initialContent);
  const { user } = useUser();
  const [resumeMode, setResumeMode] = useState("preview");

  const {
    control,
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(resumeSchema),
    // Restore the saved form fields (if any)
    defaultValues: { ...EMPTY_FORM, ...(initialFormData ?? {}) },
  });

  const {
    loading: isSaving,
    fn: saveResumeFn,
    data: saveResult,
    error: saveError,
  } = useFetch(saveResume);

  // Watch form fields for preview updates
  const formValues = watch();

  useEffect(() => {
    if (initialContent) setActiveTab("preview");
  }, [initialContent]);

  // Update preview content when form values change
  useEffect(() => {
    // Only rebuild the Markdown once the form was actually changed, so opening
    // the form tab does not overwrite hand-edited Markdown
    if (activeTab === "edit" && (isDirty || !initialContent)) {
      const newContent = getCombinedContent();
      setPreviewContent(newContent ? newContent : initialContent);
    }
    // getCombinedContent is rebuilt on every render, so it is left out on purpose
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formValues, activeTab]);

  // Handle save result
  useEffect(() => {
    if (saveResult && !isSaving) {
      toast.success("Resume saved successfully!");
      // A newly created resume moves to its own address
      if (!resume?.id) router.replace(`/resume?id=${saveResult.id}`);
    }
    if (saveError) {
      toast.error(saveError.message || "Failed to save resume");
    }
  }, [saveResult, saveError, isSaving, resume?.id, router]);

  const getContactMarkdown = (values = formValues) => {
    const { contactInfo } = values;
    const parts = [];
    if (contactInfo.email) parts.push(`📧 ${contactInfo.email}`);
    if (contactInfo.mobile) parts.push(`📱 ${contactInfo.mobile}`);
    if (contactInfo.linkedin)
      parts.push(`💼 [LinkedIn](${contactInfo.linkedin})`);
    if (contactInfo.twitter) parts.push(`🐦 [Twitter](${contactInfo.twitter})`);

    return parts.length > 0
      ? `## <div align="center">${user?.fullName ?? ""}</div>
        \n\n<div align="center">\n\n${parts.join(" | ")}\n\n</div>`
      : "";
  };

  const getCombinedContent = (values = formValues) => {
    const { summary, skills, experience, education, projects } = values;
    return [
      getContactMarkdown(values),
      summary && `## Professional Summary\n\n${summary}`,
      skills && `## Skills\n\n${skills}`,
      entriesToMarkdown(experience, "Work Experience"),
      entriesToMarkdown(education, "Education"),
      entriesToMarkdown(projects, "Projects"),
    ]
      .filter(Boolean)
      .join("\n\n");
  };

  const [isGenerating, setIsGenerating] = useState(false);

  const handleDelete = async () => {
    try {
      await deleteResume(resume.id);
      toast.success("Resume deleted");
      router.replace("/resume");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Failed to delete resume");
    }
  };

  const handleScore = async () => {
    setIsScoring(true);
    try {
      const result = await scoreResume({
        id: resume?.id,
        content: previewContent,
        jobDescription,
      });
      setAts(result);
    } catch (error) {
      toast.error(error.message || "Failed to check the resume");
    } finally {
      setIsScoring(false);
    }
  };

  const handleTailor = async () => {
    setIsTailoring(true);
    try {
      const result = await tailorResume({
        content: previewContent,
        jobDescription: tailorJob,
      });
      setTailored(result);
    } catch (error) {
      toast.error(error.message || "Could not tailor the resume");
    } finally {
      setIsTailoring(false);
    }
  };

  const applyTailored = () => {
    setPreviewContent(tailored.content);
    setActiveTab("preview");
    setTailored(null);
    toast.success("Applied. Review it, then press Save.");
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setIsImporting(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const imported = await importResumeFromPdf(body);
      // fill the form and the Markdown from the imported data
      reset(imported, { keepDefaultValues: false });
      setPreviewContent(getCombinedContent(imported));
      setActiveTab("edit");
      toast.success("Imported. Please check every section, then press Save.");
    } catch (error) {
      toast.error(error.message || "Could not read the PDF");
    } finally {
      setIsImporting(false);
    }
  };

  const generatePDF = async () => {
    setIsGenerating(true);
    try {
      const element = document.getElementById("resume-pdf");
      const opt = {
        margin: [15, 15],
        filename: `${name.trim() || "resume"}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      };

      await html2pdf().set(opt).from(element).save();
    } catch (error) {
      console.error("PDF generation error:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      const formattedContent = previewContent
        .replace(/\n/g, "\n") // Normalize newlines
        .replace(/\n\s*\n/g, "\n\n") // Normalize multiple newlines to double newlines
        .trim();

      console.log(previewContent, formattedContent);
      await saveResumeFn({
        id: resume?.id,
        name,
        content: previewContent,
        formData: data,
      });
    } catch (error) {
      console.error("Save error:", error);
    }
  };

  return (
    <div data-color-mode={resolvedTheme === "dark" ? "dark" : "light"} className="space-y-4">
      {/* Resume switcher */}
      <div className="flex flex-wrap items-center gap-2">
        {resumes.map((r) => (
          <Link key={r.id} href={`/resume?id=${r.id}`}>
            <Button
              size="sm"
              variant={r.id === resume?.id ? "default" : "outline"}
            >
              {r.name}
            </Button>
          </Link>
        ))}
        <Link href="/resume?new=1">
          <Button size="sm" variant={resume ? "ghost" : "default"}>
            <Plus className="h-4 w-4" />
            New resume
          </Button>
        </Link>
      </div>

      <div className="reveal flex flex-col justify-between gap-4 pt-2 md:flex-row md:items-end">
        <div>
          <p className="eyebrow mb-3">Documents</p>
          <h1 className="gradient-title text-4xl leading-[1.05] md:text-5xl lg:text-6xl">
            Resume Builder
          </h1>
        </div>
        <div className="space-x-2 flex flex-wrap items-center justify-end gap-y-2">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={60}
            aria-label="Resume name"
            className="w-44 inline-block"
          />
          {resume?.id && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Delete resume">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this resume?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This permanently deletes &quot;{resume.name}&quot;. This
                    action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDelete}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
          <Button
            variant="destructive"
            onClick={handleSubmit(onSubmit)}
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save
              </>
            )}
          </Button>
          <Button onClick={generatePDF} disabled={isGenerating}>
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating PDF...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Download PDF
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Import and PDF template */}
      <div className="flex flex-wrap items-center gap-3">
        <label className="inline-flex">
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={handleImport}
            disabled={isImporting}
          />
          <span
            className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-foreground/25 px-5 text-sm font-medium transition-all hover:border-foreground hover:bg-accent ${
              isImporting ? "pointer-events-none opacity-60" : ""
            }`}
          >
            {isImporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileUp className="h-4 w-4" />
            )}
            Import from PDF
          </span>
        </label>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            PDF template
          </span>
          <Select value={template} onValueChange={setTemplate}>
            <SelectTrigger className="h-10 w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="classic">Classic</SelectItem>
              <SelectItem value="modern">Modern</SelectItem>
              <SelectItem value="compact">Compact</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="edit">Form</TabsTrigger>
          <TabsTrigger value="preview">Markdown</TabsTrigger>
        </TabsList>

        <TabsContent value="edit">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Contact Information */}
            <div className="space-y-4">
              <h3 className="font-display text-xl font-medium">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 border rounded-2xl bg-muted/30">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <Input
                    {...register("contactInfo.email")}
                    type="email"
                    placeholder="your@email.com"
                    error={errors.contactInfo?.email}
                  />
                  {errors.contactInfo?.email && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.email.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Mobile Number</label>
                  <Input
                    {...register("contactInfo.mobile")}
                    type="tel"
                    placeholder="+1 234 567 8900"
                  />
                  {errors.contactInfo?.mobile && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.mobile.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">LinkedIn URL</label>
                  <Input
                    {...register("contactInfo.linkedin")}
                    type="url"
                    placeholder="https://linkedin.com/in/your-profile"
                  />
                  {errors.contactInfo?.linkedin && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.linkedin.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Twitter/X Profile
                  </label>
                  <Input
                    {...register("contactInfo.twitter")}
                    type="url"
                    placeholder="https://twitter.com/your-handle"
                  />
                  {errors.contactInfo?.twitter && (
                    <p className="text-sm text-red-500">
                      {errors.contactInfo.twitter.message}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Summary */}
            <div className="space-y-4">
              <h3 className="font-display text-xl font-medium">Professional Summary</h3>
              <Controller
                name="summary"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    className="h-32"
                    placeholder="Write a compelling professional summary..."
                    error={errors.summary}
                  />
                )}
              />
              {errors.summary && (
                <p className="text-sm text-red-500">{errors.summary.message}</p>
              )}
            </div>

            {/* Skills */}
            <div className="space-y-4">
              <h3 className="font-display text-xl font-medium">Skills</h3>
              <Controller
                name="skills"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    className="h-32"
                    placeholder="List your key skills..."
                    error={errors.skills}
                  />
                )}
              />
              {errors.skills && (
                <p className="text-sm text-red-500">{errors.skills.message}</p>
              )}
            </div>

            {/* Experience */}
            <div className="space-y-4">
              <h3 className="font-display text-xl font-medium">Work Experience</h3>
              <Controller
                name="experience"
                control={control}
                render={({ field }) => (
                  <EntryForm
                    type="Experience"
                    entries={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.experience && (
                <p className="text-sm text-red-500">
                  {errors.experience.message}
                </p>
              )}
            </div>

            {/* Education */}
            <div className="space-y-4">
              <h3 className="font-display text-xl font-medium">Education</h3>
              <Controller
                name="education"
                control={control}
                render={({ field }) => (
                  <EntryForm
                    type="Education"
                    entries={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.education && (
                <p className="text-sm text-red-500">
                  {errors.education.message}
                </p>
              )}
            </div>

            {/* Projects */}
            <div className="space-y-4">
              <h3 className="font-display text-xl font-medium">Projects</h3>
              <Controller
                name="projects"
                control={control}
                render={({ field }) => (
                  <EntryForm
                    type="Project"
                    entries={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              {errors.projects && (
                <p className="text-sm text-red-500">
                  {errors.projects.message}
                </p>
              )}
            </div>
          </form>
        </TabsContent>

        <TabsContent value="preview">
          {activeTab === "preview" && (
            <Button
              variant="link"
              type="button"
              className="mb-2"
              onClick={() =>
                setResumeMode(resumeMode === "preview" ? "edit" : "preview")
              }
            >
              {resumeMode === "preview" ? (
                <>
                  <Edit className="h-4 w-4" />
                  Edit Resume
                </>
              ) : (
                <>
                  <Monitor className="h-4 w-4" />
                  Show Preview
                </>
              )}
            </Button>
          )}

          {activeTab === "preview" && resumeMode !== "preview" && (
            <div className="flex p-3 gap-2 items-center border-2 border-yellow-600 text-yellow-600 rounded mb-2">
              <AlertTriangle className="h-5 w-5" />
              <span className="text-sm">
                You will lose editied markdown if you update the form data.
              </span>
            </div>
          )}
          <div className="overflow-hidden rounded-2xl border">
            <MDEditor
              value={previewContent}
              onChange={setPreviewContent}
              height={800}
              preview={resumeMode}
            />
          </div>
          <div className="hidden">
            <div
              id="resume-pdf"
              data-color-mode="light"
              className={`resume-tpl resume-tpl-${template}`}
            >
              <MDEditor.Markdown
                source={previewContent}
                style={{
                  background: "white",
                  color: "black",
                }}
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* ATS check */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-display text-2xl font-medium">
            <Sparkles className="h-5 w-5" />
            ATS score
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            className="h-24"
            placeholder="Optional: paste a job description to also check how well your resume matches it"
          />
          <Button
            type="button"
            onClick={handleScore}
            disabled={isScoring || !previewContent}
          >
            {isScoring ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Checking...
              </>
            ) : (
              "Check my resume"
            )}
          </Button>

          {ats && (
            <div className="space-y-4">
              <div>
                <div className="text-3xl font-bold">{Math.round(ats.score)}/100</div>
                <Progress value={ats.score} className="w-full" />
              </div>
              {[
                ["Strengths", ats.strengths],
                ["How to improve", ats.improvements],
                ["Missing keywords", ats.missingKeywords],
              ].map(
                ([title, items]) =>
                  items?.length > 0 && (
                    <div key={title}>
                      <p className="font-medium">{title}</p>
                      <ul className="list-disc pl-5 text-sm text-muted-foreground">
                        {items.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tailor to a job */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-display text-2xl font-medium">
            <Wand2 className="h-5 w-5" />
            Tailor to a job
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Paste a job description. The AI rewords your resume to match it, without inventing
            anything. You review the result before it replaces your text.
          </p>
          <Textarea
            value={tailorJob}
            onChange={(e) => setTailorJob(e.target.value)}
            className="h-28"
            placeholder="Paste the job description here"
          />
          <Button
            type="button"
            onClick={handleTailor}
            disabled={isTailoring || !previewContent || tailorJob.trim().length < 40}
          >
            {isTailoring ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Tailoring...
              </>
            ) : (
              "Tailor my resume"
            )}
          </Button>

          {tailored && (
            <div className="space-y-4 rounded-2xl border border-primary/30 bg-primary/5 p-5">
              {tailored.changes.length > 0 && (
                <div>
                  <p className="eyebrow mb-2">What changed</p>
                  <ul className="space-y-1.5 text-sm text-muted-foreground">
                    {tailored.changes.map((c, i) => (
                      <li key={i} className="flex gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {tailored.keywordsAdded.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {tailored.keywordsAdded.map((k) => (
                    <span key={k} className="rounded-full border px-2.5 py-0.5 font-mono text-[11px]">
                      {k}
                    </span>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <Button type="button" onClick={applyTailored}>
                  Use tailored version
                </Button>
                <Button type="button" variant="outline" onClick={() => setTailored(null)}>
                  Discard
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
