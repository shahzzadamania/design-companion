"use client";

import { useState } from "react";
import { CheckCircle2, Pencil, Trash2 } from "lucide-react";
import { KbSectionKey, KnowledgeBaseEntry } from "@/lib/types";
import { classifyEntry, CLASSIFICATION_LABELS } from "@/lib/kb-classify";
import { useStore } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { ConfidenceBadge, SourceChip } from "@/components/shared/badges";

const CLASSIFICATION_VARIANT = {
  "explicit-input": "emerald",
  "source-evidence": "blue",
  "inferred-assumption": "amber",
  "unresolved-question": "red",
} as const;

/**
 * The unit card for a single piece of project knowledge: what it says, how
 * sure we are of it, where it came from, and the one action that moves it
 * forward - confirm an assumption, resolve a question, or just edit the
 * text. Used in the knowledge base and can be reused anywhere a KB entry
 * needs a full, actionable presentation rather than a plain list row.
 */
export function AssumptionEvidenceCard({
  entry,
  section,
  projectId,
}: {
  entry: KnowledgeBaseEntry;
  section: KbSectionKey;
  projectId: string;
}) {
  const updateKnowledgeEntry = useStore((s) => s.updateKnowledgeEntry);
  const confirmKnowledgeEntry = useStore((s) => s.confirmKnowledgeEntry);
  const removeKnowledgeEntry = useStore((s) => s.removeKnowledgeEntry);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(entry.text);

  const classification = classifyEntry(entry, section);
  const isResolving = classification === "unresolved-question";

  function saveEdit() {
    if (!draft.trim()) return;
    updateKnowledgeEntry(projectId, section, entry.id, draft.trim());
    if (isResolving) confirmKnowledgeEntry(projectId, section, entry.id);
    setEditing(false);
  }

  return (
    <Card>
      <CardContent className="flex flex-col gap-2.5 pt-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={CLASSIFICATION_VARIANT[classification]}>{CLASSIFICATION_LABELS[classification]}</Badge>
          <ConfidenceBadge confidence={entry.confidence} />
        </div>

        {editing ? (
          <div className="flex flex-col gap-2">
            <Textarea rows={2} value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus />
            <div className="flex justify-end gap-1.5">
              <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button size="sm" variant="primary" onClick={saveEdit}>
                Save
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-ink">{entry.text}</p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <SourceChip label={entry.source} />
          {!editing && (
            <div className="flex gap-1.5">
              {classification === "inferred-assumption" && (
                <Button size="sm" variant="secondary" onClick={() => confirmKnowledgeEntry(projectId, section, entry.id)}>
                  <CheckCircle2 className="h-3.5 w-3.5" /> Confirm
                </Button>
              )}
              {classification === "unresolved-question" && (
                <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
                  <CheckCircle2 className="h-3.5 w-3.5" /> Resolve
                </Button>
              )}
              <Button size="sm" variant="ghost" onClick={() => setEditing(true)} aria-label="Edit entry">
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => removeKnowledgeEntry(projectId, section, entry.id)}
                aria-label="Remove entry"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}
        </div>
        {isResolving && !editing && (
          <p className="text-xs text-ink-muted">Resolving rewrites this as a confirmed answer instead of an open question.</p>
        )}
      </CardContent>
    </Card>
  );
}
