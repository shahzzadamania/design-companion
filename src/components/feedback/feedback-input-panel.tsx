"use client";

import { useRef, useState } from "react";
import { FileUp, Plus, Sparkles, Trash2 } from "lucide-react";
import { FeedbackRecord, SEVERITY_LEVELS, Severity } from "@/lib/types";
import { parseFeedbackCsv } from "@/lib/ai/feedback";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { makeId } from "@/lib/utils";

const OUTCOMES: FeedbackRecord["outcome"][] = ["success", "partial", "failure"];

export function FeedbackInputPanel({ projectId }: { projectId: string }) {
  const addFeedbackRecords = useStore((s) => s.addFeedbackRecords);
  const setFeedbackRecords = useStore((s) => s.setFeedbackRecords);
  const loadSampleFeedback = useStore((s) => s.loadSampleFeedback);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [manualOpen, setManualOpen] = useState(false);
  const [manual, setManual] = useState<Partial<FeedbackRecord>>({ severity: "medium", outcome: "partial" });
  const [confirmingClear, setConfirmingClear] = useState(false);

  async function handleFile(file: File) {
    const text = await file.text();
    const records = parseFeedbackCsv(text);
    if (records.length > 0) addFeedbackRecords(projectId, records);
  }

  function handlePaste() {
    const records = parseFeedbackCsv(pasteText);
    if (records.length > 0) addFeedbackRecords(projectId, records);
    setPasteText("");
    setPasteOpen(false);
  }

  function handleManualAdd() {
    if (!manual.observedBehavior && !manual.quote) return;
    const record: FeedbackRecord = {
      id: makeId("fb"),
      participantId: manual.participantId?.trim() || `P-${Math.floor(Math.random() * 900 + 100)}`,
      segment: manual.segment?.trim() || "Unspecified",
      task: manual.task?.trim() || "Unspecified task",
      severity: (manual.severity as Severity) || "medium",
      observedBehavior: manual.observedBehavior?.trim() || "",
      quote: manual.quote?.trim() || "",
      outcome: manual.outcome || "partial",
    };
    addFeedbackRecords(projectId, [record]);
    setManual({ severity: "medium", outcome: "partial" });
    setManualOpen(false);
  }

  function clearAll() {
    setFeedbackRecords(projectId, []);
  }

  const canAddManual = !!(manual.observedBehavior?.trim() || manual.quote?.trim());

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" variant="secondary" onClick={() => loadSampleFeedback(projectId)}>
        <Sparkles className="h-3.5 w-3.5" /> Load sample dataset
      </Button>

      <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}>
        <FileUp className="h-3.5 w-3.5" /> Upload CSV or TXT
      </Button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.txt"
        className="sr-only"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />

      <Dialog open={pasteOpen} onOpenChange={setPasteOpen}>
        <DialogTrigger asChild>
          <Button size="sm" variant="outline">
            Paste feedback (CSV format)
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Paste feedback entries</DialogTitle>
          </DialogHeader>
          <p className="mb-2 text-sm text-ink-muted">
            Paste CSV-formatted rows with a header row including at least: participantId, segment, task, severity,
            observedBehavior, quote, outcome.
          </p>
          <Textarea rows={8} value={pasteText} onChange={(e) => setPasteText(e.target.value)} placeholder="participantId,segment,task,severity,observedBehavior,quote,outcome" />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPasteOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handlePaste} disabled={!pasteText.trim()}>
              Import
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={manualOpen} onOpenChange={setManualOpen}>
        <DialogTrigger asChild>
          <Button size="sm" variant="outline">
            <Plus className="h-3.5 w-3.5" /> Add single record
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add a feedback record</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <Label className="text-xs">Participant ID</Label>
              <Input value={manual.participantId ?? ""} onChange={(e) => setManual((m) => ({ ...m, participantId: e.target.value }))} placeholder="P21" />
            </div>
            <div className="flex flex-col gap-1">
              <Label className="text-xs">User segment</Label>
              <Input value={manual.segment ?? ""} onChange={(e) => setManual((m) => ({ ...m, segment: e.target.value }))} placeholder="New user" />
            </div>
            <div className="flex flex-col gap-1 sm:col-span-2">
              <Label className="text-xs">Task</Label>
              <Input value={manual.task ?? ""} onChange={(e) => setManual((m) => ({ ...m, task: e.target.value }))} placeholder="Checkout" />
            </div>
            <div className="flex flex-col gap-1">
              <Label className="text-xs">Severity</Label>
              <Select value={manual.severity} onChange={(e) => setManual((m) => ({ ...m, severity: e.target.value as Severity }))}>
                {SEVERITY_LEVELS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </Select>
            </div>
            <div className="flex flex-col gap-1">
              <Label className="text-xs">Success / failure result</Label>
              <Select value={manual.outcome} onChange={(e) => setManual((m) => ({ ...m, outcome: e.target.value as FeedbackRecord["outcome"] }))}>
                {OUTCOMES.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </Select>
            </div>
            <div className="flex flex-col gap-1 sm:col-span-2">
              <Label className="text-xs">Observed behavior</Label>
              <Textarea rows={2} value={manual.observedBehavior ?? ""} onChange={(e) => setManual((m) => ({ ...m, observedBehavior: e.target.value }))} />
            </div>
            <div className="flex flex-col gap-1 sm:col-span-2">
              <Label className="text-xs">Direct quote</Label>
              <Textarea rows={2} value={manual.quote ?? ""} onChange={(e) => setManual((m) => ({ ...m, quote: e.target.value }))} />
            </div>
          </div>
          {!canAddManual && (
            <p className="mt-2 text-xs text-ink-muted">Fill in observed behavior or a direct quote to add this record.</p>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setManualOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleManualAdd} disabled={!canAddManual}>
              Add record
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Button size="sm" variant="ghost" onClick={() => setConfirmingClear(true)}>
        <Trash2 className="h-3.5 w-3.5" /> Clear all
      </Button>

      <ConfirmDialog
        open={confirmingClear}
        onOpenChange={setConfirmingClear}
        title="Remove all feedback records?"
        description="All feedback records currently loaded for this project will be removed. This cannot be undone."
        confirmLabel="Clear all"
        onConfirm={clearAll}
      />
    </div>
  );
}
