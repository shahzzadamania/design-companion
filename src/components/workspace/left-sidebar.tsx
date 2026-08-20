"use client";

import { useState } from "react";
import Link from "next/link";
import { BookMarked, FileText, Image as ImageIcon, Plus, Star, Trash2 } from "lucide-react";
import { AiMode, Project, SavedArtifact } from "@/lib/types";
import { assessReadiness } from "@/lib/ai/context";
import { useStore } from "@/lib/store";
import { ModePicker } from "./mode-picker";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { ReadinessMeter } from "@/components/shared/readiness-meter";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FileUploadPanel } from "@/components/shared/file-upload-panel";
import { formatDateTime } from "@/lib/utils";

export function WorkspaceLeftSidebar({
  project,
  activeMode,
  onModeChange,
  artifacts,
  onOpenArtifact,
}: {
  project: Project;
  activeMode: AiMode;
  onModeChange: (mode: AiMode) => void;
  artifacts: SavedArtifact[];
  onOpenArtifact: (artifact: SavedArtifact) => void;
}) {
  const [fileDialogOpen, setFileDialogOpen] = useState(false);
  const removeArtifact = useStore((s) => s.removeArtifact);
  const readiness = assessReadiness(project.knowledgeBase);

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto p-4">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">Mode</p>
        <ModePicker active={activeMode} onChange={onModeChange} />
      </div>

      <Separator />

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Knowledge base</p>
          <Link href={`/project/${project.id}/knowledge`} className="text-xs font-medium text-accent hover:underline">
            Open
          </Link>
        </div>
        <div className="rounded-lg border border-line bg-surface p-3">
          <ReadinessMeter report={readiness} compact />
        </div>
      </div>

      <Separator />

      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">File references</p>
          <Button size="sm" variant="ghost" onClick={() => setFileDialogOpen(true)} aria-label="Add file reference">
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>
        {project.sourceFiles.length === 0 ? (
          <p className="text-xs text-ink-muted">No files yet.</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {project.sourceFiles.map((f) => (
              <li key={f.id} className="flex items-center gap-2 rounded-md border border-line bg-surface-2 px-2 py-1.5 text-xs">
                {f.kind === "image" ? <ImageIcon className="h-3.5 w-3.5 shrink-0 text-ink-muted" /> : <FileText className="h-3.5 w-3.5 shrink-0 text-ink-muted" />}
                <span className="truncate text-ink-faint">{f.name}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Separator />

      <div className="flex-1">
        <div className="mb-2 flex items-center gap-1.5">
          <BookMarked className="h-3.5 w-3.5 text-ink-muted" />
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Saved outputs</p>
        </div>
        {artifacts.length === 0 ? (
          <p className="text-xs text-ink-muted">Save a response to reuse it later.</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {artifacts.map((a) => (
              <li key={a.id} className="group flex items-start gap-1.5 rounded-md border border-line bg-surface-2 px-2 py-1.5">
                <button type="button" onClick={() => onOpenArtifact(a)} className="flex flex-1 items-start gap-1.5 text-left">
                  <Star className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                  <span className="flex flex-col">
                    <span className="text-xs font-medium text-ink line-clamp-2">{a.title}</span>
                    <span className="text-[10px] text-ink-muted">{formatDateTime(a.createdAt)}</span>
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${a.title}`}
                  onClick={() => removeArtifact(project.id, a.id)}
                  className="rounded p-0.5 text-ink-muted hover:bg-negative/12 hover:text-negative"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Dialog open={fileDialogOpen} onOpenChange={setFileDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a file reference</DialogTitle>
          </DialogHeader>
          <FileUploadPanel projectId={project.id} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
