"use client";

import { useState } from "react";
import { Plus, Trash2, Pencil, Check, X } from "lucide-react";
import { CONFIDENCE_LEVELS, ConfidenceLevel, KbSectionKey, KnowledgeBaseEntry } from "@/lib/types";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Textarea, Select } from "@/components/ui/input";
import { ConfidenceBadge, SourceChip } from "@/components/shared/badges";

export function KbSectionEditor({
  projectId,
  section,
  label,
  entries,
  highlight,
}: {
  projectId: string;
  section: KbSectionKey;
  label: string;
  entries: KnowledgeBaseEntry[];
  highlight?: string;
}) {
  const addKnowledgeEntry = useStore((s) => s.addKnowledgeEntry);
  const updateKnowledgeEntry = useStore((s) => s.updateKnowledgeEntry);
  const removeKnowledgeEntry = useStore((s) => s.removeKnowledgeEntry);

  const [adding, setAdding] = useState(false);
  const [newText, setNewText] = useState("");
  const [newConfidence, setNewConfidence] = useState<ConfidenceLevel>("explicit");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  function submitNew() {
    if (!newText.trim()) return;
    addKnowledgeEntry(projectId, section, { text: newText.trim(), confidence: newConfidence, source: "Manually added" });
    setNewText("");
    setAdding(false);
  }

  function submitEdit(id: string) {
    if (!editText.trim()) return;
    updateKnowledgeEntry(projectId, section, id, editText.trim());
    setEditingId(null);
  }

  const filtered = highlight
    ? entries.filter((e) => e.text.toLowerCase().includes(highlight.toLowerCase()))
    : entries;

  if (highlight && filtered.length === 0) return null;

  return (
    <section className="flex flex-col gap-2 rounded-xl border border-line bg-surface-2 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-ink">{label}</h3>
        <Button size="sm" variant="ghost" onClick={() => setAdding((v) => !v)} aria-label={`Add entry to ${label}`}>
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>

      {filtered.length === 0 && !adding && <p className="text-xs text-ink-muted">No information yet.</p>}

      <ul className="flex flex-col gap-2">
        {filtered.map((entry) => (
          <li key={entry.id} className="flex flex-col gap-1.5 rounded-lg border border-line bg-surface p-2.5">
            {editingId === entry.id ? (
              <div className="flex flex-col gap-2">
                <Textarea rows={2} value={editText} onChange={(e) => setEditText(e.target.value)} autoFocus />
                <div className="flex justify-end gap-1.5">
                  <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                    <X className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="primary" onClick={() => submitEdit(entry.id)}>
                    <Check className="h-3.5 w-3.5" /> Save
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-sm text-ink">{entry.text}</p>
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <ConfidenceBadge confidence={entry.confidence} />
                    <SourceChip label={entry.source} />
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      aria-label="Edit entry"
                      onClick={() => {
                        setEditingId(entry.id);
                        setEditText(entry.text);
                      }}
                      className="rounded p-1 text-ink-muted hover:bg-surface-4 hover:text-ink-faint"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Remove entry"
                      onClick={() => removeKnowledgeEntry(projectId, section, entry.id)}
                      className="rounded p-1 text-ink-muted hover:bg-negative/20 hover:text-negative"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>

      {adding && (
        <div className="flex flex-col gap-2 rounded-lg border border-dashed border-line-light p-2.5">
          <Textarea rows={2} placeholder={`Add to ${label.toLowerCase()}...`} value={newText} onChange={(e) => setNewText(e.target.value)} autoFocus />
          <div className="flex items-center justify-between gap-2">
            <Select value={newConfidence} onChange={(e) => setNewConfidence(e.target.value as ConfidenceLevel)} className="w-auto">
              {CONFIDENCE_LEVELS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
            <div className="flex gap-1.5">
              <Button size="sm" variant="ghost" onClick={() => setAdding(false)}>
                Cancel
              </Button>
              <Button size="sm" variant="primary" onClick={submitNew} disabled={!newText.trim()}>
                Add
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
