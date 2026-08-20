"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, FilePlus2, ListRestart, Pencil, Sparkles } from "lucide-react";
import { Project } from "@/lib/types";
import { useStore } from "@/lib/store";
import { summarizeProjectForCheckIn } from "@/lib/ai/context";
import { parseFeedbackCsv } from "@/lib/ai/feedback";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PrivacyNotice } from "@/components/shared/privacy-notice";
import { ReadinessMeter } from "@/components/shared/readiness-meter";
import { FileUploadPanel } from "@/components/shared/file-upload-panel";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/input";

export function CheckInPanel({ project }: { project: Project }) {
  const router = useRouter();
  const startSession = useStore((s) => s.startSession);
  const addFeedbackRecords = useStore((s) => s.addFeedbackRecords);
  const [showUpload, setShowUpload] = useState(false);
  const [newWorkstreamText, setNewWorkstreamText] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const summary = summarizeProjectForCheckIn(project);
  const lastSession = project.sessions[project.sessions.length - 1];
  const hasHistory = project.sessions.length > 0;

  function continueSession() {
    startSession(project.id, {
      summaryOfObjective: lastSession?.summaryOfObjective || "Continued session",
      newNotes: [],
      newFileIds: [],
      openQuestionsAtStart: summary.openQuestions,
    });
    router.push(`/project/${project.id}/workspace`);
  }

  function startNewWorkstream() {
    startSession(project.id, {
      summaryOfObjective: newWorkstreamText.trim() || "New workstream",
      newNotes: [],
      newFileIds: [],
      openQuestionsAtStart: summary.openQuestions,
    });
    setDialogOpen(false);
    router.push(`/project/${project.id}/workspace`);
  }

  function handleImportFeedback(csv: string) {
    const records = parseFeedbackCsv(csv);
    if (records.length > 0) addFeedbackRecords(project.id, records);
  }

  return (
    <main id="main-content" className="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-4 py-10 sm:px-6">
      <div className="flex items-center gap-2 text-accent">
        <Sparkles className="h-4 w-4" />
        <span className="text-sm font-semibold uppercase tracking-wide">Project context check-in</span>
      </div>

      <div>
        <h1 className="text-xl font-semibold text-ink">
          Welcome back to {project.brief.projectName || "your project"}
        </h1>
        <p className="text-sm text-ink-muted">
          {hasHistory
            ? "Quick check before we start - confirm this still reflects reality, or make a change."
            : "Here's what's on file so far. Confirm it looks right before jumping into the workspace."}
        </p>
      </div>

      <PrivacyNotice compact />

      <Card>
        <CardHeader>
          <CardTitle>Current objective and audience</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          <SummaryField label="Objective" value={summary.objective} />
          <SummaryField label="Audience" value={summary.audience} />
          <SummaryField label="Stage" value={<Badge variant="outline">{summary.stage}</Badge>} />
          <SummaryField label="Constraints" value={summary.constraints} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Context readiness</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <ReadinessMeter report={summary.readiness} />
          {summary.openQuestions.length > 0 && (
            <div>
              <p className="text-xs font-medium text-ink-muted">Open questions</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-sm text-ink-muted">
                {summary.openQuestions.slice(0, 4).map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Since last session</CardTitle>
        </CardHeader>
        <CardContent>
          {lastSession && lastSession.newNotes.length > 0 ? (
            <ul className="list-disc space-y-0.5 pl-4 text-sm text-ink-muted">
              {lastSession.newNotes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-muted">
              {lastSession ? lastSession.summaryOfObjective : "This is the first session for this project."}
            </p>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setShowUpload((v) => !v)}
          className="flex w-fit items-center gap-1.5 text-sm font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
        >
          <FilePlus2 className="h-4 w-4" />
          {showUpload ? "Hide file and note intake" : "Add files or notes for this session"}
        </button>
        {showUpload && (
          <Card>
            <CardContent className="pt-6">
              <FileUploadPanel projectId={project.id} onImportFeedback={handleImportFeedback} />
            </CardContent>
          </Card>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push(`/project/${project.id}/onboarding`)}>
            <Pencil className="h-4 w-4" /> Update project context
          </Button>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost">
                <ListRestart className="h-4 w-4" /> Start a new workstream
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Start a new workstream</DialogTitle>
              </DialogHeader>
              <p className="mb-2 text-sm text-ink-muted">
                Describe the focus of this new workstream. It will be recorded as a new session on this project.
              </p>
              <Textarea
                rows={3}
                placeholder="e.g. Explore redesigning the delivery slot picker"
                value={newWorkstreamText}
                onChange={(e) => setNewWorkstreamText(e.target.value)}
              />
              <DialogFooter>
                <Button variant="ghost" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={startNewWorkstream} disabled={!newWorkstreamText.trim()}>
                  Start workstream
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
        <Button variant="primary" size="lg" onClick={continueSession}>
          Continue with current context <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </main>
  );
}

function SummaryField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium text-ink-muted">{label}</p>
      <div className="text-sm text-ink">{value}</div>
    </div>
  );
}
