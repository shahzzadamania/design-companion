"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, RotateCcw, Sparkles, Trash2 } from "lucide-react";
import { Project } from "@/lib/types";
import { EMPTY_ARRAY, useStore } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PrivacyNotice } from "@/components/shared/privacy-notice";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";

export function SettingsView({ project }: { project: Project }) {
  const router = useRouter();
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const resetAllData = useStore((s) => s.resetAllData);
  const deleteProject = useStore((s) => s.deleteProject);
  const chatHistory = useStore((s) => s.chatHistory[project.id] ?? EMPTY_ARRAY);
  const artifacts = useStore((s) => s.artifacts[project.id] ?? EMPTY_ARRAY);
  const feedbackRecords = useStore((s) => s.feedbackRecords[project.id] ?? EMPTY_ARRAY);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function exportProject() {
    const payload = { project, chatHistory, artifacts, feedbackRecords, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(project.brief.projectName || "design-companion-project").replace(/\s+/g, "-").toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function handleResetAll() {
    resetAllData();
    router.push("/");
  }

  function handleDeleteProject() {
    deleteProject(project.id);
    router.push("/");
  }

  return (
    <main id="main-content" className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div>
        <h1 className="text-xl font-semibold text-ink">Settings</h1>
        <p className="text-sm text-ink-muted">Prototype configuration and data controls for {project.brief.projectName || "this project"}.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" /> AI provider mode
          </CardTitle>
          <CardDescription>
            Choose between deterministic mock responses, a local model running on this machine via Ollama, a free
            cloud model via Groq, or live Anthropic-backed responses. Anthropic and Groq mode each require an API key
            set as a server environment variable - never exposed to the browser. Local mode requires Ollama running on
            this machine and never leaves it. If a live mode is unavailable, requests automatically fall back to mock.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 rounded-lg border border-line bg-surface p-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="AI provider mode">
            {(
              [
                { value: "mock", label: "Mock" },
                { value: "local", label: "Local (Ollama)" },
                { value: "groq", label: "Groq (cloud)" },
                { value: "anthropic", label: "Live (Anthropic)" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={settings.aiProvider === opt.value}
                onClick={() => setSettings({ aiProvider: opt.value })}
                className={`rounded-pill border px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition-colors ${
                  settings.aiProvider === opt.value
                    ? "border-transparent bg-accent text-accent-ink"
                    : "border-line-light text-ink-muted hover:bg-surface-2"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div>
            <Badge variant={settings.aiProvider === "mock" ? "outline" : "emerald"}>
              {settings.aiProvider === "anthropic"
                ? "Live mode requested"
                : settings.aiProvider === "local"
                  ? "Local mode requested"
                  : settings.aiProvider === "groq"
                    ? "Groq mode requested"
                    : "Mock mode"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data handling notice</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <PrivacyNotice />
          <p className="text-xs text-ink-muted">
            All project data, chat history, saved outputs, and feedback records are stored only in this browser&apos;s
            local storage. Nothing is sent to a server except the content of a single request when generating an AI
            response, and only to the provider configured above. There is no analytics tracking and no connection to
            production, CRM, cloud drive, or messaging systems in this prototype.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Export project data</CardTitle>
          <CardDescription>Download this project&apos;s brief, knowledge base, chat history, saved outputs, and feedback records as JSON.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={exportProject}>
            <Download className="h-4 w-4" /> Export as JSON
          </Button>
        </CardContent>
      </Card>

      <Card className="border-negative/30">
        <CardHeader>
          <CardTitle className="text-negative">Danger zone</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 rounded-lg border border-negative/20 bg-negative/12 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-negative">Delete this project</p>
              <p className="text-xs text-negative">Removes this project and all of its local data. Cannot be undone.</p>
            </div>
            <Button variant="destructive" size="sm" onClick={() => setConfirmingDelete(true)}>
              <Trash2 className="h-3.5 w-3.5" /> Delete project
            </Button>
          </div>
          <div className="flex flex-col gap-2 rounded-lg border border-negative/20 bg-negative/12 p-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-negative">Reset all local prototype data</p>
              <p className="text-xs text-negative">Removes every project, including the demo project. Cannot be undone.</p>
            </div>
            <Button variant="destructive" size="sm" onClick={() => setConfirmingReset(true)}>
              <RotateCcw className="h-3.5 w-3.5" /> Reset everything
            </Button>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        title="Delete this project?"
        description={`"${project.brief.projectName || "This project"}" and all of its local data will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete project"
        onConfirm={handleDeleteProject}
      />
      <ConfirmDialog
        open={confirmingReset}
        onOpenChange={setConfirmingReset}
        title="Reset all local prototype data?"
        description="Every project, including the demo project, and all of their chat history, saved outputs, and feedback records will be permanently removed from this browser. This cannot be undone."
        confirmLabel="Reset everything"
        onConfirm={handleResetAll}
      />
    </main>
  );
}
