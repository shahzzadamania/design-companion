import { KbSectionKey, KnowledgeBaseEntry } from "./types";

export type EntryClassification = "explicit-input" | "source-evidence" | "inferred-assumption" | "unresolved-question";

export const CLASSIFICATION_LABELS: Record<EntryClassification, string> = {
  "explicit-input": "Explicit project input",
  "source-evidence": "Source evidence",
  "inferred-assumption": "Inferred assumption",
  "unresolved-question": "Unresolved question",
};

/**
 * A finer-grained read on a knowledge-base entry than the raw confidence
 * level: separates "someone told us this directly" from "this came from an
 * uploaded/attached source" from "the AI inferred this" from "this is still
 * an open question" - the four classifications called out for the
 * Assumption / Evidence card.
 */
export function classifyEntry(entry: KnowledgeBaseEntry, section: KbSectionKey): EntryClassification {
  // A question that's been resolved (confirmed explicit) reads as settled input,
  // not as still-open - resolving is what moves it out of this bucket.
  if ((section === "openQuestions" && entry.confidence !== "explicit") || entry.confidence === "missing") {
    return "unresolved-question";
  }
  if (entry.confidence === "inferred") return "inferred-assumption";
  const sourceLc = entry.source.toLowerCase();
  if (section === "sourceFiles" || sourceLc.startsWith("upload:") || sourceLc.startsWith("session note")) {
    return "source-evidence";
  }
  return "explicit-input";
}
