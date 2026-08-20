import {
  AiMode,
  AttachedExcerpt,
  ContextUsedItem,
  FeedbackRecord,
  KbSectionKey,
  Project,
  StructuredResponse,
} from "../types";
import { generateAskOrContextResponse } from "./ask";
import { generateUiCopy } from "./copy";
import { synthesizeFeedback, SynthesisWeighting } from "./feedback";
import { generateLayoutBrainstorm } from "./layout";

function contextUsedFor(project: Project, sections: KbSectionKey[]): ContextUsedItem[] {
  const items: ContextUsedItem[] = [];
  for (const key of sections) {
    const entries = project.knowledgeBase[key] ?? [];
    if (entries.length === 0) continue;
    const first = entries[0];
    items.push({ section: key, label: first.text.slice(0, 90), confidence: first.confidence });
  }
  return items;
}

/**
 * Turns attached files into citeable context entries. Files whose text we could
 * actually extract are cited as explicit input; files we could only index as a
 * reference are cited at the confidence level their annotation warrants, so the
 * UI never implies we read content we do not have.
 */
export function contextUsedForAttachments(attachments: AttachedExcerpt[]): ContextUsedItem[] {
  return attachments.map((a) => {
    if (a.parsed && a.excerpt) {
      return {
        section: "sourceFile" as const,
        label: `${a.name}: ${a.excerpt.replace(/\s+/g, " ").slice(0, 80)}`,
        confidence: "explicit" as const,
      };
    }
    if (a.annotation && a.annotation.trim()) {
      return {
        section: "sourceFile" as const,
        label: `${a.name} (reference only, your annotation): ${a.annotation.slice(0, 70)}`,
        confidence: "inferred" as const,
      };
    }
    return {
      section: "sourceFile" as const,
      label: `${a.name} (indexed as reference only - no text available)`,
      confidence: "missing" as const,
    };
  });
}

/** Honest, per-attachment notes about what was and was not actually read. */
export function attachmentNotes(attachments: AttachedExcerpt[]): { rationale: string[]; risks: string[] } {
  const rationale: string[] = [];
  const risks: string[] = [];
  for (const a of attachments) {
    if (a.parsed && a.excerpt) {
      rationale.push(`Used extracted text from "${a.name}" as supporting context.`);
    } else if (a.annotation && a.annotation.trim()) {
      rationale.push(`"${a.name}" could not be parsed; used your annotation ("${a.annotation.slice(0, 60)}") instead of file contents.`);
    } else {
      risks.push(`"${a.name}" is indexed as a reference only — its contents were not read. Add a description to make it useful.`);
    }
  }
  return { rationale, risks };
}

export interface GenerateOptions {
  mode: AiMode;
  promptText: string;
  project: Project;
  existingCopy?: string;
  feedbackRecords?: FeedbackRecord[];
  weighting?: SynthesisWeighting;
  attachments?: AttachedExcerpt[];
}

export function generateMockResponse(opts: GenerateOptions): StructuredResponse {
  const base = buildBaseResponse(opts);
  const attachments = opts.attachments ?? [];
  if (attachments.length === 0) return base;

  const notes = attachmentNotes(attachments);
  return {
    ...base,
    rationale: [...base.rationale, ...notes.rationale],
    risks: [...base.risks, ...notes.risks],
    contextUsed: [...base.contextUsed, ...contextUsedForAttachments(attachments)],
  };
}

function buildBaseResponse(opts: GenerateOptions): StructuredResponse {
  const { mode, promptText, project } = opts;

  switch (mode) {
    case "layout": {
      const layout = generateLayoutBrainstorm(project, promptText);
      return {
        mode,
        headline: `${layout.concepts.length} layout concepts for: ${truncate(promptText, 70)}`,
        answer: `Recommended primary path: ${layout.primaryPath.join(" -> ")}. See ${layout.concepts.length} concepts below with trade-offs.`,
        rationale: [
          "Concepts are derived from the stated problem, platform, and design-system constraints.",
          ...layout.tradeoffs.slice(0, 2),
        ],
        assumptions: project.knowledgeBase.assumptions.slice(0, 2).map((a) => a.text),
        contextUsed: contextUsedFor(project, [
          "productOverview",
          "userProblems",
          "platformConstraints",
          "designSystem",
          "uxAccessibility",
        ]),
        risks: layout.concepts.flatMap((c) => c.risks).slice(0, 4),
        nextAction: `Validate with users: ${layout.validationQuestions[0]}`,
        layout,
      };
    }
    case "copy": {
      const copy = generateUiCopy(project, promptText, opts.existingCopy);
      return {
        mode,
        headline: `UI copy for ${copy.elementType}: "${truncate(copy.recommended.text, 60)}"`,
        answer: copy.recommended.text,
        rationale: copy.rationale,
        assumptions: [],
        contextUsed: contextUsedFor(project, ["brandVoice", "uxAccessibility", "userProblems"]),
        risks: copy.riskyWording,
        nextAction: "Copy and drop into the component, or ask for another alternative tone.",
        copy,
      };
    }
    case "feedback": {
      const records = opts.feedbackRecords ?? [];
      const synthesis = synthesizeFeedback(records, opts.weighting);
      return {
        mode,
        headline:
          synthesis.themes.length > 0
            ? `${synthesis.themes.length} prioritized themes from ${synthesis.totalRecordsAnalyzed} feedback records`
            : `No strong themes found in ${synthesis.totalRecordsAnalyzed} feedback records`,
        answer: synthesis.executiveSummary,
        rationale: synthesis.themes.slice(0, 3).map((t) => `${t.title} (priority ${t.priorityScore}, ${t.frequency} reports)`),
        assumptions: [],
        contextUsed: contextUsedFor(project, ["userProblems", "sourceFiles"]),
        risks: synthesis.themes.filter((t) => t.severity === "critical" || t.severity === "high").map((t) => t.title),
        nextAction:
          synthesis.themes.length > 0
            ? `Prioritize: ${synthesis.themes[0].recommendedActions[0]}`
            : "Gather more usability sessions before prioritizing changes.",
        feedbackSynthesis: synthesis,
      };
    }
    case "ask":
    case "context":
    default: {
      const ask = generateAskOrContextResponse(project, promptText, mode === "context" ? "context" : "ask");
      return {
        mode,
        headline: ask.headline,
        answer: ask.answer,
        rationale: ask.rationale,
        assumptions: ask.assumptions,
        contextUsed: contextUsedFor(project, ["productOverview", "audiencePersonas", "userProblems", "businessObjectives"]),
        risks: ask.risks,
        nextAction: ask.nextAction,
      };
    }
  }
}

function truncate(s: string, n: number): string {
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}
