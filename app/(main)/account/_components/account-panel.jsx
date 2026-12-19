"use client";

import { useState } from "react";
import Link from "next/link";
import { Download, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteAccount, setEmailReminders } from "@/actions/account";

export default function AccountPanel({ account }) {
  const [reminders, setReminders] = useState(account.emailReminders);
  const [savingReminders, setSavingReminders] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);

  const toggleReminders = async () => {
    const next = !reminders;
    setSavingReminders(true);
    try {
      await setEmailReminders(next);
      setReminders(next);
      toast.success(next ? "Reminders turned on" : "Reminders turned off");
    } catch (error) {
      toast.error(error.message || "Could not save the setting");
    } finally {
      setSavingReminders(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteAccount(confirmText);
      window.location.href = "/";
    } catch (error) {
      toast.error(error.message || "Could not delete the account");
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <p className="eyebrow mb-1">Signed in as</p>
        <p className="font-display text-2xl font-medium">{account.name || account.email}</p>
        <p className="text-sm text-muted-foreground">{account.email}</p>
        <Link href="/profile" className="mt-3 inline-block text-sm font-medium text-primary hover:underline">
          Edit profile
        </Link>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-display text-2xl font-medium">AI usage</CardTitle>
          <CardDescription>
            {account.usage.used} of {account.usage.limit} requests used in the last hour.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={(account.usage.used / account.usage.limit) * 100} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-display text-2xl font-medium">Email reminders</CardTitle>
          <CardDescription>
            A short nudge if you have not practiced for about a week. At most one email per week.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant={reminders ? "default" : "outline"} onClick={toggleReminders} disabled={savingReminders}>
            {savingReminders && <Loader2 className="h-4 w-4 animate-spin" />}
            {reminders ? "Reminders are on" : "Reminders are off"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="font-display text-2xl font-medium">Your data</CardTitle>
          <CardDescription>
            Download a copy of everything stored about you (profile, resumes, letters, quizzes, applications), or delete it all.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <a href="/api/export" download>
            <Button variant="outline">
              <Download className="h-4 w-4" />
              Download my data
            </Button>
          </a>

          <AlertDialog onOpenChange={() => setConfirmText("")}>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="border-destructive/50 text-destructive hover:bg-destructive/10">
                <Trash2 className="h-4 w-4" />
                Delete my account
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                <AlertDialogDescription>
                  This permanently deletes your profile, resumes, cover letters, quizzes, applications and your login. It cannot be undone. Type <strong>DELETE</strong> to confirm.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <Input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder="DELETE" />
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <Button
                  variant="destructive"
                  disabled={confirmText !== "DELETE" || deleting}
                  onClick={handleDelete}
                >
                  {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Delete everything
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
}
