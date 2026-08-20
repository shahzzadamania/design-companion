"use client";

import { useState } from "react";
import Link from "next/link";
import { Paperclip, SendHorizontal, SlidersHorizontal } from "lucide-react";
import { AttachedExcerpt, AiMode, SourceFile, UI_ELEMENT_TYPES } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Textarea, Select, Label, Input } from "@/components/ui/input";
import { PromptChips } from "./prompt-chips";
import { MODE_CONFIGS } from "@/lib/mode-config";
import { Badge } from "@/components/ui/badge";

interface StructuredCopyFields {
  elementType: string;
  charLimit: string;
  existingCopy: string;
}

interface StructuredLayoutFields {
  screenType: string;
  primaryTask: string;
  persona: string;
  device: string;
}

export interface ComposerSendExtra {
  existingCopy?: string;
  attachments?: AttachedExcerpt[];
}

export function ChatComposer({
  mode,
  onSend,
  disabled,
  sourceFiles,
  feedbackCount,
  feedbackHref,
}: {
  mode: AiMode;
  onSend: (promptText: string, extra?: ComposerSendExtra) => void;
  disabled?: boolean;
  sourceFiles: SourceFile[];
  feedbackCount: number;
  feedbackHref: string;
}) {
  const [text, setText] = useState("");
  const [structuredOpen, setStructuredOpen] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const [attached, setAttached] = useState<string[]>([]);
  const [copyFields, setCopyFields] = useState<StructuredCopyFields>({ elementType: "button", charLimit: "", existingCopy: "" });
  const [layoutFields, setLayoutFields] = useState<StructuredLayoutFields>({ screenType: "", primaryTask: "", persona: "", device: "" });

  const cfg = MODE_CONFIGS[mode];

  function buildAttachments(): AttachedExcerpt[] {
    return sourceFiles
      .filter((f) => attached.includes(f.id))
      .map((f) => ({
        id: f.id,
        name: f.name,
        kind: f.kind,
        parsed: !!f.indexedContent,
        excerpt: f.indexedContent,
        annotation: f.annotation ?? (f.indexedContent ? undefined : f.description),
      }));
  }

  function buildPrompt(): { prompt: string; existingCopy?: string } {
    if (mode === "copy" && structuredOpen) {
      const parts = [`Write ${copyFields.elementType} copy.`];
      if (copyFields.charLimit) parts.push(`Character limit: ${copyFields.charLimit}.`);
      if (text.trim()) parts.push(text.trim());
      return { prompt: parts.join(" "), existingCopy: copyFields.existingCopy || undefined };
    }
    if (mode === "layout" && structuredOpen) {
      const parts: string[] = [];
      if (layoutFields.screenType) parts.push(`Screen/page type: ${layoutFields.screenType}.`);
      if (layoutFields.primaryTask) parts.push(`Primary user task: ${layoutFields.primaryTask}.`);
      if (layoutFields.persona) parts.push(`Persona: ${layoutFields.persona}.`);
      if (layoutFields.device) parts.push(`Device/viewport: ${layoutFields.device}.`);
      if (text.trim()) parts.push(text.trim());
      return { prompt: parts.join(" ") };
    }
    return { prompt: text.trim() };
  }

  function handleSend() {
    const { prompt, existingCopy } = buildPrompt();
    if (!prompt.trim()) return;
    const attachments = buildAttachments();
    onSend(prompt, { existingCopy, attachments: attachments.length > 0 ? attachments : undefined });
    setText("");
  }

  const showStructuredToggle = mode === "copy" || mode === "layout";

  return (
    <div className="flex flex-col gap-2 border-t border-line bg-surface-2 p-3 sm:p-4">
      <PromptChips suggestions={cfg.suggestions} onPick={(s) => setText(s)} />

      {mode === "feedback" && (
        <p className="text-xs text-ink-muted">
          Using <strong>{feedbackCount}</strong> feedback record{feedbackCount === 1 ? "" : "s"} currently loaded on the{" "}
          <Link href={feedbackHref} className="underline">
            Feedback
          </Link>{" "}
          page as evidence.
        </p>
      )}

      {structuredOpen && mode === "copy" && (
        <div className="grid grid-cols-2 gap-2 rounded-lg border border-line bg-surface p-3 sm:grid-cols-4">
          <div className="col-span-2 flex flex-col gap-1 sm:col-span-1">
            <Label className="text-xs">Element type</Label>
            <Select value={copyFields.elementType} onChange={(e) => setCopyFields((f) => ({ ...f, elementType: e.target.value }))}>
              {UI_ELEMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-xs">Char limit</Label>
            <Input
              placeholder="e.g. 40"
              value={copyFields.charLimit}
              onChange={(e) => setCopyFields((f) => ({ ...f, charLimit: e.target.value }))}
            />
          </div>
          <div className="col-span-2 flex flex-col gap-1 sm:col-span-2">
            <Label className="text-xs">Existing copy to improve (optional)</Label>
            <Input
              placeholder="e.g. Continue"
              value={copyFields.existingCopy}
              onChange={(e) => setCopyFields((f) => ({ ...f, existingCopy: e.target.value }))}
            />
          </div>
        </div>
      )}

      {structuredOpen && mode === "layout" && (
        <div className="grid grid-cols-2 gap-2 rounded-lg border border-line bg-surface p-3">
          <div className="flex flex-col gap-1">
            <Label className="text-xs">Screen/page type</Label>
            <Input
              placeholder="e.g. Checkout"
              value={layoutFields.screenType}
              onChange={(e) => setLayoutFields((f) => ({ ...f, screenType: e.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-xs">Primary user task</Label>
            <Input
              placeholder="e.g. Complete purchase"
              value={layoutFields.primaryTask}
              onChange={(e) => setLayoutFields((f) => ({ ...f, primaryTask: e.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-xs">Persona</Label>
            <Input
              placeholder="e.g. Time-constrained professional"
              value={layoutFields.persona}
              onChange={(e) => setLayoutFields((f) => ({ ...f, persona: e.target.value }))}
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label className="text-xs">Device / viewport</Label>
            <Input
              placeholder="e.g. Mobile"
              value={layoutFields.device}
              onChange={(e) => setLayoutFields((f) => ({ ...f, device: e.target.value }))}
            />
          </div>
        </div>
      )}

      {attachOpen && (
        <div className="flex flex-col gap-1.5 rounded-lg border border-line bg-surface p-2">
          {sourceFiles.length === 0 ? (
            <span className="text-xs text-ink-muted">No project files yet - add some from the Knowledge base page.</span>
          ) : (
            <>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Attach project references to this request">
                {sourceFiles.map((f) => {
                  const isOn = attached.includes(f.id);
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={isOn}
                      onClick={() => setAttached((a) => (isOn ? a.filter((x) => x !== f.id) : [...a, f.id]))}
                      className="inline-flex rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <Badge variant={isOn ? "emerald" : "outline"}>{f.name}</Badge>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-ink-muted">
                {attached.length > 0 &&
                  (sourceFiles.some((f) => attached.includes(f.id) && !f.indexedContent)
                    ? "Some selected files have no extracted text - only their description/annotation will be used, and the response will say so."
                    : "Extracted text from selected files will be included as real context.")}
              </p>
            </>
          )}
        </div>
      )}

      <div className="flex items-end gap-2">
        <Textarea
          rows={2}
          aria-label={`Message ${cfg.label}`}
          placeholder={`Ask ${cfg.label.toLowerCase()}...`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
          className="flex-1"
        />
        <div className="flex flex-col gap-1.5">
          <div className="flex gap-1.5">
            {showStructuredToggle && (
              <Button
                type="button"
                variant={structuredOpen ? "secondary" : "ghost"}
                size="icon"
                aria-pressed={structuredOpen}
                aria-label="Toggle structured request form"
                onClick={() => setStructuredOpen((v) => !v)}
                title="Structured request"
              >
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
            )}
            <Button
              type="button"
              variant={attachOpen ? "secondary" : "ghost"}
              size="icon"
              aria-pressed={attachOpen}
              aria-label="Attach project references"
              onClick={() => setAttachOpen((v) => !v)}
              title="Attach references"
            >
              <Paperclip className="h-4 w-4" />
            </Button>
          </div>
          <Button type="button" variant="primary" onClick={handleSend} disabled={disabled || !text.trim()}>
            <SendHorizontal className="h-4 w-4" /> Send
          </Button>
        </div>
      </div>
    </div>
  );
}
