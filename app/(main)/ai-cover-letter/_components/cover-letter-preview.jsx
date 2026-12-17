"use client";

import { useState } from "react";
import MDEditor from "@uiw/react-md-editor";
import { useTheme } from "next-themes";
import html2pdf from "html2pdf.js/dist/html2pdf.min.js";
import { Check, Copy, Download, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { updateCoverLetter } from "@/actions/cover-letter";

const CoverLetterPreview = ({ id, content, title = "cover-letter" }) => {
  const { resolvedTheme } = useTheme();
  const [value, setValue] = useState(content ?? "");
  const [savedValue, setSavedValue] = useState(content ?? "");
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const [saving, setSaving] = useState(false);

  const hasChanges = value !== savedValue;

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateCoverLetter(id, value);
      setSavedValue(value);
      toast.success("Cover letter saved");
    } catch (error) {
      toast.error(error.message || "Failed to save cover letter");
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy to the clipboard");
    }
  };

  const handleDownload = async () => {
    setIsGenerating(true);
    try {
      await html2pdf()
        .set({
          margin: [15, 15],
          filename: `${title}.pdf`,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2 },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        })
        .from(document.getElementById("cover-letter-pdf"))
        .save();
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Could not create the PDF");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div data-color-mode={resolvedTheme === "dark" ? "dark" : "light"} className="py-4 space-y-3">
      <div className="flex flex-wrap gap-2 justify-end">
        <Button variant="outline" onClick={handleCopy}>
          {copied ? (
            <Check className="h-4 w-4 mr-2" />
          ) : (
            <Copy className="h-4 w-4 mr-2" />
          )}
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button variant="outline" onClick={handleDownload} disabled={isGenerating}>
          {isGenerating ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Download className="h-4 w-4 mr-2" />
          )}
          Download PDF
        </Button>
        <Button onClick={handleSave} disabled={!hasChanges || saving}>
          {saving ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          {hasChanges ? "Save changes" : "Saved"}
        </Button>
      </div>

      <MDEditor value={value} onChange={(v) => setValue(v ?? "")} height={700} />

      {/* Hidden copy used to create the PDF */}
      <div className="hidden">
        <div id="cover-letter-pdf" data-color-mode="light">
          <MDEditor.Markdown
            source={value}
            style={{ background: "white", color: "black" }}
          />
        </div>
      </div>
    </div>
  );
};

export default CoverLetterPreview;
