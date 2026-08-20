"use client";

import { useRef, useState } from "react";
import { FileText, Image as ImageIcon, Paperclip, UploadCloud, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatBytes, looksLikeFeedbackCsv, parseFile, ParsedFileResult } from "@/lib/file-parsing";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface PendingFile {
  file: File;
  parsed: ParsedFileResult;
  annotation: string;
}

const ACCEPT = ".pdf,.docx,.txt,.csv,.json,.png,.jpg,.jpeg,.md,.markdown";

export function FileUploadPanel({ projectId, onImportFeedback }: { projectId: string; onImportFeedback?: (csv: string) => void }) {
  const addSourceFile = useStore((s) => s.addSourceFile);
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<PendingFile[]>([]);
  const [pasteText, setPasteText] = useState("");
  const [pasteLabel, setPasteLabel] = useState("");

  async function handleFiles(fileList: FileList | null) {
    if (!fileList) return;
    const newPending: PendingFile[] = [];
    for (const file of Array.from(fileList)) {
      const parsed = await parseFile(file);
      newPending.push({ file, parsed, annotation: "" });
    }
    setPending((p) => [...p, ...newPending]);
  }

  function confirmAdd(pf: PendingFile) {
    addSourceFile(projectId, {
      name: pf.file.name,
      kind: pf.parsed.kind,
      sizeLabel: formatBytes(pf.file.size),
      description: pf.annotation || pf.parsed.note,
      indexedContent: pf.parsed.content,
      annotation: pf.parsed.kind === "image" ? pf.annotation : undefined,
    });
    if (pf.parsed.content && looksLikeFeedbackCsv(pf.parsed.content) && onImportFeedback) {
      onImportFeedback(pf.parsed.content);
    }
    setPending((p) => p.filter((x) => x !== pf));
  }

  function discard(pf: PendingFile) {
    setPending((p) => p.filter((x) => x !== pf));
  }

  function addPastedNote() {
    if (!pasteText.trim()) return;
    addSourceFile(projectId, {
      name: pasteLabel.trim() || `Pasted note - ${new Date().toLocaleDateString()}`,
      kind: "txt",
      sizeLabel: `${pasteText.length} chars`,
      description: "Pasted directly into the session check-in.",
      indexedContent: pasteText,
    });
    if (looksLikeFeedbackCsv(pasteText) && onImportFeedback) {
      onImportFeedback(pasteText);
    }
    setPasteText("");
    setPasteLabel("");
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed border-line-light bg-surface px-6 py-8 text-center"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
      >
        <UploadCloud className="h-6 w-6 text-ink-muted" aria-hidden="true" />
        <p className="text-sm text-ink-muted">
          Drag files here, or{" "}
          <button type="button" className="font-medium text-accent underline" onClick={() => inputRef.current?.click()}>
            browse
          </button>
        </p>
        <p className="text-xs text-ink-muted">PDF, DOCX, TXT, CSV, JSON, Markdown, PNG, JPG</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT}
          className="sr-only"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {pending.length > 0 && (
        <div className="flex flex-col gap-3">
          {pending.map((pf, i) => (
            <div key={i} className="rounded-lg border border-line bg-surface-2 p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  {pf.parsed.kind === "image" ? (
                    <ImageIcon className="h-4 w-4 text-ink-muted" />
                  ) : (
                    <FileText className="h-4 w-4 text-ink-muted" />
                  )}
                  <span className="text-sm font-medium text-ink">{pf.file.name}</span>
                  <Badge variant="outline">{formatBytes(pf.file.size)}</Badge>
                  {pf.parsed.canParse ? <Badge variant="emerald">Text indexed</Badge> : <Badge variant="amber">Indexed as reference</Badge>}
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${pf.file.name}`}
                  onClick={() => discard(pf)}
                  className="rounded p-1 text-ink-muted hover:bg-surface-3"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1.5 text-xs text-ink-muted">{pf.parsed.note}</p>
              {!pf.parsed.canParse && (
                <Textarea
                  className="mt-2"
                  rows={2}
                  placeholder={
                    pf.parsed.kind === "image"
                      ? "Describe what this shows, e.g. 'This is the checkout screen where users abandon after selecting delivery.'"
                      : "Optional: describe the key contents of this file."
                  }
                  value={pf.annotation}
                  onChange={(e) =>
                    setPending((p) => p.map((x) => (x === pf ? { ...x, annotation: e.target.value } : x)))
                  }
                />
              )}
              <div className="mt-2 flex justify-end">
                <Button size="sm" variant="secondary" onClick={() => confirmAdd(pf)}>
                  <Paperclip className="h-3.5 w-3.5" /> Add to project
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col gap-2 rounded-lg border border-line bg-surface-2 p-3">
        <label htmlFor="paste-label" className="text-xs font-medium text-ink-muted">
          Or paste material directly (notes, research, meeting summary)
        </label>
        <input
          id="paste-label"
          className="rounded-md border border-line px-2 py-1 text-sm"
          placeholder="Optional label, e.g. 'Stakeholder notes 8/18'"
          value={pasteLabel}
          onChange={(e) => setPasteLabel(e.target.value)}
        />
        <Textarea rows={4} placeholder="Paste text here..." value={pasteText} onChange={(e) => setPasteText(e.target.value)} />
        <div className="flex justify-end">
          <Button size="sm" variant="secondary" onClick={addPastedNote} disabled={!pasteText.trim()}>
            Add note to project
          </Button>
        </div>
      </div>
    </div>
  );
}
