import { Project } from "../types";
import { assessReadiness } from "./context";
import { includesAny } from "./keywords";

export interface AskResult {
  headline: string;
  answer: string;
  rationale: string[];
  assumptions: string[];
  risks: string[];
  nextAction: string;
}

export function generateAskOrContextResponse(project: Project, promptText: string, mode: "ask" | "context"): AskResult {
  const kb = project.knowledgeBase;
  const readiness = assessReadiness(kb);
  const t = promptText.toLowerCase();

  if (includesAny(t, ["what's missing", "what is missing", "missing context", "missing information", "gap"])) {
    const gapList = readiness.gaps.slice(0, 5).map((g) => `${g.label}: ${g.reason}`);
    return {
      headline: "Context gaps that would improve output quality",
      answer:
        readiness.gaps.length > 0
          ? `The project is currently "${readiness.level}" (${readiness.score}/100). The most impactful gaps are: ${readiness.gaps
              .slice(0, 3)
              .map((g) => g.label)
              .join(", ")}.`
          : `The knowledge base has no empty sections. Current readiness is "${readiness.level}" (${readiness.score}/100).`,
      rationale: gapList.length > 0 ? gapList : ["All sections have at least some information recorded."],
      assumptions: [],
      risks: readiness.contradictions,
      nextAction:
        readiness.gaps.length > 0
          ? `Fill in "${readiness.gaps[0].label}" first — it has the largest effect on recommendation quality.`
          : "Review inferred assumptions and confirm the important ones explicitly.",
    };
  }

  if (includesAny(t, ["assum", "what does this project assume"])) {
    const assumptions = kb.assumptions?.map((a) => a.text) ?? [];
    const inferred = Object.values(kb)
      .flat()
      .filter((e) => e.confidence === "inferred")
      .map((e) => e.text);
    return {
      headline: "Current assumptions about this project",
      answer:
        assumptions.length + inferred.length > 0
          ? "Here is what the knowledge base currently treats as assumed rather than confirmed."
          : "No assumptions are currently recorded — everything in the knowledge base is marked as explicit input.",
      rationale: [...assumptions, ...inferred].slice(0, 8),
      assumptions: [...assumptions, ...inferred],
      risks:
        inferred.length > 3
          ? ["A high number of inferred items means recommendations may be less reliable until these are confirmed."]
          : [],
      nextAction: "Review each inferred assumption with the team and convert confirmed ones into explicit input.",
    };
  }

  if (includesAny(t, ["constraint"])) {
    const constraints = kb.platformConstraints?.map((c) => c.text) ?? [];
    return {
      headline: "Constraints that should shape design decisions",
      answer: project.brief.constraints
        ? `Key constraint: ${project.brief.constraints}`
        : "No explicit constraints have been recorded yet.",
      rationale: constraints,
      assumptions: [],
      risks: constraints.length === 0 ? ["Without documented constraints, recommendations may assume more engineering or design capacity than actually exists."] : [],
      nextAction: constraints.length === 0 ? "Add platform and team constraints to the knowledge base." : "Reference these constraints explicitly when evaluating layout or engineering trade-offs.",
    };
  }

  // Generic ask: summarize relevant KB sections touching on the prompt's topic
  const summaryLines = [
    `Product: ${project.brief.productOrFeature || "not yet defined"}.`,
    `Audience: ${project.brief.targetAudience || "not yet defined"}.`,
    `Current stage: ${project.brief.stage}.`,
    `Primary problem: ${project.brief.problemStatement || "not yet defined"}.`,
  ];

  return {
    headline: mode === "context" ? "Project context summary" : "Response grounded in current project context",
    answer: `Based on the current project knowledge base: ${summaryLines.join(" ")}`,
    rationale: summaryLines,
    assumptions: (kb.assumptions ?? []).slice(0, 3).map((a) => a.text),
    risks: readiness.level === "missing-context" ? ["Project context is still limited — treat this response as directional rather than final."] : [],
    nextAction: "Ask a more specific question, or switch to Layout Brainstorm, UI Copy Studio, or Feedback Synthesis for structured output.",
  };
}
