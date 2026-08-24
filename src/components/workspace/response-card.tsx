"use client";

import { useState, type ReactNode } from "react";
import { AlertTriangle, Bookmark, BookmarkCheck, Check, Copy, Pencil, RefreshCw, Sparkles } from "lucide-react";
import { StructuredResponse } from "@/lib/types";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { AiDraftLabel, ConfidenceBadge } from "@/components/shared/badges";
import { LayoutBrainstormView } from "./layout-concepts";
import { UiCopyView } from "./copy-variations";
import { FeedbackSynthesisView } from "./feedback-synthesis-view";
import { KB_SECTION_LABELS } from "@/lib/types";
import { ContextCoverageCard } from "@/components/shared/context-coverage-card";
import type { ReadinessReport } from "@/lib/ai/context";

function responseToMarkdown(r: StructuredResponse): string {
  const lines = [
    `# ${r.headline}`,
    "",
    r.answer,
    "",
    "## Rationale",
    ...r.rationale.map((x) => `- ${x}`),
    "",
    "## Assumptions",
    ...(r.assumptions.length ? r.assumptions.map((x) => `- ${x}`) : ["- None"]),
    "",
    "## Risks",
    ...(r.risks.length ? r.risks.map((x) => `- ${x}`) : ["- None identified"]),
    "",
    `## Next action`,
    r.nextAction,
  ];
  return lines.join("\n");
}

export function ResponseCard({
  response,
  isSaved,
  onSave,
  onRegenerate,
  onEditAnswer,
  isRegenerating,
  fallbackReason,
  readiness,
  projectId,
}: {
  response: StructuredResponse;
  isSaved: boolean;
  onSave: () => void;
  onRegenerate: () => void;
  onEditAnswer: (text: string) => void;
  isRegenerating?: boolean;
  /** When provided alongside `projectId` and the project isn't fully "ready", shows a Context Coverage card. */
  readiness?: ReadinessReport;
  projectId?: string;
  /** Set when live AI mode was requested but this response fell back to mock. */
  fallbackReason?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(response.answer);

  async function copyAll() {
    try {
      await navigator.clipboard.writeText(responseToMarkdown(response));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable in this environment
    }
  }

  function saveEdit() {
    onEditAnswer(draft);
    setEditing(false);
  }

  return (
    <div className="flex flex-col gap-3 animate-fade-in">
      <Card>
        <CardHeader className="flex-col items-start justify-between gap-2 space-y-0 sm:flex-row">
          <div className="flex min-w-0 flex-col gap-1.5">
            <AiDraftLabel />
            <h3 className="text-base font-semibold text-ink">{response.headline}</h3>
          </div>
          <div className="flex shrink-0 gap-1.5">
            <Button size="sm" variant="ghost" onClick={copyAll} aria-label="Copy full response">
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setEditing((v) => !v)} aria-label="Edit response">
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button size="sm" variant={isSaved ? "secondary" : "ghost"} onClick={onSave} aria-label="Save to project" disabled={isSaved}>
              {isSaved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
            </Button>
            <Button size="sm" variant="ghost" onClick={onRegenerate} aria-label="Regenerate response" disabled={isRegenerating}>
              <RefreshCw className={`h-3.5 w-3.5 ${isRegenerating ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {fallbackReason && (
            <div className="flex items-start gap-2 rounded-lg border border-warning/30 bg-warning/12 p-2.5 text-xs text-warning" role="status">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
              <span>
                Live or local AI mode was requested but unavailable, so this response used mock mode instead.{" "}
                <span className="text-warning">({fallbackReason})</span>
              </span>
            </div>
          )}
          {editing ? (
            <div className="flex flex-col gap-2">
              <Textarea rows={4} value={draft} onChange={(e) => setDraft(e.target.value)} />
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
                <Button size="sm" variant="primary" onClick={saveEdit}>
                  Save edit
                </Button>
              </div>
            </div>
          ) : (
            <p className="text-sm leading-relaxed text-ink">{response.answer}</p>
          )}

          {response.rationale.length > 0 && (
            <Section title="Supporting rationale">
              <ul className="list-disc space-y-0.5 pl-4 text-sm text-ink-muted">
                {response.rationale.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </Section>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {response.assumptions.length > 0 && (
              <Section title="Relevant assumptions">
                <ul className="list-disc space-y-0.5 pl-4 text-sm text-ink-muted">
                  {response.assumptions.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </Section>
            )}
            {response.risks.length > 0 && (
              <Section title="Risks or open questions">
                <ul className="space-y-1 text-sm text-ink-muted">
                  {response.risks.map((r, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                      {r}
                    </li>
                  ))}
                </ul>
              </Section>
            )}
          </div>

          {response.contextUsed.length > 0 && (
            <Section title="Context used from the knowledge base">
              <div className="flex flex-wrap gap-1.5">
                {response.contextUsed.map((c, i) => (
                  <span key={i} className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2 py-0.5 text-xs text-ink-muted">
                    {c.section in KB_SECTION_LABELS ? KB_SECTION_LABELS[c.section as keyof typeof KB_SECTION_LABELS] : c.section}
                    <ConfidenceBadge confidence={c.confidence} />
                  </span>
                ))}
              </div>
            </Section>
          )}

          <div className="flex items-start gap-2 rounded-lg bg-accent/12 p-3 text-sm text-accent">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-accent">Recommended next action</p>
              <p>{response.nextAction}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {response.layout && <LayoutBrainstormView result={response.layout} />}
      {response.copy && <UiCopyView result={response.copy} />}
      {response.feedbackSynthesis && <FeedbackSynthesisView result={response.feedbackSynthesis} />}

      {readiness && projectId && (
        <ContextCoverageCard readiness={readiness} projectId={projectId} assumptions={response.assumptions} />
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-ink-muted">{title}</p>
      {children}
    </div>
  );
}
