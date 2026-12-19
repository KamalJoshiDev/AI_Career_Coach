"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, FileText, Loader2, PenBox, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  createApplication,
  deleteApplication,
  updateApplication,
} from "@/actions/applications";

const COLUMNS = [
  { id: "saved", label: "Saved", color: "bg-sky" },
  { id: "applied", label: "Applied", color: "bg-butter" },
  { id: "interview", label: "Interview", color: "bg-peach" },
  { id: "offer", label: "Offer", color: "bg-mint" },
  { id: "rejected", label: "Rejected", color: "bg-muted" },
];

const NONE = "none";
const EMPTY = {
  company: "",
  role: "",
  status: "saved",
  jobUrl: "",
  notes: "",
  coverLetterId: NONE,
  resumeId: NONE,
};

export default function ApplicationBoard({ initialApplications, links }) {
  const [applications, setApplications] = useState(initialApplications);
  const [dragId, setDragId] = useState(null);
  const [overColumn, setOverColumn] = useState(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const move = async (id, status) => {
    const current = applications.find((a) => a.id === id);
    if (!current || current.status === status) return;

    const previous = applications;
    // optimistic update, reverted if the server refuses
    setApplications((list) => list.map((a) => (a.id === id ? { ...a, status } : a)));
    try {
      await updateApplication(id, { status });
    } catch (error) {
      setApplications(previous);
      toast.error(error.message || "Could not move the application");
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await createApplication({
        ...form,
        coverLetterId: form.coverLetterId === NONE ? null : form.coverLetterId,
        resumeId: form.resumeId === NONE ? null : form.resumeId,
      });
      setApplications((list) => [created, ...list]);
      setForm(EMPTY);
      setOpen(false);
      toast.success("Application added");
    } catch (error) {
      toast.error(error.message || "Could not add the application");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    const id = toDelete;
    setToDelete(null);
    try {
      await deleteApplication(id);
      setApplications((list) => list.filter((a) => a.id !== id));
      toast.success("Application deleted");
    } catch (error) {
      toast.error(error.message || "Could not delete the application");
    }
  };

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <p className="font-mono text-xs text-muted-foreground">
          {applications.length} tracked
        </p>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Add application
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {COLUMNS.map((column) => {
          const items = applications.filter((a) => a.status === column.id);
          return (
            <div
              key={column.id}
              onDragOver={(e) => {
                e.preventDefault();
                setOverColumn(column.id);
              }}
              onDragLeave={() => setOverColumn(null)}
              onDrop={() => {
                if (dragId) move(dragId, column.id);
                setDragId(null);
                setOverColumn(null);
              }}
              className={`min-h-[16rem] rounded-3xl border p-3 transition-colors ${
                overColumn === column.id ? "border-primary bg-primary/5" : "bg-card/50"
              }`}
            >
              <div className="mb-3 flex items-center gap-2 px-2">
                <span className={`h-2.5 w-2.5 rounded-full ${column.color}`} />
                <span className="font-display text-lg font-medium">{column.label}</span>
                <span className="ml-auto font-mono text-xs text-muted-foreground">
                  {items.length}
                </span>
              </div>

              <div className="space-y-3">
                {items.map((app) => (
                  <div
                    key={app.id}
                    draggable
                    onDragStart={() => setDragId(app.id)}
                    onDragEnd={() => {
                      setDragId(null);
                      setOverColumn(null);
                    }}
                    className="cursor-grab rounded-2xl border bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 active:cursor-grabbing"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{app.role}</p>
                        <p className="truncate text-sm text-muted-foreground">{app.company}</p>
                      </div>
                      <button
                        type="button"
                        aria-label="Delete application"
                        onClick={() => setToDelete(app.id)}
                        className="text-muted-foreground transition-colors hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {app.notes && (
                      <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{app.notes}</p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {app.jobUrl && (
                        <a
                          href={app.jobUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[10px] hover:border-primary"
                        >
                          <ExternalLink className="h-3 w-3" /> Job
                        </a>
                      )}
                      {app.resumeId && (
                        <Link
                          href={`/resume?id=${app.resumeId}`}
                          className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[10px] hover:border-primary"
                        >
                          <FileText className="h-3 w-3" /> Resume
                        </Link>
                      )}
                      {app.coverLetterId && (
                        <Link
                          href={`/ai-cover-letter/${app.coverLetterId}`}
                          className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[10px] hover:border-primary"
                        >
                          <PenBox className="h-3 w-3" /> Letter
                        </Link>
                      )}
                    </div>

                    {/* Mobile friendly alternative to dragging */}
                    <div className="mt-3">
                      <Select value={app.status} onValueChange={(v) => move(app.id, v)}>
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {COLUMNS.map((c) => (
                            <SelectItem key={c.id} value={c.id}>
                              Move to {c.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                ))}

                {items.length === 0 && (
                  <p className="px-2 py-6 text-center text-xs text-muted-foreground">
                    Drop a card here
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-medium">
              Add application
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="company">Company</Label>
                <Input id="company" required value={form.company} onChange={(e) => set("company")(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Input id="role" required value={form.role} onChange={(e) => set("role")(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={set("status")}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COLUMNS.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="jobUrl">Job link (optional)</Label>
              <Input id="jobUrl" placeholder="https://..." value={form.jobUrl} onChange={(e) => set("jobUrl")(e.target.value)} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Resume used</Label>
                <Select value={form.resumeId} onValueChange={set("resumeId")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>None</SelectItem>
                    {links.resumes.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Cover letter used</Label>
                <Select value={form.coverLetterId} onValueChange={set("coverLetterId")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>None</SelectItem>
                    {links.coverLetters.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.jobTitle} at {c.companyName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea id="notes" className="h-24" value={form.notes} onChange={(e) => set("notes")(e.target.value)} />
            </div>

            <Button type="submit" className="w-full" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Add application
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this application?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes it from your board. Your resume and cover letter are not deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
