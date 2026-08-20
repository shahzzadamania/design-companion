"use client";

import { useState } from "react";
import { FileText, Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import { Project } from "@/lib/types";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FileUploadPanel } from "@/components/shared/file-upload-panel";
import { formatDate } from "@/lib/utils";
import { parseFeedbackCsv } from "@/lib/ai/feedback";

export function SourceFilesPanel({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const removeSourceFile = useStore((s) => s.removeSourceFile);
  const addFeedbackRecords = useStore((s) => s.addFeedbackRecords);

  return (
    <section className="flex flex-col gap-2 rounded-xl border border-line bg-surface-2 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink">Uploaded files</h3>
        <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
          <Plus className="h-3.5 w-3.5" /> Add file or note
        </Button>
      </div>
      {project.sourceFiles.length === 0 ? (
        <p className="text-xs text-ink-muted">No files uploaded yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {project.sourceFiles.map((f) => (
            <li key={f.id} className="flex items-start gap-2 rounded-lg border border-line bg-surface p-2.5">
              {f.kind === "image" ? (
                <ImageIcon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
              ) : (
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" />
              )}
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-medium text-ink">{f.name}</span>
                  <Badge variant="outline">{f.kind}</Badge>
                  <Badge variant="outline">{f.sizeLabel}</Badge>
                  {f.indexedContent && <Badge variant="emerald">Text indexed</Badge>}
                </div>
                <p className="mt-0.5 text-xs text-ink-muted">{f.description}</p>
                {f.annotation && <p className="mt-0.5 text-xs italic text-ink-muted">&ldquo;{f.annotation}&rdquo;</p>}
                <p className="mt-0.5 text-[11px] text-ink-muted">Added {formatDate(f.addedAt)}</p>
              </div>
              <button
                type="button"
                aria-label={`Remove ${f.name}`}
                onClick={() => removeSourceFile(project.id, f.id)}
                className="rounded p-1 text-ink-muted hover:bg-negative/20 hover:text-negative"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a file or note</DialogTitle>
          </DialogHeader>
          <FileUploadPanel
            projectId={project.id}
            onImportFeedback={(csv) => {
              const records = parseFeedbackCsv(csv);
              if (records.length > 0) addFeedbackRecords(project.id, records);
            }}
          />
        </DialogContent>
      </Dialog>
    </section>
  );
}
